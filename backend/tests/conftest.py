import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app


@pytest.fixture()
def client():
    # In-memory SQLite shared across connections for the duration of a test.
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    @event.listens_for(engine, "connect")
    def _fk_on(dbapi_connection, connection_record):  # noqa: ANN001
        cur = dbapi_connection.cursor()
        cur.execute("PRAGMA foreign_keys=ON")
        cur.close()

    Base.metadata.create_all(bind=engine)
    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


def make_recipe_payload(**overrides):
    payload = {
        "title": "Salmon Sauce",
        "category": "dinner",
        "cook_time_minutes": 25,
        "servings": 2,
        "difficulty": "medium",
        "ingredients": [
            {"name": "Salmon fillet", "amount": "300 g"},
            {"name": "Cream", "amount": "100 ml"},
        ],
        "steps": [
            {"instruction": "Season salmon with salt and pepper."},
            {"instruction": "Pan-sear salmon skin-side down for 4 minutes."},
        ],
    }
    payload.update(overrides)
    return payload
