from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .. import models, schemas


class MountainRepository:
    def __init__(self, db: Session):
        self.db = db

    def list(self):
        return self.db.scalars(select(models.Mountain).order_by(models.Mountain.name)).all()

    def get(self, mountain_id: int):
        return self.db.get(models.Mountain, mountain_id)

    def create(self, data: schemas.MountainCreate):
        mountain = models.Mountain(**data.model_dump())
        self.db.add(mountain)
        self.db.commit()
        self.db.refresh(mountain)
        return mountain

    def update(self, mountain: models.Mountain, data: schemas.MountainUpdate):
        for key, value in data.model_dump().items():
            setattr(mountain, key, value)
        self.db.commit()
        self.db.refresh(mountain)
        return mountain

    def has_groups(self, mountain_id: int) -> bool:
        return self.db.scalars(
            select(models.Group.id).where(models.Group.mountain_id == mountain_id).limit(1)
        ).first() is not None

    def groups_for_mountain(self, mountain_id: int):
        return self.db.scalars(
            select(models.Group)
            .options(selectinload(models.Group.mountain))
            .where(models.Group.mountain_id == mountain_id)
            .order_by(models.Group.start_date)
        ).all()
