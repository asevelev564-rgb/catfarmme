"""Economy router — balance, transactions, exchange, stats."""

import uuid
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from jose import JWTError, jwt
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_session
from app.models.kitten import Kitten
from app.models.transaction import Transaction, TransactionType
from app.models.user import User
from app.schemas.schemas import (
	BalanceResponse,
	ExchangeRequest,
	StatsResponse,
	TransactionListResponse,
	TransactionOut,
)
from app.services.economy import get_exchange_rate

router = APIRouter(prefix='/api', tags=['economy'])


async def _get_current_user(
	authorization: str,
	session: AsyncSession,
) -> User:
	"""Extract authenticated user from JWT."""
	credentials_exception = HTTPException(
		status_code=status.HTTP_401_UNAUTHORIZED,
		detail='Invalid or expired token',
	)
	token = _extract_bearer(authorization)
	try:
		payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
		user_id = int(payload.get('sub', 0))
	except (JWTError, ValueError):
		raise credentials_exception

	stmt = select(User).where(User.id == user_id)
	result = await session.execute(stmt)
	user = result.scalar_one_or_none()
	if not user or user.is_blocked:
		raise credentials_exception
	return user


# ---------------------------------------------------------------------------
# GET /api/balance
# ---------------------------------------------------------------------------

@router.get('/balance', response_model=BalanceResponse)
async def get_balance(
	authorization: str = '',
	session: AsyncSession = Depends(get_session),
) -> BalanceResponse:
	"""Return the user's full balance overview."""
	user = await _get_current_user(authorization, session)

	# Count kittens
	kitten_count_stmt = (
		select(func.count(Kitten.id))
		.where(Kitten.user_id == user.id)
	)
	kitten_count_result = await session.execute(kitten_count_stmt)
	kittens_count = kitten_count_result.scalar() or 0

	# Hourly income from fed kittens - sum breed income_multiplier for fed kittens
	stmt = (
		select(Kitten)
		.options(selectinload(Kitten.breed))
		.where(Kitten.user_id == user.id, Kitten.is_fed.is_(True))
	)
	result = await session.execute(stmt)
	fed_kittens = result.scalars().all()
	hourly_income = sum(k.breed.income_multiplier for k in fed_kittens if k.breed)

	return BalanceResponse(
		stars_balance=Decimal(str(user.stars_balance)),
		game_coins=Decimal(str(user.game_coins)),
		total_earned=Decimal(str(user.total_earned)),
		kittens_count=kittens_count,
		hourly_income=hourly_income,
	)


# ---------------------------------------------------------------------------
# GET /api/transactions
# ---------------------------------------------------------------------------

@router.get('/transactions', response_model=TransactionListResponse)
async def get_transactions(
	authorization: str = '',
	page: int = Query(1, ge=1),
	page_size: int = Query(20, ge=1, le=100),
	session: AsyncSession = Depends(get_session),
) -> TransactionListResponse:
	"""Return paginated transaction history."""
	user = await _get_current_user(authorization, session)

	# Total count
	count_stmt = (
		select(func.count(Transaction.id))
		.where(Transaction.user_id == user.id)
	)
	count_result = await session.execute(count_stmt)
	total = count_result.scalar() or 0

	# Page
	offset = (page - 1) * page_size
	stmt = (
		select(Transaction)
		.where(Transaction.user_id == user.id)
		.order_by(Transaction.created_at.desc())
		.offset(offset)
		.limit(page_size)
	)
	result = await session.execute(stmt)
	transactions = result.scalars().all()

	return TransactionListResponse(
		items=[TransactionOut.model_validate(t) for t in transactions],
		total=total,
		page=page,
		page_size=page_size,
	)


# ---------------------------------------------------------------------------
# POST /api/exchange
# ---------------------------------------------------------------------------

@router.post('/exchange')
async def exchange_coins(
	body: ExchangeRequest,
	authorization: str = '',
	session: AsyncSession = Depends(get_session),
) -> dict:
	"""Exchange GameCoins to Stars at the dynamic rate."""
	user = await _get_current_user(authorization, session)

	# Idempotency check
	existing_tx = await _find_transaction(session, body.idempotency_key)
	if existing_tx:
		return {
			'exchanged': str(existing_tx.amount_coins),
			'received': str(existing_tx.amount_stars),
			'rate': str(abs(existing_tx.amount_stars / existing_tx.amount_coins)) if existing_tx.amount_coins else '0',
		}

	user_coins = Decimal(str(user.game_coins))
	if user_coins < body.amount_coins:
		raise HTTPException(
			status_code=status.HTTP_402_PAYMENT_REQUIRED,
			detail='Insufficient GameCoins',
		)

	rate = await get_exchange_rate(session)
	stars_received = body.amount_coins * rate

	# Apply cuts
	owner_share = stars_received * settings.OWNER_CUT
	tech_share = stars_received * settings.TECH_CUT
	game_fund_share = stars_received * settings.GAME_FUND_CUT
	user_receives = stars_received - owner_share - tech_share - game_fund_share

	user.game_coins = user_coins - body.amount_coins
	user.stars_balance = Decimal(str(user.stars_balance)) + user_receives
	user.total_earned = Decimal(str(user.total_earned)) + user_receives

	tx = Transaction(
		user_id=user.id,
		type=TransactionType.EXCHANGE,
		amount_stars=user_receives,
		amount_coins=-body.amount_coins,
		idempotency_key=body.idempotency_key,
		description=f'Exchanged {body.amount_coins} coins to {user_receives} Stars',
	)
	session.add(tx)
	await session.commit()

	return {
		'exchanged': str(body.amount_coins),
		'received': str(user_receives),
		'rate': str(rate),
	}


# ---------------------------------------------------------------------------
# GET /api/stats
# ---------------------------------------------------------------------------

@router.get('/stats', response_model=StatsResponse)
async def get_stats(
	session: AsyncSession = Depends(get_session),
) -> StatsResponse:
	"""Return global game statistics."""
	# Total users
	users_stmt = select(func.count(User.id))
	users_result = await session.execute(users_stmt)
	total_users = users_result.scalar() or 0

	# Total kittens
	kittens_stmt = select(func.count(Kitten.id))
	kittens_result = await session.execute(kittens_stmt)
	total_kittens = kittens_result.scalar() or 0

	# Game fund
	fund_stmt = select(func.coalesce(func.sum(User.game_coins), 0))
	fund_result = await session.execute(fund_stmt)
	game_fund = Decimal(str(fund_result.scalar()))

	# Exchange rate
	exchange_rate = await get_exchange_rate(session)

	return StatsResponse(
		total_users=total_users,
		total_kittens=total_kittens,
		game_fund=game_fund,
		exchange_rate=exchange_rate,
	)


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
	return authorization


async def _find_transaction(session: AsyncSession, idempotency_key: str) -> Transaction | None:
	"""Look up a transaction by idempotency key."""
	stmt = select(Transaction).where(Transaction.idempotency_key == idempotency_key)
	result = await session.execute(stmt)
	return result.scalar_one_or_none()
