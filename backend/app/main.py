from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

# Clean modules paths relative to app folder
from core.config import settings
from database.connection import connect_to_mongo, close_mongo_connection
from api.ai_routes import router as ai_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongo()
    yield
    await close_mongo_connection()

app = FastAPI(title=settings.PROJECT_NAME, lifespan=lifespan)

# CORS configuration for Frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# AI routes attach ho gaye
app.include_router(ai_router)

@app.get("/")
async def root():
    return {"message": f"Welcome to {settings.PROJECT_NAME} Backend!"}