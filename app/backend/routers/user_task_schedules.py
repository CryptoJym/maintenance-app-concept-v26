import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.user_task_schedules import User_task_schedulesService
from dependencies.auth import get_current_user
from schemas.auth import UserResponse

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/user_task_schedules", tags=["user_task_schedules"])


# ---------- Pydantic Schemas ----------
class User_task_schedulesData(BaseModel):
    """Entity data schema (for create/update)"""
    maintenance_task_id: int
    asset_type: str = None
    asset_id: int = None
    due_date: date
    completed: bool = None
    completed_at: Optional[datetime] = None
    notes: str = None
    created_at: Optional[datetime] = None


class User_task_schedulesUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    maintenance_task_id: Optional[int] = None
    asset_type: Optional[str] = None
    asset_id: Optional[int] = None
    due_date: Optional[date] = None
    completed: Optional[bool] = None
    completed_at: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None


class User_task_schedulesResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_id: str
    maintenance_task_id: int
    asset_type: Optional[str] = None
    asset_id: Optional[int] = None
    due_date: date
    completed: Optional[bool] = None
    completed_at: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class User_task_schedulesListResponse(BaseModel):
    """List response schema"""
    items: List[User_task_schedulesResponse]
    total: int
    skip: int
    limit: int


class User_task_schedulesBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[User_task_schedulesData]


class User_task_schedulesBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: User_task_schedulesUpdateData


class User_task_schedulesBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[User_task_schedulesBatchUpdateItem]


class User_task_schedulesBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=User_task_schedulesListResponse)
async def query_user_task_scheduless(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Query user_task_scheduless with filtering, sorting, and pagination (user can only see their own records)"""
    logger.debug(f"Querying user_task_scheduless: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = User_task_schedulesService(db)
    try:
        # Parse query JSON if provided
        query_dict = None
        if query:
            try:
                query_dict = json.loads(query)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid query JSON format")
        
        result = await service.get_list(
            skip=skip, 
            limit=limit,
            query_dict=query_dict,
            sort=sort,
            user_id=str(current_user.id),
        )
        logger.debug(f"Found {result['total']} user_task_scheduless")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying user_task_scheduless: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=User_task_schedulesListResponse)
async def query_user_task_scheduless_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query user_task_scheduless with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying user_task_scheduless: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = User_task_schedulesService(db)
    try:
        # Parse query JSON if provided
        query_dict = None
        if query:
            try:
                query_dict = json.loads(query)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid query JSON format")

        result = await service.get_list(
            skip=skip,
            limit=limit,
            query_dict=query_dict,
            sort=sort
        )
        logger.debug(f"Found {result['total']} user_task_scheduless")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying user_task_scheduless: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=User_task_schedulesResponse)
async def get_user_task_schedules(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single user_task_schedules by ID (user can only see their own records)"""
    logger.debug(f"Fetching user_task_schedules with id: {id}, fields={fields}")
    
    service = User_task_schedulesService(db)
    try:
        result = await service.get_by_id(id, user_id=str(current_user.id))
        if not result:
            logger.warning(f"User_task_schedules with id {id} not found")
            raise HTTPException(status_code=404, detail="User_task_schedules not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching user_task_schedules {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=User_task_schedulesResponse, status_code=201)
async def create_user_task_schedules(
    data: User_task_schedulesData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new user_task_schedules"""
    logger.debug(f"Creating new user_task_schedules with data: {data}")
    
    service = User_task_schedulesService(db)
    try:
        result = await service.create(data.model_dump(), user_id=str(current_user.id))
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create user_task_schedules")
        
        logger.info(f"User_task_schedules created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating user_task_schedules: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating user_task_schedules: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[User_task_schedulesResponse], status_code=201)
async def create_user_task_scheduless_batch(
    request: User_task_schedulesBatchCreateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create multiple user_task_scheduless in a single request"""
    logger.debug(f"Batch creating {len(request.items)} user_task_scheduless")
    
    service = User_task_schedulesService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump(), user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} user_task_scheduless successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[User_task_schedulesResponse])
async def update_user_task_scheduless_batch(
    request: User_task_schedulesBatchUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update multiple user_task_scheduless in a single request (requires ownership)"""
    logger.debug(f"Batch updating {len(request.items)} user_task_scheduless")
    
    service = User_task_schedulesService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict, user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} user_task_scheduless successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=User_task_schedulesResponse)
async def update_user_task_schedules(
    id: int,
    data: User_task_schedulesUpdateData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing user_task_schedules (requires ownership)"""
    logger.debug(f"Updating user_task_schedules {id} with data: {data}")

    service = User_task_schedulesService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict, user_id=str(current_user.id))
        if not result:
            logger.warning(f"User_task_schedules with id {id} not found for update")
            raise HTTPException(status_code=404, detail="User_task_schedules not found")
        
        logger.info(f"User_task_schedules {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating user_task_schedules {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating user_task_schedules {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_user_task_scheduless_batch(
    request: User_task_schedulesBatchDeleteRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple user_task_scheduless by their IDs (requires ownership)"""
    logger.debug(f"Batch deleting {len(request.ids)} user_task_scheduless")
    
    service = User_task_schedulesService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id, user_id=str(current_user.id))
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} user_task_scheduless successfully")
        return {"message": f"Successfully deleted {deleted_count} user_task_scheduless", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_user_task_schedules(
    id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a single user_task_schedules by ID (requires ownership)"""
    logger.debug(f"Deleting user_task_schedules with id: {id}")
    
    service = User_task_schedulesService(db)
    try:
        success = await service.delete(id, user_id=str(current_user.id))
        if not success:
            logger.warning(f"User_task_schedules with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="User_task_schedules not found")
        
        logger.info(f"User_task_schedules {id} deleted successfully")
        return {"message": "User_task_schedules deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting user_task_schedules {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")