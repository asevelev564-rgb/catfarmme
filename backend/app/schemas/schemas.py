"""Pydantic request/response schemas."""

from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Output schemas
# ---------------------------------------------------------------------------

class UserOut(BaseModel):
	"""Public user representation."""

	id: int
	telegram_id: int
	username: str | None = None
	first_name: str | None = None
	last_name: str | None = None
	stars_balance: Decimal
	game_coins: Decimal
	total_earned: Decimal
	total_spent: Decimal
	referral_code: str
	is_premium: bool
	created_at: datetime

	model_config = {'from_attributes': True}


class BreedOut(BaseModel):
	"""Public breed representation."""

	id: int
	level: int
	name: str
	price_stars: Decimal
	income_multiplier: Decimal
	feed_cost_per_hour: Decimal
	special_ability: str | None = None
	description: str | None = None

	model_config = {'from_attributes': True}


class KittenOut(BaseModel):
	"""Public kitten representation."""

	id: int
	breed_id: int
	nickname: str | None = None
	is_fed: bool
	fed_until: datetime | None = None
	total_earned: Decimal
	created_at: datetime
	breed: BreedOut | None = None

	model_config = {'from_attributes': True}


class TransactionOut(BaseModel):
	"""Public transaction representation."""

	id: int
	type: str
	amount_stars: Decimal
	amount_coins: Decimal
	idempotency_key: str
	reference_id: str | None = None
	description: str | None = None
	created_at: datetime

	model_config = {'from_attributes': True}


class AdTaskOut(BaseModel):
	"""Available ad task."""

	channel_id: str
	channel_title: str
	reward_amount: Decimal


# ---------------------------------------------------------------------------
# Request schemas
# ---------------------------------------------------------------------------

class BuyKittenRequest(BaseModel):
	"""Request to purchase a kitten from the shop."""

	breed_id: int
	nickname: str | None = None
	idempotency_key: str = Field(..., min_length=1, max_length=64)


class FeedKittenRequest(BaseModel):
	"""Request to feed a kitten."""

	idempotency_key: str = Field(..., min_length=1, max_length=64)


class ClaimAdRequest(BaseModel):
	"""Request to claim an ad reward."""

	channel_id: str
	idempotency_key: str = Field(..., min_length=1, max_length=64)


class VerifyAdRequest(BaseModel):
	"""Request to verify subscription to a channel."""

	channel_id: str


class ExchangeRequest(BaseModel):
	"""Request to exchange game coins to stars."""

	amount_coins: Decimal = Field(..., gt=0)
	idempotency_key: str = Field(..., min_length=1, max_length=64)


# ---------------------------------------------------------------------------
# Response schemas
# ---------------------------------------------------------------------------

class BalanceResponse(BaseModel):
	"""Full balance overview."""

	stars_balance: Decimal
	game_coins: Decimal
	total_earned: Decimal
	kittens_count: int
	hourly_income: Decimal


class KennelResponse(BaseModel):
	"""User's kennel with all kittens."""

	kittens: list[KittenOut]


class ShopResponse(BaseModel):
	"""Breed catalog with availability."""

	breeds: list[BreedOut]


class AuthResponse(BaseModel):
	"""Authentication response."""

	token: str
	user: UserOut


class TransactionListResponse(BaseModel):
	"""Paginated transaction list."""

	items: list[TransactionOut]
	total: int
	page: int
	page_size: int


class StatsResponse(BaseModel):
	"""Global game statistics."""

	total_users: int
	total_kittens: int
	game_fund: Decimal
	exchange_rate: Decimal


class AdTaskListResponse(BaseModel):
	"""List of available ad tasks."""

	tasks: list[AdTaskOut]
