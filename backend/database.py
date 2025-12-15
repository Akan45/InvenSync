# from pymongo import MongoClient
# import os
# from dotenv import load_dotenv

# load_dotenv()
# MONGO_URI = os.getenv("MONGO_URI")

# client = MongoClient(MONGO_URI)
# db = client["invensync_db"]
# inventory_collection = db["inventory"]

# try:
#     client.admin.command('ping')
#     print("✅ Connected to MongoDB")
# except Exception as e:
#     print("❌ MongoDB connection failed:", e)

from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

try:
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=30000, connectTimeoutMS=30000)
    client.admin.command('ping')
    print("✅ Connected to MongoDB")
except Exception as e:
    print("❌ MongoDB connection failed:", e)

db = client["invensync_db"]
inventory_collection = db["inventory"]


