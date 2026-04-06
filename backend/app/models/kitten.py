"""Kitten and BreedCatalog SQLAlchemy models."""

from datetime import datetime

from sqlalchemy import BigInteger, Boolean, DateTime, ForeignKey, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class BreedCatalog(Base):
	"""Static catalogue of all available kitten breeds (15 levels)."""

	__tablename__ = 'breed_catalog'

	id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
	level: Mapped[int] = mapped_column(nullable=False)  # 1-15
	name: Mapped[str] = mapped_column(String(100), nullable=False)
	price_stars: Mapped[float] = mapped_column(Numeric(18, 8), nullable=False)
	income_multiplier: Mapped[float] = mapped_column(Numeric(18, 8), nullable=False)
	feed_cost_per_hour: Mapped[float] = mapped_column(Numeric(18, 8), nullable=False)
	special_ability: Mapped[str | None] = mapped_column(String(255), nullable=True)
	description: Mapped[str | None] = mapped_column(Text, nullable=True)

	def __repr__(self) -> str:
		return f'<BreedCatalog level={self.level} name={self.name}>'


class Kitten(Base):
	"""A kitten owned by a user."""

	__tablename__ = 'kittens'

	id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
	user_id: Mapped[int] = mapped_column(
		BigInteger, ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True
	)
	breed_id: Mapped[int] = mapped_column(
		BigInteger, ForeignKey('breed_catalog.id'), nullable=False
	)
	nickname: Mapped[str | None] = mapped_column(String(100), nullable=True)
	is_fed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
	fed_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
	total_earned: Mapped[float] = mapped_column(Numeric(18, 8), default=0, nullable=False)
	created_at: Mapped[datetime] = mapped_column(
		DateTime(timezone=True), server_default=func.now(), nullable=False
	)

	# Relationships
	user = relationship('User', back_populates='kittens')
	breed = relationship('BreedCatalog', lazy='selectin')

	def __repr__(self) -> str:
		return f'<Kitten id={self.id} user_id={self.user_id} breed_id={self.breed_id}>'


# ---------------------------------------------------------------------------
# Pre-seed breed data
# ---------------------------------------------------------------------------

BREED_SEED_DATA = [
	{
		'level': 1,
		'name': 'Дворовый Васька',
		'price_stars': 5,
		'income_multiplier': 1.0,
		'feed_cost_per_hour': 0.5,
		'special_ability': None,
		'description': 'Бесплатный при старте',
	},
	{
		'level': 2,
		'name': 'Рыжий Хулиган',
		'price_stars': 25,
		'income_multiplier': 1.5,
		'feed_cost_per_hour': 1.0,
		'special_ability': None,
		'description': 'Нужен для разблокировки заданий',
	},
	{
		'level': 3,
		'name': 'Британский Шортхейр',
		'price_stars': 75,
		'income_multiplier': 2.2,
		'feed_cost_per_hour': 2.0,
		'special_ability': None,
		'description': None,
	},
	{
		'level': 4,
		'name': 'Сиамский Мастер',
		'price_stars': 150,
		'income_multiplier': 3.0,
		'feed_cost_per_hour': 3.5,
		'special_ability': None,
		'description': 'Скидка на корм 5%',
	},
	{
		'level': 5,
		'name': 'Русская Голубая',
		'price_stars': 300,
		'income_multiplier': 4.5,
		'feed_cost_per_hour': 5.5,
		'special_ability': None,
		'description': None,
	},
	{
		'level': 6,
		'name': 'Мейн-кун Гигант',
		'price_stars': 600,
		'income_multiplier': 7.0,
		'feed_cost_per_hour': 9.0,
		'special_ability': None,
		'description': 'Повышенный шанс на Золотую Какаху',
	},
	{
		'level': 7,
		'name': 'Сфинкс-Философ',
		'price_stars': 1200,
		'income_multiplier': 10.0,
		'feed_cost_per_hour': 14.0,
		'special_ability': None,
		'description': None,
	},
	{
		'level': 8,
		'name': 'Бенгальский Охотник',
		'price_stars': 2500,
		'income_multiplier': 15.0,
		'feed_cost_per_hour': 22.0,
		'special_ability': None,
		'description': 'Генерирует бонус за рефералов',
	},
	{
		'level': 9,
		'name': 'Шотландский Вислоухий',
		'price_stars': 5000,
		'income_multiplier': 25.0,
		'feed_cost_per_hour': 35.0,
		'special_ability': None,
		'description': None,
	},
	{
		'level': 10,
		'name': 'Персидский Шейх',
		'price_stars': 10000,
		'income_multiplier': 45.0,
		'feed_cost_per_hour': 55.0,
		'special_ability': None,
		'description': 'Требует премиум-корм',
	},
	{
		'level': 11,
		'name': 'Абиссинский Бегун',
		'price_stars': 25000,
		'income_multiplier': 80.0,
		'feed_cost_per_hour': 90.0,
		'special_ability': None,
		'description': None,
	},
	{
		'level': 12,
		'name': 'Саванна-Элита',
		'price_stars': 50000,
		'income_multiplier': 150.0,
		'feed_cost_per_hour': 160.0,
		'special_ability': None,
		'description': None,
	},
	{
		'level': 13,
		'name': 'Кот-Киборг',
		'price_stars': 100000,
		'income_multiplier': 280.0,
		'feed_cost_per_hour': 300.0,
		'special_ability': None,
		'description': 'Защита от кражи ресурсов',
	},
	{
		'level': 14,
		'name': 'Галактический Леопард',
		'price_stars': 250000,
		'income_multiplier': 600.0,
		'feed_cost_per_hour': 650.0,
		'special_ability': None,
		'description': None,
	},
	{
		'level': 15,
		'name': 'Владыка Вселенной',
		'price_stars': 500000,
		'income_multiplier': 1500.0,
		'feed_cost_per_hour': 1500.0,
		'special_ability': None,
		'description': 'Доля от общего фонда игры (0.1%)',
	},
]
