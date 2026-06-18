from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class RateLimitPolicy:
    authenticated_per_minute: int = 120
    anonymous_per_minute: int = 60
    ai_requests_per_minute: int = 30


default_rate_limit_policy = RateLimitPolicy()