from core.database import Base
from sqlalchemy import Boolean, Column, Date, DateTime, Integer, String


class User_task_schedules(Base):
    __tablename__ = "user_task_schedules"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    maintenance_task_id = Column(Integer, nullable=False)
    asset_type = Column(String, nullable=True)
    asset_id = Column(Integer, nullable=True)
    due_date = Column(Date, nullable=False)
    completed = Column(Boolean, nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    notes = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)