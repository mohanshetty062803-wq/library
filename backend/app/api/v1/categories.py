from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.api.v1.deps import check_admin_role, get_current_user
from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryOut

router = APIRouter()

@router.post("/", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(category_in: CategoryCreate, db: Session = Depends(get_db), current_user=Depends(check_admin_role)):
    """
    Creates a new book classification category. (Admin restricted)
    """
    existing = db.query(Category).filter(Category.name.like(category_in.name)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category already exists.")
    
    category = Category(name=category_in.name)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category

@router.get("/", response_model=List[CategoryOut])
def list_categories(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """
    Returns a comprehensive list of all active database book categories.
    """
    return db.query(Category).all()