"""
Hybrid Cache Service — Redis + SQLite Fallback.

Checks Redis first if configured; seamlessly falls back to SQLite llm_cache.db.
Supports 24h TTL, key versioning, and cache statistics telemetry.
"""
import os
import time
import sqlite3
import hashlib
import logging
from typing import Optional, Dict, Any
from threading import Lock

from app.core.config import settings

logger = logging.getLogger(__name__)

_SQLITE_CACHE_DB = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "llm_cache.db"))
_cache_lock = Lock()


class HybridCache:
    def __init__(self):
        self._redis_client = None
        self._redis_available = False
        self._hits = 0
        self._misses = 0
        self._init_sqlite()
        self._init_redis()

    def _init_sqlite(self):
        try:
            with _cache_lock:
                conn = sqlite3.connect(_SQLITE_CACHE_DB, timeout=5)
                conn.execute(
                    "CREATE TABLE IF NOT EXISTS llm_cache ("
                    "  cache_key TEXT PRIMARY KEY,"
                    "  response TEXT NOT NULL,"
                    "  created_at REAL NOT NULL"
                    ")"
                )
                conn.commit()
                conn.close()
        except Exception as e:
            logger.error(f"HybridCache: SQLite initialization error: {e}")

    def _init_redis(self):
        if settings.REDIS_URL:
            try:
                import redis
                self._redis_client = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True)
                self._redis_client.ping()
                self._redis_available = True
                logger.info(f"HybridCache: Redis initialized at {settings.REDIS_URL}")
            except Exception as e:
                logger.warning(f"HybridCache: Redis not available ({e}). Using SQLite fallback.")
                self._redis_available = False

    def get_cache_key(self, prompt_version_hash: str, system_prompt: str, user_prompt: str) -> str:
        raw = f"{prompt_version_hash}||{system_prompt}||{user_prompt}"
        return f"llm_cache:v2:{hashlib.sha256(raw.encode()).hexdigest()}"

    def get(self, key: str) -> Optional[str]:
        # Try Redis first
        if self._redis_available and self._redis_client:
            try:
                val = self._redis_client.get(key)
                if val:
                    self._hits += 1
                    return val
            except Exception as e:
                logger.warning(f"HybridCache: Redis read error ({e}), falling back to SQLite.")

        # Fallback to SQLite
        try:
            with _cache_lock:
                conn = sqlite3.connect(_SQLITE_CACHE_DB, timeout=5)
                row = conn.execute("SELECT response, created_at FROM llm_cache WHERE cache_key = ?", (key,)).fetchone()
                conn.close()
                if row:
                    response, created_at = row
                    if time.time() - created_at < 86400:  # 24h TTL
                        self._hits += 1
                        return response
        except Exception as e:
            logger.error(f"HybridCache: SQLite read error ({e})")

        self._misses += 1
        return None

    def set(self, key: str, response: str, ttl: int = 86400):
        # Try Redis first
        if self._redis_available and self._redis_client:
            try:
                self._redis_client.setex(key, ttl, response)
            except Exception as e:
                logger.warning(f"HybridCache: Redis write error ({e})")

        # Always write to SQLite as persistent fallback
        try:
            with _cache_lock:
                conn = sqlite3.connect(_SQLITE_CACHE_DB, timeout=5)
                conn.execute(
                    "INSERT OR REPLACE INTO llm_cache (cache_key, response, created_at) VALUES (?, ?, ?)",
                    (key, response, time.time()),
                )
                conn.commit()
                conn.close()
        except Exception as e:
            logger.error(f"HybridCache: SQLite write error ({e})")

    def get_stats(self) -> Dict[str, Any]:
        sqlite_count = 0
        try:
            with _cache_lock:
                conn = sqlite3.connect(_SQLITE_CACHE_DB, timeout=5)
                sqlite_count = conn.execute("SELECT COUNT(*) FROM llm_cache").fetchone()[0]
                conn.close()
        except Exception:
            pass

        total = self._hits + self._misses
        hit_ratio = round((self._hits / total * 100), 1) if total > 0 else 0.0

        return {
            "backend": "redis+sqlite" if self._redis_available else "sqlite",
            "redis_available": self._redis_available,
            "hits": self._hits,
            "misses": self._misses,
            "hit_ratio_pct": hit_ratio,
            "sqlite_cached_entries": sqlite_count,
        }


cache_service = HybridCache()
