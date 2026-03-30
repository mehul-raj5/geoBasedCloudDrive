from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class UserCreate(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    username: str

class Token(BaseModel):
    access_token: str
    token_type: str

class FileMetadata(BaseModel):
    file_id: str
    filename: str
    owner: str
    is_public: bool
    hosted_on_node: str
    upload_time: datetime

class AccessLog(BaseModel):
    user_id: str
    file_id: str
    action: str                                      
    node_id: str
    timestamp: datetime
