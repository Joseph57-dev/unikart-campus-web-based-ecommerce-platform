import uuid
from typing import Any

from fastapi import APIRouter, Depends

from app.models.item import Item, ItemCreate
from app.services.auth import validate_cognito_token
from app.services.dynamodb import create_item, get_items, now_iso, search_items

router = APIRouter(tags=["items"])


@router.get("/items", response_model=list[Item])
def fetch_items() -> list[dict[str, Any]]:
    return get_items()


@router.get("/search", response_model=list[Item])
def search(q: str = "") -> list[dict[str, Any]]:
    return search_items(q)


@router.post("/items", response_model=Item)
def add_item(payload: ItemCreate, claims: dict[str, Any] = Depends(validate_cognito_token)) -> dict[str, Any]:
    item = {
        "itemId": str(uuid.uuid4()),
        "title": payload.title.strip(),
        "titleLower": payload.title.strip().lower(),
        "price": payload.price,
        "location": payload.location,
        "description": payload.description.strip(),
        "descriptionLower": payload.description.strip().lower(),
        "createdAt": now_iso(),
        "sellerEmail": str(claims.get("email", "")).lower(),
    }
    return create_item(item)
