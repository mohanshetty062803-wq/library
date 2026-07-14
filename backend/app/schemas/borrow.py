from pydantic import BaseModel
from datetime import date
from typing import Optional
from app.schemas.book import BookOut

class BorrowRecordBase(BaseModel):
    book_id: int

class BorrowRecordCreate(BorrowRecordBase):
    pass

class BorrowRecordOut(BaseModel):
    id: int
    student_id: int
    book_id: int
    borrow_date: date
    due_date: date
    return_date: Optional[date] = None
    fine: float
    status: str
    book: Optional[BookOut] = None

    class Config:
        from_attributes = True