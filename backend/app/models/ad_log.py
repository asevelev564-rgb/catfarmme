"""AdLog SQLAlchemy model for Telegram channel subscription tasks."""

import enum
from datetime import datetime

from sqlalchemy import BigInteger, DateTime, ForeignKey, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class AdStatus(str, enum.Enum):
	"""Lifecycle states of an ad-subscription task."""

	PENDING = 'PENDING'
	VERIFIED = 'VERIFIED'
	CLAIMED = 'CLAIMED'
	FAILED = 'FAILED'


class AdLog(Base):
	"""Tracks a user's Telegram-channel subscription ad task."""

	__tablename__ = 'ad_logs'

	id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
	user_id: Mapped[int] = mapped_column(
		BigInteger, ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True
	)
	channel_id: Mapped[str] = mapped_column(String(100), nullable=False)
	channel_title: Mapped[str | None] = mapped_column(String(255), nullable=True)
	reward_amount: Mapped[float] = mapped_column(Numeric(18, 8), nullable=False)
	status: Mapped[AdStatus] = mapped_column(default=AdStatus.PENDING, nullable=False)
	created_at: Mapped[datetime] = mapped_column(
		DateTime(timezone=True), server_default=func.now(), nullable=False
	)
	verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

	# Relationships
	user = relationship('User', back_populates='ad_logs')

	def __repr__(self) -> str:
		return f'<AdLog id={self.id} user_id={self.user_id} status={self.status}>'
