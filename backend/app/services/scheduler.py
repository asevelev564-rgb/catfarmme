"""APScheduler setup for periodic background jobs."""

import logging

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session_factory
from app.services.economy import process_hourly_income
from app.services.kennel import check_and_expire_fed_kittens

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def _run_hourly_income() -> None:
	"""Wrapper that provides a session for hourly income processing."""
	async with async_session_factory() as session:
		try:
			await process_hourly_income(session)
			logger.info('Hourly income processed successfully')
		except Exception:
			logger.exception('Failed to process hourly income')


async def _run_expire_kittens() -> None:
	"""Wrapper that provides a session for kitten expiry check."""
	async with async_session_factory() as session:
		try:
			await check_and_expire_fed_kittens(session)
			logger.info('Kitten expiry check completed')
		except Exception:
			logger.exception('Failed to check kitten expiry')


async def _run_daily_recalc() -> None:
	"""Daily job placeholder — exchange rates are computed on demand."""
	logger.info('Daily recalculation completed (rates are dynamic)')


def setup_scheduler() -> None:
	"""Register all periodic jobs."""
	scheduler.add_job(
		_run_hourly_income,
		trigger=IntervalTrigger(hours=1),
		id='hourly_income',
		name='Process hourly kitten income',
		replace_existing=True,
	)
	scheduler.add_job(
		_run_expire_kittens,
		trigger=IntervalTrigger(hours=1),
		id='expire_kittens',
		name='Expire fed kittens',
		replace_existing=True,
	)
	scheduler.add_job(
		_run_daily_recalc,
		trigger=IntervalTrigger(hours=24),
		id='daily_recalc',
		name='Daily exchange rate recalculation',
		replace_existing=True,
	)
