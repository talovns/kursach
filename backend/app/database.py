import logging
import os
import time
from contextlib import contextmanager

from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError, SQLAlchemyError
from sqlalchemy.orm import declarative_base, sessionmaker


DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg2://alpine:alpine_password@database:5432/alpine_club",
)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

logger = logging.getLogger(__name__)


def wait_for_database(retries: int = 30, delay: int = 2) -> None:
    for attempt in range(1, retries + 1):
        try:
            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))
            return
        except OperationalError as exc:
            logger.warning("Database is not ready, attempt %s/%s", attempt, retries)
            if attempt == retries:
                logger.exception("Database connection failed")
                raise exc
            time.sleep(delay)


def get_db():
    db = SessionLocal()
    try:
        yield db
    except SQLAlchemyError:
        logger.exception("Database request failed")
        raise
    finally:
        db.close()


@contextmanager
def session_scope():
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
