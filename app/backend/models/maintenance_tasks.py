from core.database import Base
from sqlalchemy import Boolean, Column, Integer, String


class Maintenance_tasks(Base):
    __tablename__ = "maintenance_tasks"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    category = Column(String, nullable=False)
    subcategory = Column(String, nullable=True)
    task_name = Column(String, nullable=False)
    frequency = Column(String, nullable=False)
    is_diy = Column(Boolean, nullable=True)
    diy_instructions = Column(String, nullable=True)
    estimated_time = Column(String, nullable=True)
    priority = Column(String, nullable=True)