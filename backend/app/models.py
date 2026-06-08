from sqlalchemy import Column, Date, DateTime, ForeignKey, Integer, String, UniqueConstraint, func
from sqlalchemy.orm import relationship
from sqlalchemy.sql import quoted_name

from .database import Base


class Mountain(Base):
    __tablename__ = "mountains"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True, index=True)
    height = Column(Integer, nullable=False)
    country = Column(String, nullable=False)
    region = Column(String, nullable=True)

    groups = relationship("Group", back_populates="mountain")


class Climber(Base):
    __tablename__ = "climbers"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False, index=True)
    address = Column(String, nullable=False)
    phone = Column(String, nullable=True)

    memberships = relationship("GroupMember", back_populates="climber")


class Group(Base):
    __tablename__ = quoted_name("groups", True)

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    mountain_id = Column(Integer, ForeignKey("mountains.id"), nullable=False, index=True)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=True)

    mountain = relationship("Mountain", back_populates="groups")
    members = relationship("GroupMember", back_populates="group", cascade="all, delete-orphan")


class GroupMember(Base):
    __tablename__ = "group_members"
    __table_args__ = (UniqueConstraint("group_id", "climber_id", name="uq_group_climber"),)

    id = Column(Integer, primary_key=True, index=True)
    group_id = Column(Integer, ForeignKey("groups.id"), nullable=False, index=True)
    climber_id = Column(Integer, ForeignKey("climbers.id"), nullable=False, index=True)

    group = relationship("Group", back_populates="members")
    climber = relationship("Climber", back_populates="memberships")


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
