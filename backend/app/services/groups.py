import logging
from datetime import date

from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from .. import schemas
from ..repositories.activity import ActivityRepository
from ..repositories.climbers import ClimberRepository
from ..repositories.groups import GroupRepository
from ..repositories.mountains import MountainRepository

logger = logging.getLogger(__name__)


class GroupService:
    def __init__(self, db: Session):
        self.repo = GroupRepository(db)
        self.mountain_repo = MountainRepository(db)
        self.climber_repo = ClimberRepository(db)
        self.activity_repo = ActivityRepository(db)

    def list(self):
        return self.repo.list()

    def create(self, data: schemas.GroupCreate):
        if not self.mountain_repo.get(data.mountain_id):
            raise HTTPException(status_code=404, detail="Выбранная вершина не найдена")
        try:
            group = self.repo.create(data)
            logger.info("Group added: %s", group.name)
            mountain = self.mountain_repo.get(group.mountain_id)
            self.activity_repo.create("Добавлена новая группа", f"{group.name}: {mountain.name if mountain else 'вершина не указана'}")
            return group
        except SQLAlchemyError as exc:
            logger.exception("Group create database error")
            raise HTTPException(status_code=400, detail="Не удалось добавить группу") from exc

    def update_dates(self, group_id: int, data: schemas.GroupUpdate):
        group = self.repo.get(group_id)
        if not group:
            raise HTTPException(status_code=404, detail="Группа не найдена")
        try:
            updated = self.repo.update_dates(group, data)
            self.activity_repo.create("Изменены даты группы", f"{updated.name}: {updated.start_date} - {updated.end_date or 'в процессе'}")
            return updated
        except SQLAlchemyError as exc:
            logger.exception("Group update database error")
            raise HTTPException(status_code=400, detail="Не удалось изменить даты группы") from exc

    def add_member(self, group_id: int, data: schemas.GroupMemberCreate):
        group = self.repo.get(group_id)
        if not group:
            raise HTTPException(status_code=404, detail="Группа не найдена")
        if not self.climber_repo.get(data.climber_id):
            raise HTTPException(status_code=404, detail="Альпинист не найден")
        overlapping_group = self.repo.find_overlapping_group_for_climber(data.climber_id, group)
        if overlapping_group:
            raise HTTPException(
                status_code=409,
                detail=(
                    "Альпиниста нельзя добавить в группу: "
                    f"в этот период он уже состоит в группе «{overlapping_group.name}»"
                ),
            )
        try:
            member = self.repo.add_member(group_id, data.climber_id)
            logger.info("Climber %s added to group %s", data.climber_id, group_id)
            climber = self.climber_repo.get(data.climber_id)
            self.activity_repo.create(
                "Альпинист добавлен в группу",
                f"{climber.full_name if climber else 'Альпинист'} -> {group.name if group else 'группа'}",
            )
            return member
        except IntegrityError as exc:
            logger.warning("Group member validation error: %s", exc)
            raise HTTPException(status_code=400, detail="Этот альпинист уже добавлен в группу")

    def delete_member(self, group_id: int, member_id: int):
        member = self.repo.get_member(group_id, member_id)
        if not member:
            raise HTTPException(status_code=404, detail="Участник группы не найден")
        climber_name = member.climber.full_name if member.climber else "Альпинист"
        group_name = member.group.name if member.group else "группа"
        self.repo.delete_member(member)
        self.activity_repo.create("Альпинист удален из группы", f"{climber_name} <- {group_name}")
        return None

    def members(self, group_id: int):
        if not self.repo.get(group_id):
            raise HTTPException(status_code=404, detail="Группа не найдена")
        return self.repo.members(group_id)

    def by_period(self, start_date: date, end_date: date):
        if end_date < start_date:
            raise HTTPException(status_code=400, detail="Дата окончания не может быть раньше даты начала")
        return self.repo.by_period(start_date, end_date)
