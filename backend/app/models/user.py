"""User SQLAlchemy model."""

import uuid
from datetime import datetime

from sqlalchemy import BigInteger, Boolean, DateTime, ForeignKey, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class User(Base):
	"""Application user linked to a Telegram account."""

	__tablename__ = 'users'

	id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
	telegram_id: Mapped[int] = mapped_column(BigInteger, unique=True, nullable=False, index=True)
	username: Mapped[str | None] = mapped_column(String(255), nullable=True)
	first_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
	last_name: Mapped[str | None] = mapped_column(String(255), nullable=True)

	stars_balance: Mapped[float] = mapped_column(Numeric(18, 8), default=0, nullable=False)
	game_coins: Mapped[float] = mapped_column(Numeric(18, 8), default=0, nullable=False)
	total_earned: Mapped[float] = mapped_column(Numeric(18, 8), default=0, nullable=False)
	total_spent: Mapped[float] = mapped_column(Numeric(18, 8), default=0, nullable=False)

	referral_code: Mapped[str] = mapped_column(
		String(32), unique=True, nullable=False, default=lambda: uuid.uuid4().hex[:12]
	)
	referred_by: Mapped[int | None] = mapped_column(
		BigInteger, ForeignKey('users.id', ondelete='SET NULL'), nullable=True
	)

	is_blocked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
	is_premium: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

	created_at: Mapped[datetime] = mapped_column(
		DateTime(timezone=True), server_default=func.now(), nullable=False
	)
	updated_at: Mapped[datetime] = mapped_column(
		DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
	)

	# Relationships
	kittens = relationship('Kitten', back_populates='user', lazy='selectin')
	transactions = relationship('Transaction', back_populates='user', lazy='selectin')
	ad_logs = relationship('AdLog', back_populates='user', lazy='selectin')

	def __repr__(self) -> str:
		return f'<User id={self.id} telegram_id={self.telegram_id}>'
