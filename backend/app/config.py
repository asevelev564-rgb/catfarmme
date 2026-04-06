"""Application configuration via environment variables."""

from decimal import Decimal
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
	"""Central application settings loaded from environment."""

	model_config = {'env_file': '.env', 'env_file_encoding': 'utf-8'}

	# Telegram Bot
	BOT_TOKEN: str = ''

	# Database
	# Note: Railway provides DATABASE_URL in postgresql:// format.
	# asyncpg driver works with both postgresql:// and postgresql+asyncpg:// formats.
	DATABASE_URL: str = 'postgresql+asyncpg://postgres:postgres@localhost:5432/kitten_empire'

	# Wallets
	OWNER_WALLET: str = ''

	# Revenue splits (must sum to 1.0)
	APPLE_GOOGLE_CUT: Decimal = Decimal('0.30')
	OWNER_CUT: Decimal = Decimal('0.10')
	TECH_CUT: Decimal = Decimal('0.10')
	GAME_FUND_CUT: Decimal = Decimal('0.50')

	# Economy
	FEED_COST_RATIO: Decimal = Decimal('0.40')
	STARVE_INCOME_RATIO: Decimal = Decimal('0.02')

	# Rate limiting
	RATE_LIMIT: int = 2  # requests per second

	# JWT
	JWT_SECRET: str = 'change-me-in-production'
	JWT_ALGORITHM: str = 'HS256'
	JWT_EXPIRE_HOURS: int = 72

	# Game fund (tracked in DB but initialised here)
	GAME_FUND: Decimal = Decimal('0')

	# Ad reward
	DEFAULT_AD_REWARD: Decimal = Decimal('1.00000000')


settings = Settings()
