"""Economy service: income calculations, exchange rates, feed costs."""

import uuid
from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.kitten import Kitten
from app.models.transaction import Transaction, TransactionType
from app.models.user import User


async def calculate_hourly_income(session: AsyncSession, user_id: int) -> Decimal:
	"""Sum the hourly income from all fed kittens owned by *user_id*.

	Returns a Decimal representing coins earned per hour.
	"""
	stmt = (
		select(func.coalesce(func.sum(Kitten.total_earned), 0))
		.where(Kitten.user_id == user_id, Kitten.is_fed.is_(True))
	)
	result = await session.execute(stmt)
	raw = result.scalar()
	return Decimal(str(raw))


async def get_income_per_hour_for_kitten(kitten: Kitten) -> Decimal:
	"""Return the coins-per-hour a single fed kitten generates."""
	multiplier = Decimal(str(kitten.breed.income_multiplier))
	return multiplier  # 1 unit * multiplier = income per hour


async def get_exchange_rate(session: AsyncSession) -> Decimal:
	"""Dynamic exchange rate: GameCoins -> Stars.

	Higher fund -> lower rate; lower fund -> higher rate.
	base_rate is 1.0 Stars per 100 GameCoins.
	"""
	target_fund = Decimal('1000000')  # 1M coins target
	current_fund = Decimal(str(await _get_game_fund(session)))
	if current_fund <= 0:
		current_fund = Decimal('1')
	base_rate = Decimal('0.01')  # 1 Star per 100 coins at target
	rate = base_rate * (current_fund / target_fund)
	# Clamp to a sane range
	return max(Decimal('0.001'), min(rate, Decimal('0.1')))


async def calculate_feed_cost(kitten: Kitten) -> Decimal:
	"""Cost in GameCoins to feed a kitten for 24 hours.

	Formula: feed_cost_per_hour * 24 * FEED_COST_RATIO
	"""
	hourly = Decimal(str(kitten.breed.feed_cost_per_hour))
	return hourly * 24 * settings.FEED_COST_RATIO


async def process_hourly_income(session: AsyncSession) -> None:
	"""Background job: credit hourly income to every user with fed kittens.

	For each user, iterate their fed kittens and add coins proportional to
	the breed's income_multiplier.
	"""
	now = datetime.now(timezone.utc)

	# Find all users who have at least one fed kitten
	stmt = (
		select(Kitten.user_id)
		.where(Kitten.is_fed.is_(True))
		.distinct()
	)
	result = await session.execute(stmt)
	user_ids = [row[0] for row in result.fetchall()]

	for uid in user_ids:
		kittens_stmt = (
			select(Kitten)
			.where(Kitten.user_id == uid, Kitten.is_fed.is_(True))
		)
		kittens_result = await session.execute(kittens_stmt)
		kittens = kittens_result.scalars().all()

		total_income = Decimal('0')
		for kitten in kittens:
			if kitten.fed_until and kitten.fed_until < now:
				kitten.is_fed = False
				continue
			income = Decimal(str(kitten.breed.income_multiplier))
			kitten.total_earned = Decimal(str(kitten.total_earned)) + income
			total_income += income

		if total_income > 0:
			user_stmt = select(User).where(User.id == uid)
			user_result = await session.execute(user_stmt)
			user = user_result.scalar_one_or_none()
			if user:
				user.game_coins = Decimal(str(user.game_coins)) + total_income
				user.total_earned = Decimal(str(user.total_earned)) + total_income

				tx = Transaction(
					user_id=uid,
					type=TransactionType.INCOME,
					amount_stars=Decimal('0'),
					amount_coins=total_income,
					idempotency_key=uuid.uuid4().hex,
					description='Hourly kitten income',
				)
				session.add(tx)

	await session.commit()


async def _get_game_fund(session: AsyncSession) -> Decimal:
	"""Retrieve the current game fund (sum of all game_coins across users)."""
	stmt = select(func.coalesce(func.sum(User.game_coins), 0))
	result = await session.execute(stmt)
	return Decimal(str(result.scalar()))
