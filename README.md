# Хроники восхождений

Веб-приложение для учета хроники восхождений в альпинистском клубе. Система позволяет вести справочник вершин, альпинистов, групп восхождений, составы групп, статусы восхождений и статистические отчеты.

## Стек технологий

- Backend: FastAPI, Python, SQLAlchemy, Pydantic
- Frontend: React, Vite
- Database: PostgreSQL
- Обмен frontend/backend: REST API + JSON
- Запуск: Docker Compose

## Структура проекта

- `backend/app/main.py` - входная точка FastAPI, создание таблиц, seed-данные, логирование.
- `backend/app/models.py` - SQLAlchemy-модели.
- `backend/app/schemas.py` - Pydantic DTO-схемы.
- `backend/app/routers` - REST API маршруты.
- `backend/app/services` - бизнес-логика.
- `backend/app/repositories` - работа с базой данных.
- `backend/requirements.txt` - Python-зависимости backend.
- `frontend/src/components` - общие React-компоненты.
- `frontend/src/pages` - страницы приложения.
- `frontend/src/api` - клиент REST API.
- `frontend/src/styles` - CSS-стили интерфейса.
- `frontend/package.json` - зависимости и npm-скрипты frontend.
- `frontend/package-lock.json` - зафиксированные версии npm-зависимостей для воспроизводимой сборки.
- `docker-compose.yml` - запуск frontend, backend и PostgreSQL.

## Зависимости


- `backend/requirements.txt` используется в `backend/Dockerfile`, чтобы установить Python-пакеты внутри backend-контейнера.
- `frontend/package.json` и `frontend/package-lock.json` используются в `frontend/Dockerfile`, чтобы установить React/Vite-зависимости внутри frontend-контейнера.


## Запуск

```bash
docker compose up --build
```

После запуска доступны:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Swagger/OpenAPI: http://localhost:8000/docs
- PostgreSQL: `localhost:5432`

Пароль PostgreSQL задается переменной окружения `POSTGRES_PASSWORD`. Если она не указана, используется демонстрационное значение `alpine_password`.

## Основные возможности

- учет вершин;
- учет альпинистов;
- создание групп восхождений;
- добавление и удаление участников из состава группы;
- проверка, что альпинист не может состоять в двух группах с пересекающимися датами;
- изменение дат восхождения группы;
- автоматический расчет статусов:
  - `Запланировано` - дата начала еще не наступила;
  - `В процессе` - дата начала наступила, а дата завершения еще не прошла или не указана;
  - `Завершено` - дата завершения уже прошла;
- просмотр восхождений по выбранной вершине;
- просмотр покоренных вершин по выбранному альпинисту;
- статистика по периоду;
- уведомления в правом верхнем углу с автозакрытием через 10 секунд.

## API

### System

- `GET /api/health` - проверка работоспособности backend.
- `GET /docs` - Swagger/OpenAPI.

### Mountains

- `GET /api/mountains` - список вершин.
- `POST /api/mountains` - добавить вершину.
- `PUT /api/mountains/{mountain_id}` - изменить вершину, если по ней еще нет восхождений.
- `GET /api/mountains/{mountain_id}/groups` - получить группы выбранной вершины в хронологическом порядке.

### Climbers

- `GET /api/climbers` - список альпинистов.
- `POST /api/climbers` - добавить альпиниста.
- `GET /api/climbers/by-period?start_date=2024-01-01&end_date=2024-12-31` - альпинисты, участвовавшие во восхождениях за период.

### Groups

- `GET /api/groups` - список групп.
- `POST /api/groups` - добавить группу.
- `PUT /api/groups/{group_id}` - изменить даты группы.
- `GET /api/groups/{group_id}/members` - получить состав группы.
- `POST /api/groups/{group_id}/members` - добавить альпиниста в группу.
- `DELETE /api/groups/{group_id}/members/{member_id}` - удалить участника из группы.
- `GET /api/groups/by-period?start_date=2024-01-01&end_date=2024-12-31` - группы/восхождения за период.

### Statistics

- `GET /api/statistics/climber-ascents` - количество восхождений каждого альпиниста на каждую гору.
- `GET /api/statistics/climber-mountain-statuses` - статистика альпиниста по вершинам в формате завершено/в процессе/запланировано.
- `GET /api/statistics/climber-period-statuses?start_date=2024-01-01&end_date=2024-12-31` - статистика альпинистов за период в формате завершено/в процессе/запланировано.
- `GET /api/statistics/mountain-climbers` - количество альпинистов на каждой горе без фильтра по статусу.
- `GET /api/statistics/completed-mountain-climbers` - количество альпинистов на каждой горе только по завершенным восхождениям.

### Activity

- `GET /api/activity` - последние действия в системе.

## База данных

Используются таблицы:

- `mountains`
- `climbers`
- `groups`
- `group_members`
- `activity_logs`

При первом запуске backend создает таблицы автоматически. Если база пустая, добавляются демонстрационные данные для проверки интерфейса.

Ограничения:

- вершину нельзя изменить, если по ней уже есть восхождения;
- ограничение изменения вершины реализовано на backend-уровне и PostgreSQL-триггером;
- один альпинист не может быть добавлен в разные группы с пересекающимися датами.

## Логи

Логи backend сохраняются в файл:

```text
backend/logs/app.log
```

## Остановка

Остановить контейнеры:

```bash
docker compose down
```

Остановить контейнеры и удалить данные PostgreSQL:

```bash
docker compose down -v
```

## Повторный запуск после изменений

После изменения кода или зависимостей:

```bash
docker compose up --build
```
