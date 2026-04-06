"""Transaction SQLAlchemy model with type enum."""

import enum
from datetime import datetime

from sqlalchemy import BigInteger, DateTime, ForeignKey, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class TransactionType(str, enum.Enum):
	"""All supported transaction types."""

	PURCHASE = 'PURCHASE'
	INCOME = 'INCOME'
	FEED = 'FEED'
	WITHDRAWAL = 'WITHDRAWAL'
	BONUS = 'BONUS'
	REFERRAL = 'REFERRAL'
	AD_REWARD = 'AD_REWARD'
	EXCHANGE = 'EXCHANGE'


class Transaction(Base):
	"""Immutable ledger of every economic event."""

	__tablename__ = 'transactions'

	id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
	user_id: Mapped[int] = mapped_column(
		BigInteger, ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True
	)
	type: Mapped[TransactionType] = mapped_column(nullable=False)
	amount_stars: Mapped[float] = mapped_column(Numeric(18, 8), default=0, nullable=False)
	amount_coins: Mapped[float] = mapped_column(Numeric(18, 8), default=0, nullable=False)
	idempotency_key: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
	reference_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
	description: Mapped[str | None] = mapped_column(Text, nullable=True)
	created_at: Mapped[datetime] = mapped_column(
		DateTime(timezone=True), server_default=func.now(), nullable=False
	)

	# Relationships
	user = relationship('User', back_populates='transactions')

	def __repr__(self) -> str:
		return f'<Transaction id={self.id} type={self.type} user_id={self.user_id}>'
