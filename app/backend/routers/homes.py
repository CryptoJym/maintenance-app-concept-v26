import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.homes import HomesService
from dependencies.auth import get_current_user
from schemas.auth import UserResponse

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/homes", tags=["homes"])


# ---------- Pydantic Schemas ----------
class HomesData(BaseModel):
    """Entity data schema (for create/update)"""
    address: str
    square_footage: int = None
    year_built: int = None
    created_at: Optional[datetime] = None


class HomesUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    address: Optional[str] = None
    square_footage: Optional[int] = None
    year_built: Optional[int] = None
    created_at: Optional[datetime] = None


class HomesResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_id: str
    address: str
    square_footage: Optional[int] = None
    year_built: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class HomesListResponse(BaseModel):
    """List response schema"""
    items: List[HomesResponse]
    total: int
    skip: int
    limit: int


class HomesBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[HomesData]


class HomesBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: HomesUpdateData


class HomesBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[HomesBatchUpdateItem]


class HomesBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=HomesListResponse)
async def query_homess(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Query homess with filtering, sorting, and pagination (user can only see their own records)"""
    logger.debug(f"Querying homess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = HomesService(db)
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
        logger.debug(f"Found {result['total']} homess")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying homess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=HomesListResponse)
async def query_homess_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query homess with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying homess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = HomesService(db)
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
        logger.debug(f"Found {result['total']} homess")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying homess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=HomesResponse)
async def get_homes(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single homes by ID (user can only see their own records)"""
    logger.debug(f"Fetching homes with id: {id}, fields={fields}")
    
    service = HomesService(db)
    try:
        result = await service.get_by_id(id, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Homes with id {id} not found")
            raise HTTPException(status_code=404, detail="Homes not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching homes {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=HomesResponse, status_code=201)
async def create_homes(
    data: HomesData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new homes"""
    logger.debug(f"Creating new homes with data: {data}")
    
    service = HomesService(db)
    try:
        result = await service.create(data.model_dump(), user_id=str(current_user.id))
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create homes")
        
        logger.info(f"Homes created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating homes: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating homes: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[HomesResponse], status_code=201)
async def create_homess_batch(
    request: HomesBatchCreateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create multiple homess in a single request"""
    logger.debug(f"Batch creating {len(request.items)} homess")
    
    service = HomesService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump(), user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} homess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[HomesResponse])
async def update_homess_batch(
    request: HomesBatchUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update multiple homess in a single request (requires ownership)"""
    logger.debug(f"Batch updating {len(request.items)} homess")
    
    service = HomesService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict, user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} homess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=HomesResponse)
async def update_homes(
    id: int,
    data: HomesUpdateData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing homes (requires ownership)"""
    logger.debug(f"Updating homes {id} with data: {data}")

    service = HomesService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Homes with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Homes not found")
        
        logger.info(f"Homes {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating homes {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating homes {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_homess_batch(
    request: HomesBatchDeleteRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple homess by their IDs (requires ownership)"""
    logger.debug(f"Batch deleting {len(request.ids)} homess")
    
    service = HomesService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id, user_id=str(current_user.id))
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} homess successfully")
        return {"message": f"Successfully deleted {deleted_count} homess", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_homes(
    id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a single homes by ID (requires ownership)"""
    logger.debug(f"Deleting homes with id: {id}")
    
    service = HomesService(db)
    try:
        success = await service.delete(id, user_id=str(current_user.id))
        if not success:
            logger.warning(f"Homes with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Homes not found")
        
        logger.info(f"Homes {id} deleted successfully")
        return {"message": "Homes deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting homes {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")