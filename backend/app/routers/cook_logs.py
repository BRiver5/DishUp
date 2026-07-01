from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..database import get_db
from ..deps import get_device_id

router = APIRouter(prefix="/cook-logs", tags=["cook-logs"])


@router.post("/{log_id}/rate", response_model=schemas.CookLogOut)
def rate_cook_log(
    log_id: int,
    data: schemas.RateIn,
    db: Session = Depends(get_db),
    device_id: str = Depends(get_device_id),
):
    log = crud.get_cook_log(db, device_id, log_id)
    if log is None:
        raise HTTPException(status_code=404, detail="Cook log not found")
    log = crud.rate_cook_log(db, log, data.rating)
    return log
