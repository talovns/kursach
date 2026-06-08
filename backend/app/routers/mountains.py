from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import schemas
from ..database import get_db
from ..services.mountains import MountainService

router = APIRouter(prefix="/api/mountains", tags=["mountains"])


@router.get("", response_model=List[schemas.MountainRead])
def list_mountains(db: Session = Depends(get_db)):
    return MountainService(db).list()


@router.post("", response_model=schemas.MountainRead, status_code=201)
def create_mountain(data: schemas.MountainCreate, db: Session = Depends(get_db)):
    return MountainService(db).create(data)


@router.put("/{mountain_id}", response_model=schemas.MountainRead)
def update_mountain(mountain_id: int, data: schemas.MountainUpdate, db: Session = Depends(get_db)):
    return MountainService(db).update(mountain_id, data)


@router.get("/{mountain_id}/groups", response_model=List[schemas.GroupRead])
def mountain_groups(mountain_id: int, db: Session = Depends(get_db)):
    return MountainService(db).groups_for_mountain(mountain_id)
