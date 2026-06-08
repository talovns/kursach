from datetime import date
from typing import List

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from .. import schemas
from ..database import get_db
from ..services.groups import GroupService

router = APIRouter(prefix="/api/groups", tags=["groups"])


@router.get("", response_model=List[schemas.GroupRead])
def list_groups(db: Session = Depends(get_db)):
    return GroupService(db).list()


@router.post("", response_model=schemas.GroupRead, status_code=201)
def create_group(data: schemas.GroupCreate, db: Session = Depends(get_db)):
    return GroupService(db).create(data)


@router.put("/{group_id}", response_model=schemas.GroupRead)
def update_group_dates(group_id: int, data: schemas.GroupUpdate, db: Session = Depends(get_db)):
    return GroupService(db).update_dates(group_id, data)


@router.post("/{group_id}/members", response_model=schemas.GroupMemberRead, status_code=201)
def add_group_member(group_id: int, data: schemas.GroupMemberCreate, db: Session = Depends(get_db)):
    return GroupService(db).add_member(group_id, data)


@router.get("/{group_id}/members", response_model=List[schemas.GroupMemberRead])
def group_members(group_id: int, db: Session = Depends(get_db)):
    return GroupService(db).members(group_id)


@router.delete("/{group_id}/members/{member_id}", status_code=204)
def delete_group_member(group_id: int, member_id: int, db: Session = Depends(get_db)):
    return GroupService(db).delete_member(group_id, member_id)


@router.get("/by-period", response_model=List[schemas.GroupRead])
def groups_by_period(
    start_date: date = Query(...),
    end_date: date = Query(...),
    db: Session = Depends(get_db),
):
    return GroupService(db).by_period(start_date, end_date)
