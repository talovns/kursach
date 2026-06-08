from datetime import date

import pytest
from pydantic import ValidationError

from app.schemas import GroupCreate, MountainCreate


def test_mountain_height_must_be_positive():
    with pytest.raises(ValidationError):
        MountainCreate(name="Тест", height=0, country="Россия")


def test_group_end_date_cannot_be_before_start_date():
    with pytest.raises(ValidationError):
        GroupCreate(
            name="Тестовая группа",
            mountain_id=1,
            start_date=date(2026, 6, 10),
            end_date=date(2026, 6, 9),
        )


def test_group_accepts_valid_dates():
    group = GroupCreate(
        name="Тестовая группа",
        mountain_id=1,
        start_date=date(2026, 6, 8),
        end_date=date(2026, 6, 14),
    )

    assert group.name == "Тестовая группа"
    assert group.end_date == date(2026, 6, 14)
