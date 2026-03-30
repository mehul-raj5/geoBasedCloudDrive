from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
import httpx
import uvicorn
import os

app = FastAPI()

client = httpx.AsyncClient()

                                    
@app.api_route("/api/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"])
async def proxy_api(request: Request, path: str):
    url = f"http://127.0.0.1:8000/{path}"
    if request.url.query:
        url += f"?{request.url.query}"
    
    headers = dict(request.headers)
    headers.pop("host", None)
    headers.pop("content-length", None)
    
    req = client.build_request(
        method=request.method,
        url=url,
        headers=headers,
        content=request.stream()
    )
    response = await client.send(req, stream=True)
    return StreamingResponse(
        response.aiter_bytes(),
        status_code=response.status_code,
        headers=dict(response.headers)
    )

                                              
app.mount("/", StaticFiles(directory=os.path.dirname(__file__), html=True), name="static")

if __name__ == "__main__":
    uvicorn.run("proxy_server:app", host="0.0.0.0", port=3000, reload=True)
