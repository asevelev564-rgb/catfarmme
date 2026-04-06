"""Ads router — Telegram channel subscription tasks."""

import uuid
from datetime import datetime, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_session
from app.models.ad_log import AdLog, AdStatus
from app.models.transaction import Transaction, TransactionType
from app.models.user import User
from app.schemas.schemas import AdTaskListResponse, AdTaskOut, ClaimAdRequest, VerifyAdRequest
from app.services.telegram import check_channel_subscription

router = APIRouter(prefix='/api', tags=['ads'])

# Hardcoded list of channels users can subscribe to for rewards
AVAILABLE_CHANNELS = [
	{'channel_id': '@kitten_empire_official', 'channel_title': 'Kitten Empire Official', 'reward': '1.00000000'},
	{'channel_id': '@kitten_empire_news', 'channel_title': 'Kitten Empire News', 'reward': '0.50000000'},
	{'channel_id': '@kitten_empire_tips', 'channel_title': 'Kitten Empire Tips', 'reward': '0.50000000'},
]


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
# GET /ads/tasks
# ---------------------------------------------------------------------------

@router.get('/ads/tasks', response_model=AdTaskListResponse)
async def get_ad_tasks(
	authorization: str = '',
	session: AsyncSession = Depends(get_session),
) -> AdTaskListResponse:
	"""Return available channel-subscription ad tasks."""
	user = await _get_current_user(authorization, session)

	# Filter out channels the user already claimed
	claimed_stmt = (
		select(AdLog.channel_id)
		.where(
			AdLog.user_id == user.id,
			AdLog.status == AdStatus.CLAIMED,
		)
	)
	claimed_result = await session.execute(claimed_stmt)
	claimed_ids = {row[0] for row in claimed_result.fetchall()}

	tasks = []
	for ch in AVAILABLE_CHANNELS:
		if ch['channel_id'] not in claimed_ids:
			tasks.append(
				AdTaskOut(
					channel_id=ch['channel_id'],
					channel_title=ch['channel_title'],
					reward_amount=Decimal(ch['reward']),
				)
			)

	return AdTaskListResponse(tasks=tasks)


# ---------------------------------------------------------------------------
# POST /ads/verify
# ---------------------------------------------------------------------------

@router.post('/ads/verify')
async def verify_subscription(
	body: VerifyAdRequest,
	authorization: str = '',
	session: AsyncSession = Depends(get_session),
) -> dict:
	"""Verify that the user is subscribed to the specified channel."""
	user = await _get_current_user(authorization, session)

	# Find the channel config
	channel_config = None
	for ch in AVAILABLE_CHANNELS:
		if ch['channel_id'] == body.channel_id:
			channel_config = ch
			break
	if not channel_config:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Channel not found')

	# Check subscription via Telegram Bot API
	is_subscribed = await check_channel_subscription(
		settings.BOT_TOKEN,
		body.channel_id,
		user.telegram_id,
	)

	if not is_subscribed:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail='Subscription not detected. Please subscribe first.',
		)

	# Create or update ad log
	stmt = (
		select(AdLog)
		.where(
			AdLog.user_id == user.id,
			AdLog.channel_id == body.channel_id,
		)
	)
	result = await session.execute(stmt)
	ad_log = result.scalar_one_or_none()

	now = datetime.now(timezone.utc)
	if not ad_log:
		ad_log = AdLog(
			user_id=user.id,
			channel_id=body.channel_id,
			channel_title=channel_config['channel_title'],
			reward_amount=Decimal(channel_config['reward']),
			status=AdStatus.VERIFIED,
			verified_at=now,
		)
		session.add(ad_log)
	else:
		ad_log.status = AdStatus.VERIFIED
		ad_log.verified_at = now

	await session.commit()

	return {'verified': True, 'channel_id': body.channel_id}


# ---------------------------------------------------------------------------
# POST /ads/claim
# ---------------------------------------------------------------------------

@router.post('/ads/claim')
async def claim_reward(
	body: ClaimAdRequest,
	authorization: str = '',
	session: AsyncSession = Depends(get_session),
) -> dict:
	"""Claim the Stars reward for a verified channel subscription."""
	user = await _get_current_user(authorization, session)

	# Idempotency check
	existing_tx = await _find_transaction(session, body.idempotency_key)
	if existing_tx:
		return {
			'claimed': True,
			'reward': str(existing_tx.amount_stars),
			'channel_id': body.channel_id,
		}

	# Find the verified ad log
	stmt = (
		select(AdLog)
		.where(
			AdLog.user_id == user.id,
			AdLog.channel_id == body.channel_id,
			AdLog.status == AdStatus.VERIFIED,
		)
	)
	result = await session.execute(stmt)
	ad_log = result.scalar_one_or_none()

	if not ad_log:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail='Subscription not verified. Verify first.',
		)

	reward = Decimal(str(ad_log.reward_amount))

	# Credit stars
	user.stars_balance = Decimal(str(user.stars_balance)) + reward
	user.total_earned = Decimal(str(user.total_earned)) + reward

	# Mark as claimed
	ad_log.status = AdStatus.CLAIMED

	# Record transaction
	tx = Transaction(
		user_id=user.id,
		type=TransactionType.AD_REWARD,
		amount_stars=reward,
		amount_coins=Decimal('0'),
		idempotency_key=body.idempotency_key,
		reference_id=str(ad_log.id),
		description=f'Ad reward for subscribing to {body.channel_id}',
	)
	session.add(tx)
	await session.commit()

	return {
		'claimed': True,
		'reward': str(reward),
		'channel_id': body.channel_id,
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
	return authorization


async def _find_transaction(session: AsyncSession, idempotency_key: str) -> Transaction | None:
	"""Look up a transaction by idempotency key."""
	stmt = select(Transaction).where(Transaction.idempotency_key == idempotency_key)
	result = await session.execute(stmt)
	return result.scalar_one_or_none()
