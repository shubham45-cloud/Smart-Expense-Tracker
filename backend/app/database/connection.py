from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_instance = Database()

async def connect_to_mongo():
    """MongoDB se connection establish karta hai jab server start hota hai"""
    try:
        db_instance.client = AsyncIOMotorClient(settings.MONGODB_URL)
        db_instance.db = db_instance.client[settings.DATABASE_NAME]
        print("[INFO] MongoDB Connected Successfully!")
    except Exception as e:
        print(f"[ERROR] MongoDB Connection Failed: {str(e)}")

async def close_mongo_connection():
    """Server band hone par connection close karta hai"""
    if db_instance.client:
        db_instance.client.close()
        print("[INFO] MongoDB Connection Closed.")

def get_database():
    """Baaki routes mein database use karne ke liye instance deta hai"""
    return db_instance.db