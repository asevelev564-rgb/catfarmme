"""Database seeding service for Kitten Empire."""

import asyncio
import logging

from sqlalchemy import select, text

from app.database import async_session_factory, engine
from app.models.base import Base
from app.models.kitten import BreedCatalog

logger = logging.getLogger(__name__)

MAX_RETRIES = 30
RETRY_DELAY = 2


async def check_database_connection() -> bool:
    """Check if the database is accessible."""
    from app.database import engine
    
    try:
        async with engine.connect() as conn:
            await conn.execute(text('SELECT 1'))
        logger.info('Database connection check passed')
        return True
    except Exception as e:
        logger.error(f'Database connection check failed: {e}')
        return False


async def wait_for_database() -> bool:
    """Wait for PostgreSQL to be ready."""
    for attempt in range(MAX_RETRIES):
        try:
            if await check_database_connection():
                logger.info(f'Database ready after {attempt + 1} attempt(s)')
                return True
        except Exception as e:
            logger.warning(f'Database not ready (attempt {attempt + 1}/{MAX_RETRIES}): {e}')
        
        await asyncio.sleep(RETRY_DELAY)
    
    logger.error('Database failed to become ready after max retries')
    return False


async def create_tables() -> None:
    """Create all database tables."""
    logger.info('Creating database tables...')
    
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info('Database tables created successfully')
    except Exception as e:
        logger.error(f'Failed to create tables: {e}')
        raise


async def seed_breed_catalog() -> None:
    """Seed the breed_catalog table with 15 cat breeds."""
    logger.info('Checking existing breeds in catalog...')
    
    async with async_session_factory() as session:
        result = await session.execute(select(BreedCatalog))
        existing_breeds = result.scalars().all()

        if len(existing_breeds) >= 15:
            logger.info(f'Breed catalog already seeded with {len(existing_breeds)} breeds, skipping')
            return

        logger.info(f'Found {len(existing_breeds)} existing breeds, seeding...')

        breeds = [
            {
                'level': 1,
                'name': 'Дворовый Васька',
                'price_stars': 5,
                'income_multiplier': 10,
                'feed_cost_per_hour': 4,
                'special_ability': None,
                'description': 'Бесплатный при старте',
            },
            {
                'level': 2,
                'name': 'Рыжий Хулиган',
                'price_stars': 25,
                'income_multiplier': 15,
                'feed_cost_per_hour': 6,
                'special_ability': None,
                'description': 'Нужен для разблокировки заданий',
            },
            {
                'level': 3,
                'name': 'Британский Шортхейр',
                'price_stars': 75,
                'income_multiplier': 22,
                'feed_cost_per_hour': 9,
                'special_ability': None,
                'description': None,
            },
            {
                'level': 4,
                'name': 'Сиамский Мастер',
                'price_stars': 150,
                'income_multiplier': 30,
                'feed_cost_per_hour': 12,
                'special_ability': None,
                'description': 'Скидка на корм 5%',
            },
            {
                'level': 5,
                'name': 'Русская Голубая',
                'price_stars': 300,
                'income_multiplier': 45,
                'feed_cost_per_hour': 18,
                'special_ability': None,
                'description': None,
            },
            {
                'level': 6,
                'name': 'Мейн-кун Гигант',
                'price_stars': 600,
                'income_multiplier': 70,
                'feed_cost_per_hour': 28,
                'special_ability': None,
                'description': 'Повышенный шанс на Золотую Какаху',
            },
            {
                'level': 7,
                'name': 'Сфинкс-Философ',
                'price_stars': 1200,
                'income_multiplier': 100,
                'feed_cost_per_hour': 40,
                'special_ability': None,
                'description': None,
            },
            {
                'level': 8,
                'name': 'Бенгальский Охотник',
                'price_stars': 2500,
                'income_multiplier': 150,
                'feed_cost_per_hour': 60,
                'special_ability': None,
                'description': 'Генерирует бонус за рефералов',
            },
            {
                'level': 9,
                'name': 'Шотландский Вислоухий',
                'price_stars': 5000,
                'income_multiplier': 250,
                'feed_cost_per_hour': 100,
                'special_ability': None,
                'description': None,
            },
            {
                'level': 10,
                'name': 'Персидский Шейх',
                'price_stars': 10000,
                'income_multiplier': 450,
                'feed_cost_per_hour': 180,
                'special_ability': None,
                'description': 'Требует премиум-корм',
            },
            {
                'level': 11,
                'name': 'Абиссинский Бегун',
                'price_stars': 25000,
                'income_multiplier': 800,
                'feed_cost_per_hour': 320,
                'special_ability': None,
                'description': None,
            },
            {
                'level': 12,
                'name': 'Саванна-Элита',
                'price_stars': 50000,
                'income_multiplier': 1500,
                'feed_cost_per_hour': 600,
                'special_ability': None,
                'description': None,
            },
            {
                'level': 13,
                'name': 'Кот-Киборг',
                'price_stars': 100000,
                'income_multiplier': 2800,
                'feed_cost_per_hour': 1120,
                'special_ability': None,
                'description': 'Защита от кражи ресурсов',
            },
            {
                'level': 14,
                'name': 'Галактический Леопард',
                'price_stars': 250000,
                'income_multiplier': 6000,
                'feed_cost_per_hour': 2400,
                'special_ability': None,
                'description': None,
            },
            {
                'level': 15,
                'name': 'Владыка Вселенной',
                'price_stars': 500000,
                'income_multiplier': 15000,
                'feed_cost_per_hour': 6000,
                'special_ability': None,
                'description': 'Доля от общего фонда игры (0.1%)',
            },
        ]

        for i, breed_data in enumerate(breeds):
            breed = BreedCatalog(**breed_data)
            session.add(breed)
            logger.debug(f'Added breed: {breed_data["name"]} (level {breed_data["level"]})')

        await session.commit()
        logger.info(f'Breed catalog seeded with {len(breeds)} breeds')


async def seed_database() -> dict:
    """Main seeding function - creates tables and seeds data.
    
    Returns a dict with status information.
    """
    result = {
        'success': False,
        'database_ready': False,
        'tables_created': False,
        'data_seeded': False,
        'error': None,
    }
    
    logger.info('Starting database seeding...')
    
    try:
        logger.info('Step 1: Checking database connection...')
        if not await wait_for_database():
            result['error'] = 'Database not available after max retries'
            logger.error(result['error'])
            return result
        
        result['database_ready'] = True
        logger.info('Database is ready')
        
        logger.info('Step 2: Creating tables...')
        await create_tables()
        result['tables_created'] = True
        
        logger.info('Step 3: Seeding data...')
        await seed_breed_catalog()
        result['data_seeded'] = True
        
        result['success'] = True
        logger.info('Database seeding completed successfully')
        
    except Exception as e:
        error_msg = f'Seeding failed: {str(e)}'
        logger.error(error_msg)
        result['error'] = error_msg
    
    return result