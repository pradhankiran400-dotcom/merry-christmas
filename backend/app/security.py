import base64
import hashlib
import hmac
import json
import secrets
import time
from collections import defaultdict, deque
from typing import Deque, Dict, Optional
from fastapi import HTTPException, Request, status
from app.config import settings

PBKDF2_ITERATIONS = 260_000
CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"


def generate_public_slug() -> str:
    """Generate a URL-safe, unguessable public gift slug."""
    return secrets.token_urlsafe(9).replace("-", "").replace("_", "")[:12]


def generate_owner_access_code() -> str:
    """Generate a human-friendly, high-entropy owner access code (MFY-XXXX-XXXX-XXXX)."""
    groups = [
        "".join(secrets.choice(CODE_ALPHABET) for _ in range(4))
        for _ in range(3)
    ]
    return f"MFY-{'-'.join(groups)}"


def hash_secret(plain_value: str) -> str:
    """Hash a secret (owner access code or password) using salted PBKDF2-HMAC-SHA256."""
    salt = secrets.token_bytes(16)
    derived = hashlib.pbkdf2_hmac(
        "sha256",
        plain_value.encode("utf-8"),
        salt,
        PBKDF2_ITERATIONS,
    )
    return f"pbkdf2_sha256${PBKDF2_ITERATIONS}${base64.b64encode(salt).decode()}${base64.b64encode(derived).decode()}"


def verify_secret(plain_value: str, stored_hash: str) -> bool:
    """Constant-time verification against a stored PBKDF2 hash."""
    try:
        algo, iterations_str, salt_b64, hash_b64 = stored_hash.split("$", 3)
        if algo != "pbkdf2_sha256":
            return False
        iterations = int(iterations_str)
        salt = base64.b64decode(salt_b64.encode())
        expected = base64.b64decode(hash_b64.encode())
        actual = hashlib.pbkdf2_hmac(
            "sha256",
            plain_value.encode("utf-8"),
            salt,
            iterations,
        )
        return hmac.compare_digest(actual, expected)
    except Exception:
        return False


def create_session_token(user_id: str, email: str, ttl_seconds: int = 86400 * 7) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": int(time.time()) + ttl_seconds,
    }
    payload_b64 = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip("=")
    sig = hmac.new(
        settings.secret_key.encode("utf-8"),
        payload_b64.encode("utf-8"),
        hashlib.sha256,
    ).digest()
    sig_b64 = base64.urlsafe_b64encode(sig).decode().rstrip("=")
    return f"{payload_b64}.{sig_b64}"


def verify_session_token(token: str) -> Optional[dict]:
    try:
        payload_b64, sig_b64 = token.split(".", 1)
        expected_sig = hmac.new(
            settings.secret_key.encode("utf-8"),
            payload_b64.encode("utf-8"),
            hashlib.sha256,
        ).digest()
        expected_b64 = base64.urlsafe_b64encode(expected_sig).decode().rstrip("=")
        if not hmac.compare_digest(sig_b64, expected_b64):
            return None
        padded = payload_b64 + "=" * (-len(payload_b64) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded.encode()).decode())
        if payload.get("exp", 0) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


class SlidingWindowRateLimiter:
    """
    Ephemeral in-memory rate limiter for abuse protection.
    No client metadata is persisted or logged.
    """

    def __init__(self, max_requests: int, window_seconds: int):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._buckets: Dict[str, Deque[float]] = defaultdict(deque)

    def check(self, request: Request, bucket_prefix: str = "global") -> None:
        client_host = request.client.host if request.client else "unknown"
        # Hash the ephemeral client key so raw IPs aren't even held in memory keys
        key_hash = hashlib.sha256(f"{bucket_prefix}:{client_host}".encode()).hexdigest()[:16]
        now = time.monotonic()
        bucket = self._buckets[key_hash]
        cutoff = now - self.window_seconds
        while bucket and bucket[0] < cutoff:
            bucket.popleft()
        if len(bucket) >= self.max_requests:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests. Please pause a moment and try again.",
            )
        bucket.append(now)


api_rate_limiter = SlidingWindowRateLimiter(
    max_requests=settings.rate_limit_requests,
    window_seconds=settings.rate_limit_window_seconds,
)

write_rate_limiter = SlidingWindowRateLimiter(
    max_requests=25,
    window_seconds=60,
)
