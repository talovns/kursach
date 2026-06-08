from datetime import date

from sqlalchemy import case, distinct, func, select
from sqlalchemy.orm import Session

from .. import models


class StatisticsRepository:
    def __init__(self, db: Session):
        self.db = db

    def climber_ascents(self):
        rows = self.db.execute(
            select(
                models.Climber.id.label("climber_id"),
                models.Climber.full_name.label("climber_name"),
                models.Mountain.id.label("mountain_id"),
                models.Mountain.name.label("mountain_name"),
                func.count(models.Group.id).label("ascents_count"),
            )
            .join(models.GroupMember, models.GroupMember.climber_id == models.Climber.id)
            .join(models.Group, models.Group.id == models.GroupMember.group_id)
            .join(models.Mountain, models.Mountain.id == models.Group.mountain_id)
            .group_by(models.Climber.id, models.Climber.full_name, models.Mountain.id, models.Mountain.name)
            .order_by(models.Climber.full_name, models.Mountain.name)
        ).all()
        return [dict(row._mapping) for row in rows]

    def mountain_climbers(self):
        rows = self.db.execute(
            select(
                models.Mountain.id.label("mountain_id"),
                models.Mountain.name.label("mountain_name"),
                func.count(distinct(models.GroupMember.climber_id)).label("climbers_count"),
            )
            .outerjoin(models.Group, models.Group.mountain_id == models.Mountain.id)
            .outerjoin(models.GroupMember, models.GroupMember.group_id == models.Group.id)
            .group_by(models.Mountain.id, models.Mountain.name)
            .order_by(func.count(distinct(models.GroupMember.climber_id)).desc(), models.Mountain.name)
        ).all()
        return [dict(row._mapping) for row in rows]

    def completed_mountain_climbers(self):
        rows = self.db.execute(
            select(
                models.Mountain.id.label("mountain_id"),
                models.Mountain.name.label("mountain_name"),
                func.count(distinct(models.GroupMember.climber_id)).label("climbers_count"),
            )
            .outerjoin(
                models.Group,
                (models.Group.mountain_id == models.Mountain.id) & (models.Group.end_date < date.today()),
            )
            .outerjoin(models.GroupMember, models.GroupMember.group_id == models.Group.id)
            .group_by(models.Mountain.id, models.Mountain.name)
            .order_by(func.count(distinct(models.GroupMember.climber_id)).desc(), models.Mountain.name)
        ).all()
        return [dict(row._mapping) for row in rows]

    def climber_mountain_statuses(self):
        today = date.today()
        rows = self.db.execute(
            select(
                models.Climber.id.label("climber_id"),
                models.Climber.full_name.label("climber_name"),
                models.Mountain.id.label("mountain_id"),
                models.Mountain.name.label("mountain_name"),
                func.sum(case((models.Group.end_date < today, 1), else_=0)).label("completed_count"),
                func.sum(
                    case(
                        (
                            (models.Group.start_date <= today)
                            & ((models.Group.end_date.is_(None)) | (models.Group.end_date >= today)),
                            1,
                        ),
                        else_=0,
                    )
                ).label("active_count"),
                func.sum(case((models.Group.start_date > today, 1), else_=0)).label("planned_count"),
            )
            .join(models.GroupMember, models.GroupMember.climber_id == models.Climber.id)
            .join(models.Group, models.Group.id == models.GroupMember.group_id)
            .join(models.Mountain, models.Mountain.id == models.Group.mountain_id)
            .group_by(models.Climber.id, models.Climber.full_name, models.Mountain.id, models.Mountain.name)
            .order_by(models.Climber.full_name, models.Mountain.name)
        ).all()
        return [dict(row._mapping) for row in rows]

    def climber_period_statuses(self, start_date: date, end_date: date):
        today = date.today()
        rows = self.db.execute(
            select(
                models.Climber.id.label("climber_id"),
                models.Climber.full_name.label("climber_name"),
                models.Climber.phone.label("phone"),
                func.sum(case((models.Group.end_date < today, 1), else_=0)).label("completed_count"),
                func.sum(
                    case(
                        (
                            (models.Group.start_date <= today)
                            & ((models.Group.end_date.is_(None)) | (models.Group.end_date >= today)),
                            1,
                        ),
                        else_=0,
                    )
                ).label("active_count"),
                func.sum(case((models.Group.start_date > today, 1), else_=0)).label("planned_count"),
            )
            .join(models.GroupMember, models.GroupMember.climber_id == models.Climber.id)
            .join(models.Group, models.Group.id == models.GroupMember.group_id)
            .where(
                models.Group.start_date <= end_date,
                (models.Group.end_date.is_(None)) | (models.Group.end_date >= start_date),
            )
            .group_by(models.Climber.id, models.Climber.full_name, models.Climber.phone)
            .order_by(models.Climber.full_name)
        ).all()
        return [dict(row._mapping) for row in rows]
