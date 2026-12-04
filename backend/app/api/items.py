from fastapi import APIRouter

from app.schemas.items import Item

router = APIRouter(prefix="/items", tags=["items"])


@router.get("", response_model=list[Item], operation_id="listItems")
def list_items() -> list[Item]:
    return [
        Item(id=1, name="Sample item", description="OpenAPI generation sample"),
    ]
