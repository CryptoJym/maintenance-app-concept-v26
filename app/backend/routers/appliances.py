import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.appliances import AppliancesService
from dependencies.auth import get_current_user
from schemas.auth import UserResponse

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/appliances", tags=["appliances"])


# ---------- Pydantic Schemas ----------
class AppliancesData(BaseModel):
    """Entity data schema (for create/update)"""
    home_id: int = None
    category: str
    brand: str = None
    model: str = None
    purchase_date: Optional[date] = None
    warranty_expiry: Optional[date] = None
    warranty_document_key: str = None
    manual_document_key: str = None
    created_at: Optional[datetime] = None


class AppliancesUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    home_id: Optional[int] = None
    category: Optional[str] = None
    brand: Optional[str] = None
    model: Optional[str] = None
    purchase_date: Optional[date] = None
    warranty_expiry: Optional[date] = None
    warranty_document_key: Optional[str] = None
    manual_document_key: Optional[str] = None
    created_at: Optional[datetime] = None


class AppliancesResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_id: str
    home_id: Optional[int] = None
    category: str
    brand: Optional[str] = None
    model: Optional[str] = None
    purchase_date: Optional[date] = None
    warranty_expiry: Optional[date] = None
    warranty_document_key: Optional[str] = None
    manual_document_key: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AppliancesListResponse(BaseModel):
    """List response schema"""
    items: List[AppliancesResponse]
    total: int
    skip: int
    limit: int


class AppliancesBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[AppliancesData]


class AppliancesBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: AppliancesUpdateData


class AppliancesBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[AppliancesBatchUpdateItem]


class AppliancesBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=AppliancesListResponse)
async def query_appliancess(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Query appliancess with filtering, sorting, and pagination (user can only see their own records)"""
    logger.debug(f"Querying appliancess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = AppliancesService(db)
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
        logger.debug(f"Found {result['total']} appliancess")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying appliancess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=AppliancesListResponse)
async def query_appliancess_all(
    query: str = Query(None, description="Query conditions (JSON string)"),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query appliancess with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying appliancess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = AppliancesService(db)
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
        logger.debug(f"Found {result['total']} appliancess")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error querying appliancess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=AppliancesResponse)
async def get_appliances(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single appliances by ID (user can only see their own records)"""
    logger.debug(f"Fetching appliances with id: {id}, fields={fields}")
    
    service = AppliancesService(db)
    try:
        result = await service.get_by_id(id, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Appliances with id {id} not found")
            raise HTTPException(status_code=404, detail="Appliances not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching appliances {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=AppliancesResponse, status_code=201)
async def create_appliances(
    data: AppliancesData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new appliances"""
    logger.debug(f"Creating new appliances with data: {data}")
    
    service = AppliancesService(db)
    try:
        result = await service.create(data.model_dump(), user_id=str(current_user.id))
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create appliances")
        
        logger.info(f"Appliances created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating appliances: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating appliances: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[AppliancesResponse], status_code=201)
async def create_appliancess_batch(
    request: AppliancesBatchCreateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create multiple appliancess in a single request"""
    logger.debug(f"Batch creating {len(request.items)} appliancess")
    
    service = AppliancesService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump(), user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} appliancess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[AppliancesResponse])
async def update_appliancess_batch(
    request: AppliancesBatchUpdateRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update multiple appliancess in a single request (requires ownership)"""
    logger.debug(f"Batch updating {len(request.items)} appliancess")
    
    service = AppliancesService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict, user_id=str(current_user.id))
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} appliancess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=AppliancesResponse)
async def update_appliances(
    id: int,
    data: AppliancesUpdateData,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing appliances (requires ownership)"""
    logger.debug(f"Updating appliances {id} with data: {data}")

    service = AppliancesService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict, user_id=str(current_user.id))
        if not result:
            logger.warning(f"Appliances with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Appliances not found")
        
        logger.info(f"Appliances {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating appliances {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating appliances {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_appliancess_batch(
    request: AppliancesBatchDeleteRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple appliancess by their IDs (requires ownership)"""
    logger.debug(f"Batch deleting {len(request.ids)} appliancess")
    
    service = AppliancesService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id, user_id=str(current_user.id))
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} appliancess successfully")
        return {"message": f"Successfully deleted {deleted_count} appliancess", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_appliances(
    id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a single appliances by ID (requires ownership)"""
    logger.debug(f"Deleting appliances with id: {id}")
    
    service = AppliancesService(db)
    try:
        success = await service.delete(id, user_id=str(current_user.id))
        if not success:
            logger.warning(f"Appliances with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Appliances not found")
        
        logger.info(f"Appliances {id} deleted successfully")
        return {"message": "Appliances deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting appliances {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")