from core.database import Base
from sqlalchemy import Column, Float, Integer, String


class Service_providers(Base):
    __tablename__ = "service_providers"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    email = Column(String, nullable=True)
    website = Column(String, nullable=True)
    rating = Column(Float, nullable=True)
    service_area = Column(String, nullable=True)