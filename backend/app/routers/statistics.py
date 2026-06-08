from typing import List

from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from .. import schemas
from ..database import get_db
from ..services.statistics import StatisticsService

router = APIRouter(prefix="/api/statistics", tags=["statistics"])


@router.get("/climber-ascents", response_model=List[schemas.ClimberAscentsStat])
def climber_ascents(db: Session = Depends(get_db)):
    return StatisticsService(db).climber_ascents()


@router.get("/mountain-climbers", response_model=List[schemas.MountainClimbersStat])
def mountain_climbers(db: Session = Depends(get_db)):
    return StatisticsService(db).mountain_climbers()


@router.get("/completed-mountain-climbers", response_model=List[schemas.MountainClimbersStat])
def completed_mountain_climbers(db: Session = Depends(get_db)):
    return StatisticsService(db).completed_mountain_climbers()


@router.get("/climber-mountain-statuses", response_model=List[schemas.ClimberMountainStatusStat])
def climber_mountain_statuses(db: Session = Depends(get_db)):
    return StatisticsService(db).climber_mountain_statuses()


@router.get("/climber-period-statuses", response_model=List[schemas.ClimberPeriodStatusStat])
def climber_period_statuses(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db),
):
    return StatisticsService(db).climber_period_statuses(start_date, end_date)
