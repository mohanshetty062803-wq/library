from pydantic import BaseModel, Field
from typing import Optional

class BookBase(BaseModel):
    title: str
    author: str
    isbn: str
    quantity: int = Field(default=1, ge=0)
    shelf_number: Optional[str] = None
    category_id: int

class BookCreate(BookBase):
    pass

class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    quantity: Optional[int] = Field(None, ge=0)
    shelf_number: Optional[str] = None
    category_id: Optional[int] = None

class BookOut(BookBase):
    id: int
    available_quantity: int

    class Config:
        from_attributes = True