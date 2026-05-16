"""MongoDB database connection and collections."""

import certifi
from pymongo import MongoClient
from pymongo.database import Database
from pymongo.collection import Collection

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings from environment variables."""

    mongo_uri: str = "mongodb://localhost:27017"
    jwt_secret: str = "default-secret-change-me"

    class Config:
        env_file = ".env"
        extra = "ignore"
        env_file_encoding = "utf-8"
        # Env vars: MONGO_URI, JWT_SECRET


settings = Settings()

# Use certifi for SSL certificate verification with MongoDB Atlas
client: MongoClient = MongoClient(settings.mongo_uri, tlsCAFile=certifi.where())
db: Database = client.ai_food_quality
users_collection: Collection = db.users
scans_collection: Collection = db.scans
