from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import date, timedelta
from typing import List

from app.core.database import get_db
from app.api.v1.deps import get_current_user, check_admin_role
from app.models.borrow import BorrowRecord
from app.models.book import Book
from app.schemas.borrow import BorrowRecordCreate, BorrowRecordOut

router = APIRouter()

@router.post("/request", response_model=BorrowRecordOut, status_code=status.HTTP_201_CREATED)
def request_book_borrow(record_in: BorrowRecordCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """
    Submits a temporary book checkout application record.
    """
    book = db.query(Book).filter(Book.id == record_in.book_id).first()
    if not book or book.available_quantity <= 0:
        raise HTTPException(status_code=400, detail="Book is currently out of stock.")
    
    # Limit students to 3 active unreturned book instances
    active_borrows = db.query(BorrowRecord).filter(
        BorrowRecord.student_id == current_user.id,
        BorrowRecord.status.in_(["pending", "approved", "overdue"])
    ).count()
    if active_borrows >= 3 and current_user.role != "admin":
        raise HTTPException(status_code=400, detail="Borrow allowance limit exceeded (Max 3 books).")

    borrow_date = date.today()
    due_date = borrow_date + timedelta(days=14)  # 2-week baseline return timeframe

    record = BorrowRecord(
        student_id=current_user.id,
        book_id=book.id,
        borrow_date=borrow_date,
        due_date=due_date,
        status="pending" if current_user.role != "admin" else "approved"
    )
    
    if current_user.role == "admin" or book.available_quantity > 0:
        if current_user.role == "admin":
            book.available_quantity -= 1

    db.add(record)
    db.commit()
    db.refresh(record)
    return record

@router.patch("/{record_id}/approve", response_model=BorrowRecordOut)
def approve_borrow(record_id: int, db: Session = Depends(get_db), current_user=Depends(check_admin_role)):
    """
    Approves a pending checkout request and deducts 1 from available stock. (Admin restricted)
    """
    record = db.query(BorrowRecord).filter(BorrowRecord.id == record_id).first()
    if not record or record.status != "pending":
        raise HTTPException(status_code=400, detail="Record not eligible for approval.")
        
    book = db.query(Book).filter(Book.id == record.book_id).first()
    if book.available_quantity <= 0:
        raise HTTPException(status_code=400, detail="No physical library copies left to distribute.")
        
    book.available_quantity -= 1
    record.status = "approved"
    db.commit()
    db.refresh(record)
    return record

@router.patch("/{record_id}/return", response_model=BorrowRecordOut)
def return_book(record_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """
    Processes a returned book asset and automatically computes late fees ($2.00/day over schedule).
    """
    record = db.query(BorrowRecord).filter(BorrowRecord.id == record_id).first()
    if not record or record.status in ["returned"]:
        raise HTTPException(status_code=400, detail="Book already processed or missing.")
        
    book = db.query(Book).filter(Book.id == record.book_id).first()
    today = date.today()
    
    # Calculate late fine ($2 per day overdue)
    if today > record.due_date:
        days_overdue = (today - record.due_date).days
        record.fine = float(days_overdue * 2.0)
        record.status = "overdue"
    else:
        record.status = "returned"
        
    record.return_date = today
    book.available_quantity += 1
    
    db.commit()
    db.refresh(record)
    return record

@router.get("/my-records", response_model=List[BorrowRecordOut])
def list_my_borrows(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """
    Returns the absolute active borrowing transaction history log for the current student.
    """
    return db.query(BorrowRecord).filter(BorrowRecord.student_id == current_user.id).all()

@router.get("/all-records", response_model=List[BorrowRecordOut])
def list_all_borrows(db: Session = Depends(get_db), current_user=Depends(check_admin_role)):
    """
    Returns all processing transaction sheets inside the system. (Admin restricted)
    """
    return db.query(BorrowRecord).all()