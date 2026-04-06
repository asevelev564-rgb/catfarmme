"""Authentication router — Telegram WebApp initData verification."""

import logging
import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from jose import jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_session
from app.models.user import User
from app.schemas.schemas import AuthResponse, UserOut
from app.services.telegram import validate_init_data

logger = logging.getLogger(__name__)

router = APIRouter(prefix='/api/auth', tags=['auth'])


def _create_jwt(user_id: int) -> str:
	"""Generate a signed JWT session token."""
	payload = {
		'sub': str(user_id),
		'exp': datetime.now(timezone.utc) + timedelta(hours=settings.JWT_EXPIRE_HOURS),
		'jti': uuid.uuid4().hex,
	}
	return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


@router.post('/verify', response_model=AuthResponse)
async def verify_telegram(
	init_data: str,
	session: AsyncSession = Depends(get_session),
) -> AuthResponse:
	"""Validate Telegram ``initData``, create user if needed, return JWT.

	The client should send the raw ``initData`` string from
	``window.Telegram.WebApp.initData`` as the request body.
	"""
	user_data = validate_init_data(init_data, settings.BOT_TOKEN)
	if not user_data:
		raise HTTPException(
			status_code=status.HTTP_401_UNAUTHORIZED,
			detail='Invalid Telegram initData',
		)

	telegram_id: int = user_data.get('id')
	if not telegram_id:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail='Missing Telegram user id',
		)

	# Find or create user
	stmt = select(User).where(User.telegram_id == telegram_id)
	result = await session.execute(stmt)
	user = result.scalar_one_or_none()

	if not user:
		user = User(
			telegram_id=telegram_id,
			username=user_data.get('username'),
			first_name=user_data.get('first_name'),
			last_name=user_data.get('last_name'),
			is_premium=user_data.get('is_premium', False),
			referral_code=uuid.uuid4().hex[:12],
			stars_balance=Decimal('100'),
			game_coins=Decimal('50'),
		)
		session.add(user)
		await session.commit()
		await session.refresh(user)
		logger.info('New user created: telegram_id=%s, stars_balance=%s, game_coins=%s', telegram_id, user.stars_balance, user.game_coins)
	else:
		# Update profile data on every login
		user.username = user_data.get('username', user.username)
		user.first_name = user_data.get('first_name', user.first_name)
		user.last_name = user_data.get('last_name', user.last_name)
		user.is_premium = user_data.get('is_premium', user.is_premium)
		await session.commit()

	if user.is_blocked:
		raise HTTPException(
			status_code=status.HTTP_403_FORBIDDEN,
			detail='Account is blocked',
		)

	token = _create_jwt(user.id)
	return AuthResponse(token=token, user=UserOut.model_validate(user))
