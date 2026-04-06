"""Kennel & Shop router — kitten management endpoints."""

import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from jose import JWTError, jwt
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_session
from app.models.kitten import BreedCatalog, Kitten
from app.models.transaction import Transaction, TransactionType
from app.models.user import User
from app.schemas.schemas import (
	BreedOut,
	BuyKittenRequest,
	FeedKittenRequest,
	KennelResponse,
	KittenOut,
	ShopResponse,
)
from app.services.economy import calculate_feed_cost

router = APIRouter(prefix='/api', tags=['kennel'])


# ---------------------------------------------------------------------------
# GET /api/kittens
# ---------------------------------------------------------------------------

@router.get('/kittens', response_model=KennelResponse)
async def get_kittens(
	authorization: str = '',
	session: AsyncSession = Depends(get_session),
) -> KennelResponse:
	"""Return the authenticated user's kittens with breed info (alias for /kennel)."""
	token = _extract_bearer(authorization)
	user = await _get_current_user(token, session)

	stmt = (
		select(Kitten)
		.where(Kitten.user_id == user.id)
		.order_by(Kitten.created_at)
	)
	result = await session.execute(stmt)
	kittens = result.scalars().all()

	kitten_outs = [KittenOut.model_validate(k) for k in kittens]
	return KennelResponse(kittens=kitten_outs)


# ---------------------------------------------------------------------------
# GET /api/kennel
# ---------------------------------------------------------------------------

@router.get('/kennel', response_model=KennelResponse)
async def get_kennel(
	authorization: str = '',
	session: AsyncSession = Depends(get_session),
) -> KennelResponse:
	"""Return the authenticated user's kittens with breed info."""
	token = _extract_bearer(authorization)
	user = await _get_current_user(token, session)

	stmt = (
		select(Kitten)
		.where(Kitten.user_id == user.id)
		.order_by(Kitten.created_at)
	)
	result = await session.execute(stmt)
	kittens = result.scalars().all()

	kitten_outs = [KittenOut.model_validate(k) for k in kittens]
	return KennelResponse(kittens=kitten_outs)


# ---------------------------------------------------------------------------
# GET /api/shop
# ---------------------------------------------------------------------------

@router.get('/shop', response_model=ShopResponse)
async def get_shop(
	session: AsyncSession = Depends(get_session),
) -> ShopResponse:
	"""Return the full breed catalog."""
	stmt = select(BreedCatalog).order_by(BreedCatalog.level)
	result = await session.execute(stmt)
	breeds = result.scalars().all()
	return ShopResponse(breeds=[BreedOut.model_validate(b) for b in breeds])


# ---------------------------------------------------------------------------
# POST /api/shop/buy
# ---------------------------------------------------------------------------

@router.post('/shop/buy', response_model=KittenOut)
async def buy_kitten(
	body: BuyKittenRequest,
	authorization: str = '',
	session: AsyncSession = Depends(get_session),
) -> KittenOut:
	"""Purchase a kitten from the breed catalog using Stars."""
	token = _extract_bearer(authorization)
	user = await _get_current_user(token, session)

	# Idempotency check
	existing_tx = await _find_transaction(session, body.idempotency_key)
	if existing_tx:
		# Return the previously created kitten
		kitten = await _get_kitten_by_ref(session, str(existing_tx.id))
		if kitten:
			return KittenOut.model_validate(kitten)

	# Fetch breed
	stmt = select(BreedCatalog).where(BreedCatalog.id == body.breed_id)
	result = await session.execute(stmt)
	breed = result.scalar_one_or_none()
	if not breed:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Breed not found')

	# Check if user already owns this breed
	existing_kitten_stmt = select(Kitten).where(
		Kitten.user_id == user.id,
		Kitten.breed_id == body.breed_id
	)
	result = await session.execute(existing_kitten_stmt)
	existing_kitten = result.scalar_one_or_none()
	if existing_kitten:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail='You already own this breed'
		)

	price = Decimal(str(breed.price_stars))
	if Decimal(str(user.stars_balance)) < price:
		raise HTTPException(
			status_code=status.HTTP_402_PAYMENT_REQUIRED,
			detail='Insufficient Stars balance',
		)

	# Deduct stars
	user.stars_balance = Decimal(str(user.stars_balance)) - price
	user.total_spent = Decimal(str(user.total_spent)) + price

	# Create kitten
	kitten = Kitten(
		user_id=user.id,
		breed_id=breed.id,
		nickname=body.nickname,
	)
	session.add(kitten)
	await session.flush()

	# Record transaction
	tx = Transaction(
		user_id=user.id,
		type=TransactionType.PURCHASE,
		amount_stars=-price,
		amount_coins=Decimal('0'),
		idempotency_key=body.idempotency_key,
		reference_id=str(kitten.id),
		description=f'Purchased {breed.name}',
	)
	session.add(tx)
	await session.commit()
	await session.refresh(kitten)

	return KittenOut.model_validate(kitten)


# ---------------------------------------------------------------------------
# POST /api/kennel/{kitten_id}/feed
# ---------------------------------------------------------------------------

@router.post('/kennel/{kitten_id}/feed', response_model=KittenOut)
async def feed_kitten(
	kitten_id: int,
	body: FeedKittenRequest,
	authorization: str = '',
	session: AsyncSession = Depends(get_session),
) -> KittenOut:
	"""Feed a kitten for 24 hours (costs 40% of hourly income * 24)."""
	token = _extract_bearer(authorization)
	user = await _get_current_user(token, session)

	# Idempotency check
	existing_tx = await _find_transaction(session, body.idempotency_key)
	if existing_tx:
		stmt = select(Kitten).where(Kitten.id == kitten_id)
		result = await session.execute(stmt)
		kitten = result.scalar_one_or_none()
		if kitten:
			return KittenOut.model_validate(kitten)

	# Fetch kitten
	stmt = select(Kitten).where(Kitten.id == kitten_id, Kitten.user_id == user.id)
	result = await session.execute(stmt)
	kitten = result.scalar_one_or_none()
	if not kitten:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Kitten not found')

	cost = await calculate_feed_cost(kitten)
	if Decimal(str(user.game_coins)) < cost:
		raise HTTPException(
			status_code=status.HTTP_402_PAYMENT_REQUIRED,
			detail='Insufficient GameCoins',
		)

	# Deduct coins
	user.game_coins = Decimal(str(user.game_coins)) - cost
	user.total_spent = Decimal(str(user.total_spent)) + cost

	# Feed kitten for 24h
	now = datetime.now(timezone.utc)
	kitten.is_fed = True
	kitten.fed_until = now + timedelta(hours=24)

	# Record transaction
	tx = Transaction(
		user_id=user.id,
		type=TransactionType.FEED,
		amount_stars=Decimal('0'),
		amount_coins=-cost,
		idempotency_key=body.idempotency_key,
		reference_id=str(kitten.id),
		description=f'Fed kitten #{kitten.id} for 24h',
	)
	session.add(tx)
	await session.commit()
	await session.refresh(kitten)

	return KittenOut.model_validate(kitten)


# ---------------------------------------------------------------------------
# POST /api/kennel/collect
# ---------------------------------------------------------------------------

@router.post('/kennel/collect')
async def collect_income(
	authorization: str = '',
	session: AsyncSession = Depends(get_session),
) -> dict:
	"""Collect accumulated income from all fed kittens.

	This manually triggers income collection (the scheduler also does it hourly).
	"""
	token = _extract_bearer(authorization)
	user = await _get_current_user(token, session)

	now = datetime.now(timezone.utc)
	stmt = (
		select(Kitten)
		.where(Kitten.user_id == user.id, Kitten.is_fed.is_(True))
	)
	result = await session.execute(stmt)
	kittens = result.scalars().all()

	total_collected = Decimal('0')
	for kitten in kittens:
		if kitten.fed_until and kitten.fed_until < now:
			kitten.is_fed = False
			continue
		income = Decimal(str(kitten.breed.income_multiplier))
		kitten.total_earned = Decimal(str(kitten.total_earned)) + income
		total_collected += income

	if total_collected > 0:
		user.game_coins = Decimal(str(user.game_coins)) + total_collected
		user.total_earned = Decimal(str(user.total_earned)) + total_collected

		tx = Transaction(
			user_id=user.id,
			type=TransactionType.INCOME,
			amount_stars=Decimal('0'),
			amount_coins=total_collected,
			idempotency_key=uuid.uuid4().hex,
			description='Manual income collection',
		)
		session.add(tx)
		await session.commit()

	return {
		'collected': str(total_collected),
		'fed_kittens': len(kittens),
	}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _extract_bearer(authorization: str) -> str:
	"""Extract token from ``Authorization: Bearer <token>`` header."""
	if not authorization:
		raise HTTPException(
			status_code=status.HTTP_401_UNAUTHORIZED,
			detail='Missing Authorization header',
		)
	parts = authorization.split()
	if len(parts) == 2 and parts[0].lower() == 'bearer':
		return parts[1]
	# Allow raw token
	return authorization


async def _find_transaction(session: AsyncSession, idempotency_key: str) -> Transaction | None:
	"""Look up a transaction by idempotency key."""
	stmt = select(Transaction).where(Transaction.idempotency_key == idempotency_key)
	result = await session.execute(stmt)
	return result.scalar_one_or_none()


async def _get_kitten_by_ref(session: AsyncSession, kitten_id: str) -> Kitten | None:
	"""Fetch a kitten by its primary key."""
	stmt = select(Kitten).where(Kitten.id == int(kitten_id))
	result = await session.execute(stmt)
	return result.scalar_one_or_none()
