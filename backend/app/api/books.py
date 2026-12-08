import html
import re

import httpx
from fastapi import APIRouter, HTTPException, Path, Query, status

from app.config import required_env
from app.schemas.books import BookItem, BookSearchResponse

router = APIRouter(prefix="/books", tags=["books"])
YES24_SEARCH_URL = "https://apis.yes24.com/v1/goods/itemList"
YES24_DETAIL_URL = "https://apis.yes24.com/v1/goods/itemDetail"
HTML_TAG_PATTERN = re.compile(r"<[^>]+>")


def clean_text(value: object) -> str:
    return HTML_TAG_PATTERN.sub("", html.unescape(str(value or ""))).strip()


def api_key_or_error() -> str:
    api_key = required_env("YES24_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Yes24 API credentials are not configured",
        )
    return api_key


def map_item(item: dict[str, object]) -> BookItem:
    content_detail = item.get("contentDetail") or {}
    if not isinstance(content_detail, dict):
        content_detail = {}
    try:
        star_score = float(item.get("starScore") or 0)
    except (TypeError, ValueError):
        star_score = 0.0
    return BookItem(
        book_id=str(item.get("itemId") or item.get("goodsNo") or ""),
        title=clean_text(item.get("title")),
        author=clean_text(item.get("author")),
        publisher=clean_text(item.get("publisher")),
        cover=str(item.get("cover") or ""),
        book_introduction=clean_text(content_detail.get("bookIntroduction")),
        star_score=star_score,
    )


async def yes24_get(url: str, api_key: str, params: dict[str, object]) -> dict[str, object]:
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url, headers={"X-Api-Key": api_key}, params=params)
            response.raise_for_status()
            payload = response.json()
    except (httpx.HTTPError, ValueError) as error:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Yes24 API request failed") from error
    if not isinstance(payload, dict) or payload.get("success") is False:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Yes24 API returned an error")
    return payload


@router.get("/search", response_model=BookSearchResponse, operation_id="searchBooks")
async def search_books(query: str = Query(min_length=1, max_length=100)) -> BookSearchResponse:
    payload = await yes24_get(
        YES24_SEARCH_URL,
        api_key_or_error(),
        {"query": query, "category": "BOOK", "sort": "DEFAULT", "page": 1, "pageSize": 20, "detail": "Y"},
    )
    data = payload.get("data") or {}
    if not isinstance(data, dict):
        return BookSearchResponse(items=[], total=0)
    raw_items = data.get("items") or []
    items = [
        map_item(item)
        for item in raw_items
        if isinstance(item, dict) and (item.get("itemId") or item.get("goodsNo"))
    ]
    return BookSearchResponse(items=items, total=int(data.get("totalCount") or len(items)))


@router.get("/{book_id}", response_model=BookItem, operation_id="getBookDetail")
async def get_book_detail(book_id: str = Path(min_length=1, max_length=100)) -> BookItem:
    payload = await yes24_get(
        YES24_DETAIL_URL,
        api_key_or_error(),
        {"searchType": "ItemId", "query": book_id, "detail": "Y"},
    )
    data = payload.get("data") or {}
    raw_items = data.get("items") if isinstance(data, dict) else None
    item = raw_items[0] if isinstance(raw_items, list) and raw_items else None
    if not isinstance(item, dict):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not found")
    return map_item(item)
