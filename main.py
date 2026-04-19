from fastapi import FastAPI
from app.auth.routes import router as auth_router
from app.db.database import engine
from app.auth.models import Base
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(
    title="Customer Support API",
    description="Backend for AI Support Agents",
    version="0.1.0",
    lifespan=lifespan
)

app.include_router(auth_router)

app.get("/")
def status_check():
    return {"status": "ok", "message": "Sever is running perfectly"}