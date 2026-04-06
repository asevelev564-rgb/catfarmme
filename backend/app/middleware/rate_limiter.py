"""Rate limiter middleware — sliding window per user/IP."""

import time
from collections import defaultdict
from typing import Callable

from fastapi import HTTPException, Request, Response, status
from starlette.middleware.base import BaseHTTPMiddleware

from app.config import settings


class RateLimiterMiddleware(BaseHTTPMiddleware):
	"""In-memory sliding-window rate limiter.

	Allows up to ``RATE_LIMIT`` requests per second per identifier
	(extracted from ``Authorization`` header or client IP).
	"""

	def __init__(self, app: Callable, rate_limit: int | None = None):
		super().__init__(app)
		self._limit = rate_limit or settings.RATE_LIMIT
		self._window_seconds = 1.0
		# {identifier: [timestamp, ...]}
		self._requests: dict[str, list[float]] = defaultdict(list)

	async def dispatch(self, request: Request, call_next: Callable) -> Response:
		identifier = self._get_identifier(request)
		now = time.monotonic()

		# Prune old entries
		cutoff = now - self._window_seconds
		timestamps = self._requests[identifier]
		self._requests[identifier] = [ts for ts in timestamps if ts > cutoff]

		if len(self._requests[identifier]) >= self._limit:
			raise HTTPException(
				status_code=status.HTTP_429_TOO_MANY_REQUESTS,
				detail='Rate limit exceeded. Please slow down.',
			)

		self._requests[identifier].append(now)
		return await call_next(request)

	@staticmethod
	def _get_identifier(request: Request) -> str:
		"""Use the bearer token or client IP as the rate-limit key."""
		auth = request.headers.get('authorization', '')
		if auth.lower().startswith('bearer '):
			return auth.split(' ', 1)[1][:64]
		client = request.client
		return client.host if client else 'unknown'
