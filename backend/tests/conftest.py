import pytest
import pytest_asyncio
import uuid
from typing import AsyncGenerator
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.pool import StaticPool

from app.main import app
from app.core.database import get_db
from app.models.base import Base
from app.models.user import User
from app.api.auth import create_access_token

# In-memory SQLite engine for tests
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

test_engine = create_async_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = async_sessionmaker(
    bind=test_engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)

@pytest_asyncio.fixture(scope="function", autouse=True)
async def setup_test_db():
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
    async with TestingSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()

app.dependency_overrides[get_db] = override_get_db

@pytest_asyncio.fixture
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    async with TestingSessionLocal() as session:
        yield session

@pytest_asyncio.fixture
async def client() -> AsyncGenerator[AsyncClient, None]:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac

@pytest_asyncio.fixture
async def test_user(db_session: AsyncSession) -> User:
    user_id = str(uuid.uuid4())
    user = User(
        id=user_id,
        email="testuser@example.com",
        hashed_password="hashed_Password123!",
        is_active=True,
    )
    db_session.add(user)
    await db_session.commit()
    await db_session.refresh(user)
    return user

@pytest_asyncio.fixture
async def auth_client(test_user: User) -> AsyncGenerator[AsyncClient, None]:
    token = create_access_token(test_user.id)
    transport = ASGITransport(app=app)
    async with AsyncClient(
        transport=transport,
        base_url="http://test",
        headers={"Authorization": f"Bearer {token}"}
    ) as ac:
        yield ac

# Auto-patch LLM calls for offline test execution
@pytest.fixture(autouse=True)
def mock_llm_router(monkeypatch):
    async def fake_call_llm(*args, **kwargs):
        return '{"title": "Test Course", "chapters": [{"title": "Chapter 1", "lessons": [{"title": "Lesson 1", "content": "Sample content"}]}]}'

    def fake_call_llm_sync(*args, **kwargs):
        return '{"title": "Test Course", "chapters": [{"title": "Chapter 1", "lessons": [{"title": "Lesson 1", "content": "Sample content"}]}]}'

    monkeypatch.setattr("app.services.llm_router.call_llm", fake_call_llm, raising=False)
    monkeypatch.setattr("app.services.llm_router.call_llm_sync", fake_call_llm_sync, raising=False)
