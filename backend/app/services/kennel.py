"""Kennel helper service (expire logic, etc.)."""

from datetime import datetime, timezone

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.kitten import Kitten


async def check_and_expire_fed_kittens(session: AsyncSession) -> None:
	"""Set ``is_fed=False`` for kittens whose ``fed_until`` is in the past."""
	now = datetime.now(timezone.utc)
	stmt = (
		update(Kitten)
		.where(
			Kitten.is_fed.is_(True),
			Kitten.fed_until.isnot(None),
			Kitten.fed_until < now,
		)
		.values(is_fed=False)
	)
	await session.execute(stmt)
	await session.commit()
