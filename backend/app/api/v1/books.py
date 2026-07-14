from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.api.v1.deps import check_admin_role, get_current_user
from app.models.book import Book
from app.schemas.book import BookCreate, BookUpdate, BookOut

router = APIRouter()

@router.post("/", response_model=BookOut, status_code=status.HTTP_201_CREATED)
def add_book(book_in: BookCreate, db: Session = Depends(get_db), current_user=Depends(check_admin_role)):
    """
    Registers a new book asset entry into inventory catalog. (Admin restricted)
    """
    existing = db.query(Book).filter(Book.isbn == book_in.isbn).first()
    if existing:
        raise HTTPException(status_code=400, detail="A book entry with this ISBN already exists.")
    
    book = Book(
        **book_in.model_dump(),
        available_quantity=book_in.quantity
    )
    db.add(book)
    db.commit()
    db.refresh(book)
    return book

@router.get("/", response_model=List[BookOut])
def list_books(
    category_id: Optional[int] = None, 
    search: Optional[str] = None, 
    db: Session = Depends(get_db), 
    current_user=Depends(get_current_user)
):
    """
    Retrieves and filters books matching optional query parameters.
    """
    query = db.query(Book)
    if category_id:
        query = query.filter(Book.category_id == category_id)
    if search:
        query = query.filter((Book.title.contains(search)) | (Book.author.contains(search)))
    return query.all()

@router.put("/{book_id}", response_model=BookOut)
def update_book(book_id: int, book_in: BookUpdate, db: Session = Depends(get_db), current_user=Depends(check_admin_role)):
    """
    Modifies volume counts, descriptions, or shelf placements. (Admin restricted)
    """
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Target book listing not found.")
    
    update_data = book_in.model_dump(exclude_unset=True)
    
    # Adjust live available counts matching absolute structural shifts
    if "quantity" in update_data:
        diff = update_data["quantity"] - book.quantity
        if book.available_quantity + diff < 0:
            raise HTTPException(status_code=400, detail="Cannot lower count below active external borrow loans.")
        book.available_quantity += diff

    for key, value in update_data.items():
        setattr(book, key, value)
        
    db.commit()
    db.refresh(book)
    return book