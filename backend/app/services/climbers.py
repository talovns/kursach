import logging
from datetime import date

from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from .. import schemas
from ..repositories.climbers import ClimberRepository
from ..repositories.activity import ActivityRepository

logger = logging.getLogger(__name__)


class ClimberService:
    def __init__(self, db: Session):
        self.repo = ClimberRepository(db)
        self.activity_repo = ActivityRepository(db)

    def list(self):
        return self.repo.list()

    def create(self, data: schemas.ClimberCreate):
        try:
            climber = self.repo.create(data)
            self.activity_repo.create("Добавлен новый альпинист", climber.full_name)
            return climber
        except SQLAlchemyError as exc:
            logger.exception("Climber create database error")
            raise HTTPException(status_code=400, detail="Не удалось добавить альпиниста") from exc

    def by_period(self, start_date: date, end_date: date):
        if end_date < start_date:
            raise HTTPException(status_code=400, detail="Дата окончания не может быть раньше даты начала")
        return self.repo.by_period(start_date, end_date)
