from core.database import Base
from sqlalchemy import Column, Date, DateTime, Integer, String


class Appliances(Base):
    __tablename__ = "appliances"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    home_id = Column(Integer, nullable=True)
    category = Column(String, nullable=False)
    brand = Column(String, nullable=True)
    model = Column(String, nullable=True)
    purchase_date = Column(Date, nullable=True)
    warranty_expiry = Column(Date, nullable=True)
    warranty_document_key = Column(String, nullable=True)
    manual_document_key = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)