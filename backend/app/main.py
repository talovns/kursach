import logging
from datetime import date
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from . import models
from .database import Base, engine, session_scope, wait_for_database
from .routers import activity, climbers, groups, mountains, statistics


LOG_DIR = Path(__file__).resolve().parents[1] / "logs"
LOG_DIR.mkdir(parents=True, exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
    handlers=[
        logging.FileHandler(LOG_DIR / "app.log", encoding="utf-8"),
        logging.StreamHandler(),
    ],
)
logger = logging.getLogger(__name__)

app = FastAPI(title="Хроники восхождений", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(mountains.router)
app.include_router(climbers.router)
app.include_router(groups.router)
app.include_router(statistics.router)
app.include_router(activity.router)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    logger.warning("Validation error for %s: %s", request.url.path, exc.errors())
    return JSONResponse(status_code=422, content={"detail": exc.errors(), "message": "Ошибка валидации данных"})


@app.exception_handler(SQLAlchemyError)
async def database_exception_handler(request: Request, exc: SQLAlchemyError):
    logger.exception("Database error for %s", request.url.path)
    return JSONResponse(status_code=500, content={"detail": "Ошибка обращения к базе данных"})


@app.on_event("startup")
def startup():
    wait_for_database()
    Base.metadata.create_all(bind=engine)
    create_mountain_update_trigger()
    seed_demo_data()
    seed_activity_from_existing_data()


@app.get("/api/health", tags=["system"])
def health():
    return {"status": "ok"}


def create_mountain_update_trigger() -> None:
    sql = """
    CREATE OR REPLACE FUNCTION prevent_mountain_update_with_groups()
    RETURNS trigger AS $$
    BEGIN
        IF EXISTS (SELECT 1 FROM "groups" WHERE mountain_id = OLD.id) THEN
            RAISE EXCEPTION 'Данные о вершине нельзя изменить: по ней уже есть восхождения';
        END IF;
        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    DROP TRIGGER IF EXISTS trg_prevent_mountain_update_with_groups ON mountains;

    CREATE TRIGGER trg_prevent_mountain_update_with_groups
    BEFORE UPDATE ON mountains
    FOR EACH ROW
    WHEN (
        OLD.name IS DISTINCT FROM NEW.name OR
        OLD.height IS DISTINCT FROM NEW.height OR
        OLD.country IS DISTINCT FROM NEW.country OR
        OLD.region IS DISTINCT FROM NEW.region
    )
    EXECUTE FUNCTION prevent_mountain_update_with_groups();
    """
    with engine.begin() as connection:
        connection.execute(text(sql))


def seed_demo_data() -> None:
    with session_scope() as db:
        if db.query(models.Mountain).first():
            return

        elbrus = models.Mountain(name="Эльбрус", height=5642, country="Россия", region="Кавказ")
        kazbek = models.Mountain(name="Казбек", height=5033, country="Грузия", region="Кавказ")
        belukha = models.Mountain(name="Белуха", height=4509, country="Россия", region="Алтай")
        db.add_all([elbrus, kazbek, belukha])
        db.flush()

        climbers_seed = [
            models.Climber(full_name="Иванов Иван Иванович", address="Москва, ул. Ленина, д. 10", phone="+79991234567"),
            models.Climber(full_name="Петрова Анна Сергеевна", address="Санкт-Петербург, Невский пр., д. 8", phone="+79990001122"),
            models.Climber(full_name="Сидоров Павел Олегович", address="Новосибирск, Красный пр., д. 15", phone="+79993334455"),
            models.Climber(full_name="Кузнецова Мария Андреевна", address="Екатеринбург, ул. Мира, д. 4", phone=None),
        ]
        db.add_all(climbers_seed)
        db.flush()

        groups_seed = [
            models.Group(name="Высота-1", mountain_id=elbrus.id, start_date=date(2024, 6, 12), end_date=date(2024, 6, 15)),
            models.Group(name="Северный маршрут", mountain_id=kazbek.id, start_date=date(2024, 7, 3), end_date=date(2024, 7, 7)),
            models.Group(name="Альтаир", mountain_id=belukha.id, start_date=date(2024, 8, 21), end_date=None),
        ]
        db.add_all(groups_seed)
        db.flush()

        db.add_all(
            [
                models.GroupMember(group_id=groups_seed[0].id, climber_id=climbers_seed[0].id),
                models.GroupMember(group_id=groups_seed[0].id, climber_id=climbers_seed[1].id),
                models.GroupMember(group_id=groups_seed[1].id, climber_id=climbers_seed[1].id),
                models.GroupMember(group_id=groups_seed[1].id, climber_id=climbers_seed[2].id),
                models.GroupMember(group_id=groups_seed[2].id, climber_id=climbers_seed[0].id),
                models.GroupMember(group_id=groups_seed[2].id, climber_id=climbers_seed[3].id),
            ]
        )
        logger.info("Demo seed data created")


def seed_activity_from_existing_data() -> None:
    with session_scope() as db:
        if db.query(models.ActivityLog).first():
            return

        for mountain in db.query(models.Mountain).order_by(models.Mountain.id.desc()).limit(3).all():
            db.add(models.ActivityLog(title="В базе есть вершина", description=f"{mountain.name}, {mountain.height} м"))

        for group in db.query(models.Group).order_by(models.Group.id.desc()).limit(5).all():
            mountain = db.get(models.Mountain, group.mountain_id)
            db.add(
                models.ActivityLog(
                    title="В базе есть группа",
                    description=f"{group.name}: {mountain.name if mountain else 'вершина не указана'}",
                )
            )

        for climber in db.query(models.Climber).order_by(models.Climber.id.desc()).limit(5).all():
            db.add(models.ActivityLog(title="В базе есть альпинист", description=climber.full_name))
