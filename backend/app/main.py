from fastapi import FastAPI

from app.api.auth import router as auth_router
from app.api.items import router as items_router

app = FastAPI(
    title="New Project API",
    version="0.1.0",
    description="FastAPI source of truth for the generated frontend client.",
)
app.include_router(items_router)
app.include_router(auth_router)


@app.get("/health", tags=["system"], operation_id="healthCheck")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
