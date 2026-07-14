from sqlalchemy import Column, Integer, ForeignKey, Date, Float, String
from sqlalchemy.orm import relationship
from app.core.database import Base

class BorrowRecord(Base):
    __tablename__ = "borrow_records"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    book_id = Column(Integer, ForeignKey("books.id", ondelete="CASCADE"), nullable=False)
    
    borrow_date = Column(Date, nullable=False)
    due_date = Column(Date, nullable=False)
    return_date = Column(Date, nullable=True) # Null until returned
    
    fine = Column(Float, default=0.0, nullable=False)
    status = Column(String, default="pending", nullable=False) # "pending", "approved", "returned", "overdue"

    # Relationships to join user and book objects easily
    student = relationship("User", back_populates="borrow_records")
    book = relationship("Book", back_populates="borrow_records")