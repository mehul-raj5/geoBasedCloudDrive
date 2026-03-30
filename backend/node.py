import os
import uuid
import datetime
import websockets
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form, WebSocket
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional

from database import users_collection, files_collection, access_logs_collection, analytics_collection
from auth import verify_password, get_password_hash, create_access_token, decode_access_token
from models import UserCreate, UserResponse, Token, FileMetadata

NODE_PORT = int(os.getenv("NODE_PORT", 8001))
NODE_ID = f"node_{NODE_PORT}"
STORAGE_DIR = os.path.join(os.path.dirname(__file__), "storage", NODE_ID)

                                 
os.makedirs(STORAGE_DIR, exist_ok=True)

app = FastAPI(title=f"DistDrive Node {NODE_PORT}")



oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = decode_access_token(token)
    if payload is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    username: str = payload.get("sub")
    if username is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    user = await users_collection.find_one({"username": username})
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user

async def log_access(username: str, file_id: str, action: str):
    log_entry = {
         "username": username,
         "file_id": file_id,
         "action": action,
         "node_id": NODE_ID,
         "timestamp": datetime.datetime.utcnow()
    }
    await access_logs_collection.insert_one(log_entry)

@app.post("/register")
async def register(user: UserCreate):
    existing = await users_collection.find_one({"username": user.username})
    if existing:
        raise HTTPException(status_code=400, detail="Username already registered")
    hashed_pwd = get_password_hash(user.password)
    new_user = {"username": user.username, "hashed_password": hashed_pwd}
    await users_collection.insert_one(new_user)
    return {"message": "User registered successfully"}

@app.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await users_collection.find_one({"username": form_data.username})
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    
    access_token = create_access_token(data={"sub": user["username"]})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/me")
async def read_users_me(current_user: dict = Depends(get_current_user)):
    return {"username": current_user["username"]}

@app.post("/files/upload")
async def upload_file(
    file: UploadFile = File(...),
    is_public: bool = Form(False),
    current_user: dict = Depends(get_current_user)
):
    file_id = str(uuid.uuid4())
    file_path = os.path.join(STORAGE_DIR, file_id)
    
    with open(file_path, "wb") as buffer:
        while chunk := await file.read(1024 * 1024):
            buffer.write(chunk)
            
    meta = {
        "file_id": file_id,
        "filename": file.filename,
        "owner": current_user["username"],
        "is_public": is_public,
        "hosted_on_node": NODE_ID,
        "hosted_on_port": NODE_PORT,
        "upload_time": datetime.datetime.utcnow()
    }
    await files_collection.insert_one(meta)
    await log_access(current_user["username"], file_id, "UPLOAD")
    
    return {"message": "File uploaded successfully", "file_id": file_id}

@app.get("/files")
async def list_files(current_user: dict = Depends(get_current_user)):
                                              
                                                               
                                                         
    query = {"$or": [{"owner": current_user["username"]}, {"is_public": True}]}
    cursor = files_collection.find(query)
    files = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        files.append(doc)
    return {"files": files}

@app.get("/files/{file_id}/download")
async def download_file(file_id: str, current_user: dict = Depends(get_current_user)):
    meta = await files_collection.find_one({"file_id": file_id})
    if not meta:
        raise HTTPException(status_code=404, detail="File not found in metadata")
        
    if not meta["is_public"] and meta["owner"] != current_user["username"]:
        raise HTTPException(status_code=403, detail="Not authorized to access this file")

    await log_access(current_user["username"], file_id, "DOWNLOAD")

    host_port = meta.get("hosted_on_port")
    
                                                
    if host_port == NODE_PORT:
        file_path = os.path.join(STORAGE_DIR, file_id)
        if not os.path.exists(file_path):
            raise HTTPException(status_code=500, detail="File metadata exists but missing on local disk")
            
        def iterfile():
            with open(file_path, "rb") as f:
                while chunk := f.read(1024 * 1024):
                    yield chunk
        return StreamingResponse(iterfile(), media_type="application/octet-stream", headers={"Content-Disposition": f"attachment; filename={meta['filename']}"})
    
                                                
                                                                                                                                              
    import httpx
                      
    peer_url = f"http://127.0.0.1:{host_port}/internal/download/{file_id}"
    
    async def fetch_from_peer():
        async with httpx.AsyncClient() as client:
            async with client.stream("GET", peer_url) as response:
                if response.status_code != 200:
                    yield b"Error fetching from peer"
                    return
                async for chunk in response.aiter_bytes():
                    yield chunk
                    
    return StreamingResponse(fetch_from_peer(), media_type="application/octet-stream", headers={"Content-Disposition": f"attachment; filename={meta['filename']}"})


@app.get("/internal/download/{file_id}")
async def internal_download(file_id: str):
    """
    Internal endpoint for P2P HTTP file transfer between nodes.
    No auth required here as it's assumed backend nodes trust each other locally.
    In a production system, this would be secured by a Node API key.
    """
    file_path = os.path.join(STORAGE_DIR, file_id)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found locally")
        
    def iterfile():
        with open(file_path, "rb") as f:
            while chunk := f.read(1024 * 1024):
                yield chunk
    return StreamingResponse(iterfile(), media_type="application/octet-stream")

@app.delete("/files/{file_id}")
async def delete_file(file_id: str, current_user: dict = Depends(get_current_user)):
    meta = await files_collection.find_one({"file_id": file_id})
    if not meta:
        raise HTTPException(status_code=404, detail="File not found")
        
    if meta["owner"] != current_user["username"]:
        raise HTTPException(status_code=403, detail="Not authorized to delete this file")

    host_port = meta.get("hosted_on_port")
    
                                                           
    if host_port == NODE_PORT:
        file_path = os.path.join(STORAGE_DIR, file_id)
        if os.path.exists(file_path):
            os.remove(file_path)
    else:
        import httpx
                                                      
        peer_url = f"http://127.0.0.1:{host_port}/internal/delete/{file_id}"
        async with httpx.AsyncClient() as client:
            resp = await client.delete(peer_url)
            if resp.status_code not in (200, 404):
                raise HTTPException(status_code=500, detail="Failed to delete physical file from proxy node")

                                  
    await files_collection.delete_one({"file_id": file_id})
    await access_logs_collection.delete_many({"file_id": file_id})
    return {"message": "File deleted successfully"}

@app.delete("/internal/delete/{file_id}")
async def internal_delete(file_id: str):
    """P2P deletion path"""
    file_path = os.path.join(STORAGE_DIR, file_id)
    if os.path.exists(file_path):
        os.remove(file_path)
        return {"message": "Deleted locally"}
    raise HTTPException(status_code=404, detail="File not found locally")

@app.get("/analytics")
async def get_analytics():
                                                      
    cursor = analytics_collection.find({}, {"_id": 0})
    analytics_data = []
    async for doc in cursor:
        analytics_data.append(doc)
    return {"analytics": analytics_data}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("node:app", host="127.0.0.1", port=NODE_PORT, reload=True)
