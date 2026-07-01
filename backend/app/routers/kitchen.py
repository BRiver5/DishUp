from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..database import get_db
from ..deps import get_device_id

router = APIRouter(prefix="/kitchen", tags=["kitchen"])


@router.get("/summary", response_model=schemas.KitchenSummary)
def kitchen_summary(
    db: Session = Depends(get_db),
    device_id: str = Depends(get_device_id),
):
    return crud.kitchen_summary(db, device_id)


@router.get("/ratings", response_model=list[schemas.RatingRow])
def kitchen_ratings(
    db: Session = Depends(get_db),
    device_id: str = Depends(get_device_id),
):
    return crud.kitchen_ratings(db, device_id)
