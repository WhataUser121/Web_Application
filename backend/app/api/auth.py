import hmac
import os
import secrets

from fastapi import APIRouter, HTTPException, status

from app.schemas.auth import LoginRequest, TokenResponse

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse, operation_id="login")
def login(payload: LoginRequest) -> TokenResponse:
    expected_username = os.getenv("DEMO_USERNAME", "demo")
    expected_password = os.getenv("DEMO_PASSWORD", "demo-password")
    if not (
        hmac.compare_digest(payload.username, expected_username)
        and hmac.compare_digest(payload.password, expected_password)
    ):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    return TokenResponse(access_token=secrets.token_urlsafe(32))
