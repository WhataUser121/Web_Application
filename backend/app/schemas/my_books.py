from datetime import datetime

from pydantic import BaseModel, Field, field_validator


class SaveUserBookRequest(BaseModel):
    book_id: str = Field(min_length=1, max_length=100)
    title: str = Field(min_length=1, max_length=500)
    author: str = Field(min_length=1, max_length=500)
    publisher: str = Field(min_length=1, max_length=500)
    cover: str = Field(min_length=1, max_length=2000)
    book_introduction: str
    star_score: float
    user_rating: float = Field(default=0.0, ge=0.0, le=5.0)
    user_review: str = Field(default="리뷰 없음", max_length=2000)

    @field_validator("user_review")
    @classmethod
    def normalize_review(cls, value: str) -> str:
        return value or "리뷰 없음"


class UserBookResponse(SaveUserBookRequest):
    id: int
    user_id: int
    created_at: datetime
