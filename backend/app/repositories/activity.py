from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import models


class ActivityRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_recent(self, limit: int = 10):
        return self.db.scalars(
            select(models.ActivityLog)
            .order_by(models.ActivityLog.created_at.desc(), models.ActivityLog.id.desc())
            .limit(limit)
        ).all()

    def create(self, title: str, description: str):
        activity = models.ActivityLog(title=title, description=description)
        self.db.add(activity)
        self.db.commit()
        self.db.refresh(activity)
        return activity
