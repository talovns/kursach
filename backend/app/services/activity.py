from sqlalchemy.orm import Session

from ..repositories.activity import ActivityRepository


class ActivityService:
    def __init__(self, db: Session):
        self.repo = ActivityRepository(db)

    def list_recent(self):
        return self.repo.list_recent()
