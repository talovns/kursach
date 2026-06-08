from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import schemas
from ..database import get_db
from ..services.activity import ActivityService

router = APIRouter(prefix="/api/activity", tags=["activity"])


@router.get("", response_model=List[schemas.ActivityLogRead])
def recent_activity(db: Session = Depends(get_db)):
    return ActivityService(db).list_recent()
