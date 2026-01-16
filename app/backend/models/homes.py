from core.database import Base
from sqlalchemy import Column, DateTime, Integer, String


class Homes(Base):
    __tablename__ = "homes"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    address = Column(String, nullable=False)
    square_footage = Column(Integer, nullable=True)
    year_built = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)