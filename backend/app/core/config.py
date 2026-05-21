from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Smart AI Expense Tracker"
    
    # Yeh variables ka hona zaroori hai taaki connection.py inhein read kar sake
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "ai_expense_tracker"
    GEMINI_API_KEY: str = "AIzaSyD5KDooYRFBcL737K19nv-ZLKjRapGPTnw"  # Isko khali chhod do, yeh automatic .env se load ho jayega

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore" # Agar .env mein zyada variables hon toh crash na ho

settings = Settings()