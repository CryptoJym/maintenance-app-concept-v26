import logging
from typing import Optional, Dict, Any, List

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models.user_task_schedules import User_task_schedules

logger = logging.getLogger(__name__)


# ------------------ Service Layer ------------------
class User_task_schedulesService:
    """Service layer for User_task_schedules operations"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: Dict[str, Any], user_id: Optional[str] = None) -> Optional[User_task_schedules]:
        """Create a new user_task_schedules"""
        try:
            if user_id:
                data['user_id'] = user_id
            obj = User_task_schedules(**data)
            self.db.add(obj)
            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Created user_task_schedules with id: {obj.id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating user_task_schedules: {str(e)}")
            raise

    async def check_ownership(self, obj_id: int, user_id: str) -> bool:
        """Check if user owns this record"""
        try:
            obj = await self.get_by_id(obj_id, user_id=user_id)
            return obj is not None
        except Exception as e:
            logger.error(f"Error checking ownership for user_task_schedules {obj_id}: {str(e)}")
            return False

    async def get_by_id(self, obj_id: int, user_id: Optional[str] = None) -> Optional[User_task_schedules]:
        """Get user_task_schedules by ID (user can only see their own records)"""
        try:
            query = select(User_task_schedules).where(User_task_schedules.id == obj_id)
            if user_id:
                query = query.where(User_task_schedules.user_id == user_id)
            result = await self.db.execute(query)
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching user_task_schedules {obj_id}: {str(e)}")
            raise

    async def get_list(
        self, 
        skip: int = 0, 
        limit: int = 20, 
        user_id: Optional[str] = None,
        query_dict: Optional[Dict[str, Any]] = None,
        sort: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Get paginated list of user_task_scheduless (user can only see their own records)"""
        try:
            query = select(User_task_schedules)
            count_query = select(func.count(User_task_schedules.id))
            
            if user_id:
                query = query.where(User_task_schedules.user_id == user_id)
                count_query = count_query.where(User_task_schedules.user_id == user_id)
            
            if query_dict:
                for field, value in query_dict.items():
                    if hasattr(User_task_schedules, field):
                        query = query.where(getattr(User_task_schedules, field) == value)
                        count_query = count_query.where(getattr(User_task_schedules, field) == value)
            
            count_result = await self.db.execute(count_query)
            total = count_result.scalar()

            if sort:
                if sort.startswith('-'):
                    field_name = sort[1:]
                    if hasattr(User_task_schedules, field_name):
                        query = query.order_by(getattr(User_task_schedules, field_name).desc())
                else:
                    if hasattr(User_task_schedules, sort):
                        query = query.order_by(getattr(User_task_schedules, sort))
            else:
                query = query.order_by(User_task_schedules.id.desc())

            result = await self.db.execute(query.offset(skip).limit(limit))
            items = result.scalars().all()

            return {
                "items": items,
                "total": total,
                "skip": skip,
                "limit": limit,
            }
        except Exception as e:
            logger.error(f"Error fetching user_task_schedules list: {str(e)}")
            raise

    async def update(self, obj_id: int, update_data: Dict[str, Any], user_id: Optional[str] = None) -> Optional[User_task_schedules]:
        """Update user_task_schedules (requires ownership)"""
        try:
            obj = await self.get_by_id(obj_id, user_id=user_id)
            if not obj:
                logger.warning(f"User_task_schedules {obj_id} not found for update")
                return None
            for key, value in update_data.items():
                if hasattr(obj, key) and key != 'user_id':
                    setattr(obj, key, value)

            await self.db.commit()
            await self.db.refresh(obj)
            logger.info(f"Updated user_task_schedules {obj_id}")
            return obj
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating user_task_schedules {obj_id}: {str(e)}")
            raise

    async def delete(self, obj_id: int, user_id: Optional[str] = None) -> bool:
        """Delete user_task_schedules (requires ownership)"""
        try:
            obj = await self.get_by_id(obj_id, user_id=user_id)
            if not obj:
                logger.warning(f"User_task_schedules {obj_id} not found for deletion")
                return False
            await self.db.delete(obj)
            await self.db.commit()
            logger.info(f"Deleted user_task_schedules {obj_id}")
            return True
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting user_task_schedules {obj_id}: {str(e)}")
            raise

    async def get_by_field(self, field_name: str, field_value: Any) -> Optional[User_task_schedules]:
        """Get user_task_schedules by any field"""
        try:
            if not hasattr(User_task_schedules, field_name):
                raise ValueError(f"Field {field_name} does not exist on User_task_schedules")
            result = await self.db.execute(
                select(User_task_schedules).where(getattr(User_task_schedules, field_name) == field_value)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching user_task_schedules by {field_name}: {str(e)}")
            raise

    async def list_by_field(
        self, field_name: str, field_value: Any, skip: int = 0, limit: int = 20
    ) -> List[User_task_schedules]:
        """Get list of user_task_scheduless filtered by field"""
        try:
            if not hasattr(User_task_schedules, field_name):
                raise ValueError(f"Field {field_name} does not exist on User_task_schedules")
            result = await self.db.execute(
                select(User_task_schedules)
                .where(getattr(User_task_schedules, field_name) == field_value)
                .offset(skip)
                .limit(limit)
                .order_by(User_task_schedules.id.desc())
            )
            return result.scalars().all()
        except Exception as e:
            logger.error(f"Error fetching user_task_scheduless by {field_name}: {str(e)}")
            raise