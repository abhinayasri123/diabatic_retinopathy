import os
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent.parent / ".env"
if env_path.exists():
    load_dotenv(dotenv_path=env_path)
else:
    load_dotenv()
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base
from sqlalchemy.pool import NullPool

# Serverless environment check (Vercel has a read-only root filesystem; only /tmp is writable)
IS_VERCEL = os.getenv("VERCEL") == "1" or os.getenv("VERCEL_ENV") is not None

# Database URL from environment or default SQLite
default_db = "sqlite+aiosqlite:////tmp/dr_screening.db" if IS_VERCEL else "sqlite+aiosqlite:///./dr_screening.db"
DATABASE_URL = os.getenv("DATABASE_URL", default_db)

# If running on Vercel with relative SQLite path, reroute to /tmp
if IS_VERCEL and ("sqlite" in DATABASE_URL) and ("///./" in DATABASE_URL):
    DATABASE_URL = DATABASE_URL.replace("///./", "////tmp/")

# In production (e.g., Neon, Supabase, Render, Railway), PostgreSQL URLs start with postgres:// or postgresql://
# SQLAlchemy async requires postgresql+asyncpg:// and asyncpg rejects sslmode/channel_binding query params
pg_use_ssl = False
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+asyncpg://", 1)
elif DATABASE_URL.startswith("postgresql://") and not DATABASE_URL.startswith("postgresql+asyncpg://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)

if "postgresql+asyncpg://" in DATABASE_URL and "?" in DATABASE_URL:
    from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
    parts = urlsplit(DATABASE_URL)
    q = []
    for k, v in parse_qsl(parts.query, keep_blank_values=True):
        if k.lower() == "sslmode":
            if v.lower() in ("require", "verify-ca", "verify-full"):
                pg_use_ssl = True
            continue
        if k.lower() == "channel_binding":
            continue
        q.append((k, v))
    DATABASE_URL = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(q), parts.fragment))

# Create AsyncEngine with NullPool for SQLite (and serverless Postgres) to prevent connection leaks
engine_kwargs = {"echo": False}
if "sqlite" in DATABASE_URL:
    engine_kwargs["poolclass"] = NullPool
    engine_kwargs["connect_args"] = {"check_same_thread": False}
else:
    if IS_VERCEL:
        engine_kwargs["poolclass"] = NullPool
    else:
        engine_kwargs.update({
            "pool_size": 10,
            "max_overflow": 20,
            "pool_recycle": 1800,
            "pool_pre_ping": True
        })
    if pg_use_ssl:
        engine_kwargs["connect_args"] = {"ssl": True}

engine = create_async_engine(DATABASE_URL, **engine_kwargs)

# Create session factory
async_sessionmaker_factory = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)

# Declarative base for models
Base = declarative_base()

async def get_db():
    """
    Dependency to get the database session.
    Yields an AsyncSession.
    """
    async with async_sessionmaker_factory() as session:
        yield session

async def create_tables():
    """
    Create all tables in the database asynchronously or synchronously for SQLite.
    """
    if "sqlite" in DATABASE_URL:
        # Avoid aiosqlite thread deadlock during DDL schema creation on Windows SQLite
        sync_url = DATABASE_URL.replace("sqlite+aiosqlite://", "sqlite://")
        from sqlalchemy import create_engine
        sync_engine = create_engine(sync_url)
        Base.metadata.create_all(bind=sync_engine)
        sync_engine.dispose()
    else:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
