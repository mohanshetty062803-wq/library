from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# For SQLite, we require 'check_same_thread=False' to allow multi-threaded FastAPI requests.
# This flag is safely ignored by production databases like PostgreSQL later on.
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
else:
    connect_args = {}

# 1. Initialize the central Database Engine
engine = create_engine(
    settings.DATABASE_URL, 
    connect_args=connect_args
)

# 2. Establish a factory for generating individual transient database sessions
SessionLocal = sessionmaker(
    autocommit=False, 
    autoflush=False, 
    bind=engine
)

# 3. Create the Base declarative class that all database tables will inherit from
Base = declarative_base()

# 4. Request-lifecycle Dependency Provider
def get_db():
    """
    Yields a transactional database session context.
    Guarantees that the session is closed automatically after processing the request.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()