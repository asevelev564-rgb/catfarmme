"""FastAPI application entry point for Kitten Empire: Crypto-Farm."""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.config import settings
from app.database import engine
from app.middleware.rate_limiter import RateLimiterMiddleware
from app.routers import ads, auth, economy, kennel
from app.services.scheduler import scheduler, setup_scheduler
from app.services.seed import seed_database

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle — manages the APScheduler."""
    seeding_result = await seed_database()
    
    if not seeding_result['success']:
        logger.error(f'Seeding failed: {seeding_result["error"]}')
    else:
        logger.info('Seeding completed successfully')
    
    setup_scheduler()
    scheduler.start()
    logger.info('Scheduler started')
    yield
    scheduler.shutdown(wait=False)
    logger.info('Scheduler stopped')


app = FastAPI(
    title='Kitten Empire: Crypto-Farm',
    description='Telegram Mini App backend for Kitten Empire',
    version='1.0.0',
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# Middleware
# ---------------------------------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.add_middleware(RateLimiterMiddleware)

# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------

app.include_router(auth.router)
app.include_router(kennel.router)
app.include_router(economy.router)
app.include_router(ads.router)


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------

@app.get('/', tags=['health'])
async def root():
    """Health check endpoint."""
    return {'status': 'ok', 'service': 'Kitten Empire: Crypto-Farm'}


@app.get('/health/db', tags=['health'])
async def health_db():
    """Database connectivity health check."""
    try:
        async with engine.connect() as conn:
            await conn.execute(text('SELECT 1'))
        
        return {
            'status': 'ok',
            'database': 'connected',
        }
    except Exception as e:
        logger.error(f'Database health check failed: {e}')
        return {
            'status': 'error',
            'database': 'disconnected',
            'detail': str(e),
        }