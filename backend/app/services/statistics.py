from sqlalchemy.orm import Session

from ..repositories.statistics import StatisticsRepository


class StatisticsService:
    def __init__(self, db: Session):
        self.repo = StatisticsRepository(db)

    def climber_ascents(self):
        return self.repo.climber_ascents()

    def mountain_climbers(self):
        return self.repo.mountain_climbers()

    def completed_mountain_climbers(self):
        return self.repo.completed_mountain_climbers()

    def climber_mountain_statuses(self):
        return self.repo.climber_mountain_statuses()

    def climber_period_statuses(self, start_date, end_date):
        return self.repo.climber_period_statuses(start_date, end_date)
