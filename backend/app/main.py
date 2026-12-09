from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

from fastapi import FastAPI

from app.db import Base, engine
from app import models  # noqa: F401
from app.api.auth import router as auth_router
from app.api.books import router as books_router
from app.api.items import router as items_router
from app.api.my_books import router as my_books_router

app = FastAPI(
    title="New Project API",
    version="0.1.0",
    description="FastAPI source of truth for the generated frontend client.",
)
app.include_router(items_router)
app.include_router(auth_router)
app.include_router(books_router)
app.include_router(my_books_router)


@app.on_event("startup")
def create_tables() -> None:
    Base.metadata.create_all(bind=engine)


@app.get("/health", tags=["system"], operation_id="healthCheck")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
