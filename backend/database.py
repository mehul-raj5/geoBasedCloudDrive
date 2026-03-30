import motor.motor_asyncio
from pymongo import MongoClient
import os

                                              
MONGO_DETAILS = os.getenv("MONGO_URI", "mongodb+srv://mehul:mehul1234@cluster0.cpwddl5.mongodb.net/")

                                
async_client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_DETAILS)
db = async_client.dist_drive_db

             
users_collection = db.get_collection("users")
files_collection = db.get_collection("files")
access_logs_collection = db.get_collection("access_logs")
analytics_collection = db.get_collection("analytics")

                                                     
sync_client = MongoClient(MONGO_DETAILS)
sync_db = sync_client.dist_drive_db
