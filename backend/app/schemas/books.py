from pydantic import BaseModel, Field


class BookItem(BaseModel):
    book_id: str = Field(min_length=1)
    title: str
    author: str
    publisher: str
    cover: str
    book_introduction: str
    star_score: float


class BookSearchResponse(BaseModel):
    items: list[BookItem]
    total: int
