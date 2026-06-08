import logging

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from .. import schemas
from ..repositories.mountains import MountainRepository
from ..repositories.activity import ActivityRepository

logger = logging.getLogger(__name__)


class MountainService:
    def __init__(self, db: Session):
        self.repo = MountainRepository(db)
        self.activity_repo = ActivityRepository(db)

    def list(self):
        return self.repo.list()

    def create(self, data: schemas.MountainCreate):
        try:
            mountain = self.repo.create(data)
            logger.info("Mountain added: %s", mountain.name)
            self.activity_repo.create("Добавлена новая вершина", f"{mountain.name}, {mountain.height} м")
            return mountain
        except IntegrityError as exc:
            logger.warning("Mountain validation error: %s", exc)
            raise HTTPException(status_code=400, detail="Вершина с таким названием уже существует")

    def update(self, mountain_id: int, data: schemas.MountainUpdate):
        mountain = self.repo.get(mountain_id)
        if not mountain:
            raise HTTPException(status_code=404, detail="Вершина не найдена")
        if self.repo.has_groups(mountain_id):
            logger.warning("Attempt to update locked mountain id=%s", mountain_id)
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Данные о вершине нельзя изменить: по ней уже есть восхождения",
            )
        try:
            return self.repo.update(mountain, data)
        except SQLAlchemyError as exc:
            logger.exception("Mountain update database error")
            raise HTTPException(status_code=400, detail="Не удалось изменить вершину") from exc

    def groups_for_mountain(self, mountain_id: int):
        if not self.repo.get(mountain_id):
            raise HTTPException(status_code=404, detail="Вершина не найдена")
        return self.repo.groups_for_mountain(mountain_id)
