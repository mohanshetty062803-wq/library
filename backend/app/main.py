from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base

# Import Routers
from app.api.v1.auth import router as auth_router
from app.api.v1.categories import router as category_router
from app.api.v1.books import router as book_router
from app.api.v1.borrow import router as borrow_router

# Core Model Imports for database engine tracking
from app.models.user import User
from app.models.category import Category
from app.models.book import Book
from app.models.borrow import BorrowRecord

def create_application() -> FastAPI:
    Base.metadata.create_all(bind=engine)

    application = FastAPI(
        title=settings.PROJECT_NAME,
        version="1.0.0",
        docs_url="/docs",
        redoc_url="/redoc"
    )

    # --- UPDATED CORS MIDDLEWARE CONFIGURATION ---
    # This explicitly permits your React Vite development server to communicate with the API
    origins = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    application.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    # ---------------------------------------------
        
    # Mount routing segments
    application.include_router(auth_router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
    application.include_router(category_router, prefix=f"{settings.API_V1_STR}/categories", tags=["Book Categories"])
    application.include_router(book_router, prefix=f"{settings.API_V1_STR}/books", tags=["Books Directory"])
    application.include_router(borrow_router, prefix=f"{settings.API_V1_STR}/borrow", tags=["Borrow Transactions"])
        
    return application

app = create_application()

@app.get("/", tags=["Health"])
async def root_health_check():
    return {
        "status": "healthy",
        "project": settings.PROJECT_NAME,
        "version": "1.0.0"
    }