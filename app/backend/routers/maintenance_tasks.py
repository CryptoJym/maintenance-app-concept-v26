import json
import logging
from typing import List, Optional


from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.maintenance_tasks import Maintenance_tasksService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/maintenance_tasks", tags=["maintenance_tasks"])


# ---------- Pydantic Schemas ----------
class Maintenance_tasksData(BaseModel):
    """Entity data schema (for create/update)"""
    category: str
    subcategory: str = None
    task_name: str
    frequency: str
    is_diy: bool = None
    diy_instructions: str = None
    estimated_time: str = None
    priority: str = None


class Maintenance_tasksUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    category: Optional[str] = None
    subcategory: Optional[str] = None
    task_name: Optional[str] = None
    frequency: Optional[str] = None
    is_diy: Optional[bool] = None
    diy_instructions: Optional[str] = None
    estimated_time: Optional[str] = None
    priority: Optional[str] = None


class Maintenance_tasksResponse(BaseModel):
    """Entity response schema"""
    id: int
    category: str
    subcategory: Optional[str] = None
    task_name: str
    frequency: str
    is_diy: Optional[bool] = None
    diy_instructions: Optional[str] = None
    estimated_time: Optional[str] = None
    priority: Optional[str] = None

    class Config:
        from_attributes = True


class Maintenance_tasksListResponse(BaseModel):
    """List response schema"""
    items: List[Maintenance_tasksResponse]
    total: int
    skip: int
    limit: int


class Maintenance_tasksBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Maintenance_tasksData]


class Maintenance_tasksBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Maintenance_tasksUpdateData


class Maintenance_tasksBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Maintenance_tasksBatchUpdateItem]


class Maintenance_tasksBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Maintenance_tasksListResponse)
async def query_maintenance_taskss(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query maintenance_taskss with filtering, sorting, and pagination"""
    logger.debug(f"Querying maintenance_taskss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Maintenance_tasksService(db)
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
        )
        logger.debug(f"Found {result['total']} maintenance_taskss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying maintenance_taskss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Maintenance_tasksListResponse)
async def query_maintenance_taskss_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query maintenance_taskss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying maintenance_taskss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Maintenance_tasksService(db)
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
        logger.debug(f"Found {result['total']} maintenance_taskss")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying maintenance_taskss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Maintenance_tasksResponse)
async def get_maintenance_tasks(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Get a single maintenance_tasks by ID"""
    logger.debug(f"Fetching maintenance_tasks with id: {id}, fields={fields}")
    
    service = Maintenance_tasksService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"Maintenance_tasks with id {id} not found")
            raise HTTPException(status_code=404, detail="Maintenance_tasks not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching maintenance_tasks {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Maintenance_tasksResponse, status_code=201)
async def create_maintenance_tasks(
    data: Maintenance_tasksData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new maintenance_tasks"""
    logger.debug(f"Creating new maintenance_tasks with data: {data}")
    
    service = Maintenance_tasksService(db)
    try:
        result = await service.create(data.model_dump())
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create maintenance_tasks")
        
        logger.info(f"Maintenance_tasks created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating maintenance_tasks: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating maintenance_tasks: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Maintenance_tasksResponse], status_code=201)
async def create_maintenance_taskss_batch(
    request: Maintenance_tasksBatchCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Create multiple maintenance_taskss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} maintenance_taskss")
    
    service = Maintenance_tasksService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump())
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} maintenance_taskss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Maintenance_tasksResponse])
async def update_maintenance_taskss_batch(
    request: Maintenance_tasksBatchUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update multiple maintenance_taskss in a single request"""
    logger.debug(f"Batch updating {len(request.items)} maintenance_taskss")
    
    service = Maintenance_tasksService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict)
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} maintenance_taskss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Maintenance_tasksResponse)
async def update_maintenance_tasks(
    id: int,
    data: Maintenance_tasksUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing maintenance_tasks"""
    logger.debug(f"Updating maintenance_tasks {id} with data: {data}")

    service = Maintenance_tasksService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"Maintenance_tasks with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Maintenance_tasks not found")
        
        logger.info(f"Maintenance_tasks {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating maintenance_tasks {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating maintenance_tasks {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_maintenance_taskss_batch(
    request: Maintenance_tasksBatchDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple maintenance_taskss by their IDs"""
    logger.debug(f"Batch deleting {len(request.ids)} maintenance_taskss")
    
    service = Maintenance_tasksService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id)
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} maintenance_taskss successfully")
        return {"message": f"Successfully deleted {deleted_count} maintenance_taskss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_maintenance_tasks(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a single maintenance_tasks by ID"""
    logger.debug(f"Deleting maintenance_tasks with id: {id}")
    
    service = Maintenance_tasksService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"Maintenance_tasks with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Maintenance_tasks not found")
        
        logger.info(f"Maintenance_tasks {id} deleted successfully")
        return {"message": "Maintenance_tasks deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting maintenance_tasks {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")