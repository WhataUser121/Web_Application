import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")


def required_env(name: str) -> str | None:
    value = os.getenv(name)
    return value.strip() if value else None
