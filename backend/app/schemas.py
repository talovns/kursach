from datetime import date
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator


class MountainBase(BaseModel):
    name: str = Field(..., min_length=1)
    height: int = Field(..., gt=0)
    country: str = Field(..., min_length=1)
    region: Optional[str] = None


class MountainCreate(MountainBase):
    pass


class MountainUpdate(MountainBase):
    pass


class MountainRead(MountainBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


class ClimberBase(BaseModel):
    full_name: str = Field(..., min_length=1)
    address: str = Field(..., min_length=1)
    phone: Optional[str] = None


class ClimberCreate(ClimberBase):
    pass


class ClimberRead(ClimberBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


class GroupBase(BaseModel):
    name: str = Field(..., min_length=1)
    mountain_id: int
    start_date: date
    end_date: Optional[date] = None

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date and self.end_date < self.start_date:
            raise ValueError("Дата завершения не может быть раньше даты начала")
        return self


class GroupCreate(GroupBase):
    pass


class GroupUpdate(BaseModel):
    start_date: date
    end_date: Optional[date] = None

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date and self.end_date < self.start_date:
            raise ValueError("Дата завершения не может быть раньше даты начала")
        return self


class GroupRead(GroupBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    mountain: Optional[MountainRead] = None


class GroupMemberCreate(BaseModel):
    climber_id: int


class GroupMemberRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    group_id: int
    climber_id: int
    climber: Optional[ClimberRead] = None


class ClimberAscentsStat(BaseModel):
    climber_id: int
    climber_name: str
    mountain_id: int
    mountain_name: str
    ascents_count: int


class MountainClimbersStat(BaseModel):
    mountain_id: int
    mountain_name: str
    climbers_count: int


class ClimberMountainStatusStat(BaseModel):
    climber_id: int
    climber_name: str
    mountain_id: int
    mountain_name: str
    completed_count: int
    active_count: int
    planned_count: int


class ClimberPeriodStatusStat(BaseModel):
    climber_id: int
    climber_name: str
    phone: Optional[str] = None
    completed_count: int
    active_count: int
    planned_count: int


class ActivityLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    created_at: datetime
