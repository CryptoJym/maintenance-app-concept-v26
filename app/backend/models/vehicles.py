from core.database import Base
from sqlalchemy import Column, DateTime, Integer, String


class Vehicles(Base):
    __tablename__ = "vehicles"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    make = Column(String, nullable=False)
    model = Column(String, nullable=False)
    year = Column(Integer, nullable=False)
    mileage = Column(Integer, nullable=True)
    vin = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)