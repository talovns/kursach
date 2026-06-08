from datetime import date

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from .. import models, schemas


class GroupRepository:
    def __init__(self, db: Session):
        self.db = db

    def list(self):
        return self.db.scalars(
            select(models.Group)
            .options(selectinload(models.Group.mountain))
            .order_by(models.Group.start_date.desc())
        ).all()

    def get(self, group_id: int):
        return self.db.get(models.Group, group_id)

    def create(self, data: schemas.GroupCreate):
        group = models.Group(**data.model_dump())
        self.db.add(group)
        self.db.commit()
        self.db.refresh(group)
        return group

    def update_dates(self, group: models.Group, data: schemas.GroupUpdate):
        group.start_date = data.start_date
        group.end_date = data.end_date
        self.db.commit()
        self.db.refresh(group)
        return group

    def add_member(self, group_id: int, climber_id: int):
        member = models.GroupMember(group_id=group_id, climber_id=climber_id)
        self.db.add(member)
        self.db.commit()
        self.db.refresh(member)
        return member

    def find_overlapping_group_for_climber(self, climber_id: int, target_group: models.Group):
        max_date = date(9999, 12, 31)
        target_end = target_group.end_date or max_date
        return self.db.scalars(
            select(models.Group)
            .join(models.GroupMember, models.GroupMember.group_id == models.Group.id)
            .where(
                models.GroupMember.climber_id == climber_id,
                models.Group.id != target_group.id,
                models.Group.start_date <= target_end,
                func.coalesce(models.Group.end_date, max_date) >= target_group.start_date,
            )
            .order_by(models.Group.start_date)
            .limit(1)
        ).first()

    def members(self, group_id: int):
        return self.db.scalars(
            select(models.GroupMember)
            .options(selectinload(models.GroupMember.climber))
            .where(models.GroupMember.group_id == group_id)
            .order_by(models.GroupMember.id)
        ).all()

    def get_member(self, group_id: int, member_id: int):
        return self.db.scalars(
            select(models.GroupMember)
            .options(selectinload(models.GroupMember.climber), selectinload(models.GroupMember.group))
            .where(models.GroupMember.group_id == group_id, models.GroupMember.id == member_id)
        ).first()

    def delete_member(self, member: models.GroupMember):
        self.db.delete(member)
        self.db.commit()

    def by_period(self, start_date: date, end_date: date):
        return self.db.scalars(
            select(models.Group)
            .options(selectinload(models.Group.mountain))
            .where(
                models.Group.start_date <= end_date,
                or_(models.Group.end_date.is_(None), models.Group.end_date >= start_date),
            )
            .order_by(models.Group.start_date)
        ).all()
