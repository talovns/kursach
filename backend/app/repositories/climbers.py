from datetime import date

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from .. import models, schemas


class ClimberRepository:
    def __init__(self, db: Session):
        self.db = db

    def list(self):
        return self.db.scalars(select(models.Climber).order_by(models.Climber.full_name)).all()

    def get(self, climber_id: int):
        return self.db.get(models.Climber, climber_id)

    def create(self, data: schemas.ClimberCreate):
        climber = models.Climber(**data.model_dump())
        self.db.add(climber)
        self.db.commit()
        self.db.refresh(climber)
        return climber

    def by_period(self, start_date: date, end_date: date):
        return self.db.scalars(
            select(models.Climber)
            .join(models.GroupMember)
            .join(models.Group)
            .where(
                models.Group.start_date <= end_date,
                or_(models.Group.end_date.is_(None), models.Group.end_date >= start_date),
            )
            .distinct()
            .order_by(models.Climber.full_name)
        ).all()
