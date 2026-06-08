from datetime import date
from types import SimpleNamespace
from unittest.mock import Mock

import pytest
from fastapi import HTTPException

from app.schemas import GroupMemberCreate
from app.services.groups import GroupService


def make_service():
    service = GroupService.__new__(GroupService)
    service.repo = Mock()
    service.climber_repo = Mock()
    service.activity_repo = Mock()
    return service


def test_add_member_rejects_overlapping_group():
    service = make_service()
    target_group = SimpleNamespace(id=2, name="Новая группа", start_date=date(2026, 6, 8), end_date=date(2026, 6, 14))
    existing_group = SimpleNamespace(id=1, name="Старая группа")

    service.repo.get.return_value = target_group
    service.climber_repo.get.return_value = SimpleNamespace(id=1, full_name="Иванов Иван")
    service.repo.find_overlapping_group_for_climber.return_value = existing_group

    with pytest.raises(HTTPException) as exc:
        service.add_member(2, GroupMemberCreate(climber_id=1))

    assert exc.value.status_code == 409
    assert "Старая группа" in exc.value.detail
    service.repo.add_member.assert_not_called()


def test_add_member_creates_membership_when_period_is_free():
    service = make_service()
    target_group = SimpleNamespace(id=2, name="Свободная группа", start_date=date(2026, 6, 8), end_date=date(2026, 6, 14))
    climber = SimpleNamespace(id=1, full_name="Иванов Иван")
    member = SimpleNamespace(id=10, group_id=2, climber_id=1)

    service.repo.get.return_value = target_group
    service.climber_repo.get.return_value = climber
    service.repo.find_overlapping_group_for_climber.return_value = None
    service.repo.add_member.return_value = member

    result = service.add_member(2, GroupMemberCreate(climber_id=1))

    assert result == member
    service.repo.add_member.assert_called_once_with(2, 1)
    service.activity_repo.create.assert_called_once()
