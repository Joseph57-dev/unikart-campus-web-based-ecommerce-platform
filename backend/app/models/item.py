from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field

Location = Literal["Town Campus Hall", "Kihumuro Halls"]


class ItemCreate(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    price: Decimal = Field(gt=0)
    location: Location
    description: str = Field(min_length=5, max_length=1000)


class Item(BaseModel):
    itemId: str
    title: str
    price: float
    location: Location
    description: str
    createdAt: str
