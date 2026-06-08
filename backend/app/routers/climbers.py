from datetime import date
from typing import List

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from .. import schemas
from ..database import get_db
from ..services.climbers import ClimberService

router = APIRouter(prefix="/api/climbers", tags=["climbers"])


@router.get("", response_model=List[schemas.ClimberRead])
def list_climbers(db: Session = Depends(get_db)):
    return ClimberService(db).list()


@router.post("", response_model=schemas.ClimberRead, status_code=201)
def create_climber(data: schemas.ClimberCreate, db: Session = Depends(get_db)):
    return ClimberService(db).create(data)


@router.get("/by-period", response_model=List[schemas.ClimberRead])
def climbers_by_period(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db),
):
    return ClimberService(db).by_period(start_date, end_date)
