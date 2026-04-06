"""Telegram Bot API helpers."""

import hashlib
import hmac
import logging
from typing import Any
from urllib.parse import parse_qsl, urlencode

import httpx

logger = logging.getLogger(__name__)

TELEGRAM_API_BASE = 'https://api.telegram.org'


def validate_init_data(init_data: str, bot_token: str) -> dict[str, Any] | None:
	"""Validate Telegram WebApp ``initData`` using HMAC-SHA256.

	Returns the parsed user dict on success, or ``None`` on failure.

	Algorithm (per Telegram docs):
	1. Parse the query-string-style ``init_data``.
	2. Extract ``hash`` and remove it from the params.
	3. Sort remaining params alphabetically.
	4. Build ``data_check_string`` = key=value pairs joined by ``\\n``.
	5. Secret_key = SHA-256(bot_token).
	6. HMAC-SHA256(secret_key, data_check_string).
	7. Compare with the extracted hash.
	"""
	try:
		parsed = dict(parse_qsl(init_data, keep_blank_values=True))
		received_hash = parsed.pop('hash', None)
		if not received_hash:
			return None

		# Sort and build data-check string
		sorted_params = sorted(parsed.items())
		data_check_string = '\n'.join(f'{k}={v}' for k, v in sorted_params)

		# Secret key = SHA-256 of bot token
		secret_key = hashlib.sha256(bot_token.encode()).digest()
		computed_hash = hmac.new(
			secret_key,
			data_check_string.encode(),
			hashlib.sha256,
		).hexdigest()

		if not hmac.compare_digest(computed_hash, received_hash):
			logger.warning('Telegram initData hash mismatch')
			return None

		# Parse user JSON if present
		import json
		user_raw = parsed.get('user')
		if user_raw:
			return json.loads(user_raw)
		return parsed
	except Exception:
		logger.exception('Failed to validate Telegram initData')
		return None


async def check_channel_subscription(
	bot_token: str,
	channel_id: str,
	user_id: int,
) -> bool:
	"""Return True if *user_id* is a member of *channel_id*."""
	data = await make_telegram_api_request(
		bot_token,
		'getChatMember',
		{'chat_id': channel_id, 'user_id': str(user_id)},
	)
	if not data or not data.get('ok'):
		return False
	member = data.get('result', {})
	status = member.get('status', '')
	return status in ('member', 'administrator', 'creator')


async def make_telegram_api_request(
	bot_token: str,
	method: str,
	params: dict[str, Any] | None = None,
) -> dict[str, Any] | None:
	"""Make an async request to the Telegram Bot API."""
	url = f'{TELEGRAM_API_BASE}/bot{bot_token}/{method}'
	try:
		async with httpx.AsyncClient(timeout=10) as client:
			response = await client.post(url, json=params or {})
			response.raise_for_status()
			return response.json()
	except httpx.HTTPError:
		logger.exception('Telegram API request failed: %s', method)
		return None
