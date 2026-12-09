from fastapi import APIRouter, Depends, HTTPException, Path, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.auth import get_current_user
from app.db import get_db
from app.models import User, UserBook
from app.schemas.my_books import SaveUserBookRequest, UserBookResponse

router = APIRouter(prefix="/my-books", tags=["my-books"])


@router.post("", response_model=UserBookResponse, status_code=status.HTTP_201_CREATED, operation_id="saveUserBook")
def save_user_book(
    payload: SaveUserBookRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserBook:
    book = db.scalar(
        select(UserBook).where(UserBook.user_id == current_user.id, UserBook.book_id == payload.book_id)
    )
    if book is None:
        book = UserBook(user_id=current_user.id, **payload.model_dump())
        db.add(book)
    else:
        for key, value in payload.model_dump().items():
            setattr(book, key, value)
    db.commit()
    db.refresh(book)
    return book


@router.get("/{book_id}", response_model=UserBookResponse, operation_id="getSavedUserBook")
def get_saved_user_book(
    book_id: str = Path(min_length=1, max_length=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserBook:
    book = db.scalar(select(UserBook).where(UserBook.user_id == current_user.id, UserBook.book_id == book_id))
    if book is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved book not found")
    return book


@router.get("", response_model=list[UserBookResponse], operation_id="listUserBooks")
def list_user_books(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> list[UserBook]:
    return list(db.scalars(select(UserBook).where(UserBook.user_id == current_user.id).order_by(UserBook.created_at.desc())))
