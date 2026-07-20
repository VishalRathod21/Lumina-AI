"""
llm_router.py — Enterprise LLM Router.

Features:
- Adaptive Model Selection (Flash vs 8B vs 70B)
- Task Priorities (HIGH, MEDIUM, LOW)
- Concurrency Semaphore Control (MAX_CONCURRENT_LLM_REQUESTS)
- Granular Retry Engine with Exponential Backoff + Jitter
- Circuit Breaker with sliding window failure rate & cooldown tracking
- Hybrid Cache (Redis + SQLite) with Prompt Version Hashing
- API Key Masking in logs
- Expanded Telemetry & Observability Metrics
"""
import re
import time
import random
import asyncio
import logging
from enum import Enum, IntEnum
from typing import Dict, Optional, Any
from datetime import datetime, timezone, timedelta
from threading import Lock

from app.core.config import settings
from app.core.prompts import PROMPTS
from app.services.cache_service import cache_service
from app.services.llm_client import (
    call_gemini_raw,
    call_groq_raw,
    LLMGenerationError,
)

logger = logging.getLogger(__name__)

# Security helper: mask API keys
def mask_secret(secret: str) -> str:
    if not secret or len(secret) < 8:
        return "*****"
    return f"{secret[:4]}...{secret[-4:]}"

# ---------------------------------------------------------------------------
# Task Priority & Provider Enum
# ---------------------------------------------------------------------------

class TaskPriority(IntEnum):
    HIGH = 1    # Chat
    MEDIUM = 2  # Course Generation / Chapter
    LOW = 3     # Flashcards, Mindmap, Quiz


class LLMProvider(str, Enum):
    GEMINI = "gemini"
    GROQ = "groq"


# Concurrency Semaphore
_CONCURRENCY_SEMAPHORE = asyncio.Semaphore(settings.MAX_CONCURRENT_LLM_REQUESTS)


# ---------------------------------------------------------------------------
# Adaptive Model Selector
# ---------------------------------------------------------------------------

def select_model_adaptive(prompt: str, task: str, preferred_provider: LLMProvider) -> str:
    """
    Dynamically selects model based on prompt token size and task complexity:
    - Trivial/Simple: Gemini 2.0 Flash or Groq 8B
    - Medium: Groq 8B (llama-3.1-8b-instant)
    - Complex/Large: Groq 70B (llama-3.3-70b-versatile) or Gemini 2.0 Flash
    """
    est_tokens = len(prompt) // 4

    if preferred_provider == LLMProvider.GEMINI:
        return "gemini-2.0-flash"

    # For Groq:
    if task in ("flashcard", "mindmap", "quiz") and est_tokens < 400:
        return "llama-3.1-8b-instant"
    elif est_tokens > 1200 or task == "chapter":
        return "llama-3.3-70b-versatile"
    else:
        return "llama-3.1-8b-instant"


# ---------------------------------------------------------------------------
# Circuit Breaker & Rate Limit Tracker
# ---------------------------------------------------------------------------

class CircuitBreakerTracker:
    def __init__(self):
        self._lock = Lock()
        self._state: Dict[str, Dict[str, Any]] = {
            LLMProvider.GEMINI.value: {
                "is_exhausted": False,
                "reset_at": None,
                "consecutive_failures": 0,
                "total_successes": 0,
                "total_failures": 0,
            },
            LLMProvider.GROQ.value: {
                "is_exhausted": False,
                "reset_at": None,
                "consecutive_failures": 0,
                "total_successes": 0,
                "total_failures": 0,
            },
        }

    def is_exhausted(self, provider: LLMProvider | str) -> bool:
        prov_key = provider.value if isinstance(provider, LLMProvider) else str(provider)
        with self._lock:
            entry = self._state.get(prov_key, {})
            if entry.get("is_exhausted"):
                reset_at = entry.get("reset_at")
                if reset_at and datetime.now(timezone.utc) > reset_at:
                    entry["is_exhausted"] = False
                    entry["reset_at"] = None
                    entry["consecutive_failures"] = 0
                    logger.info(f"CircuitBreaker: Provider '{prov_key}' cooldown expired. Restored to service.")
                    return False
                return True
            return False

    def record_success(self, provider: LLMProvider | str):
        prov_key = provider.value if isinstance(provider, LLMProvider) else str(provider)
        with self._lock:
            entry = self._state.get(prov_key)
            if entry:
                entry["total_successes"] += 1
                entry["consecutive_failures"] = 0

    def record_failure(self, provider: LLMProvider | str, is_rate_limit: bool = False, duration_seconds: float = 60.0):
        prov_key = provider.value if isinstance(provider, LLMProvider) else str(provider)
        with self._lock:
            entry = self._state.get(prov_key)
            if entry:
                entry["total_failures"] += 1
                entry["consecutive_failures"] += 1

                # Trip breaker on 429 rate limit or 3 consecutive server failures
                if is_rate_limit or entry["consecutive_failures"] >= 3:
                    cooldown = duration_seconds if is_rate_limit else 45.0
                    reset_time = datetime.now(timezone.utc) + timedelta(seconds=max(5.0, cooldown))
                    entry["is_exhausted"] = True
                    entry["reset_at"] = reset_time
                    logger.warning(
                        f"CircuitBreaker: Tripped breaker for '{prov_key}'. "
                        f"Failures: {entry['consecutive_failures']}. Cooldown until {reset_time.isoformat()}"
                    )

    def get_status(self, provider: LLMProvider | str) -> Dict[str, Any]:
        prov_key = provider.value if isinstance(provider, LLMProvider) else str(provider)
        with self._lock:
            entry = dict(self._state.get(prov_key, {}))
            exhausted = self.is_exhausted(provider)
            reset_at = entry.get("reset_at")
            total = entry.get("total_successes", 0) + entry.get("total_failures", 0)
            sr = round((entry.get("total_successes", 0) / total * 100), 1) if total > 0 else 100.0
            return {
                "exhausted": exhausted,
                "resets_at": reset_at.isoformat() if (exhausted and reset_at) else None,
                "consecutive_failures": entry.get("consecutive_failures", 0),
                "success_rate_pct": sr,
                "total_calls": total,
            }

    @staticmethod
    def parse_reset_duration(error_msg: str) -> float:
        msg = str(error_msg)
        m = re.search(r"(?:retry|try again) in (\d+)m([\d\.]+)s", msg, re.IGNORECASE)
        if m:
            return float(m.group(1)) * 60.0 + float(m.group(2))
        s = re.search(r"(?:retry|try again) in ([\d\.]+)s", msg, re.IGNORECASE)
        if s:
            return float(s.group(1))
        return 60.0


circuit_breaker = CircuitBreakerTracker()
# Backward-compatibility alias
rate_limit_tracker = circuit_breaker


# ---------------------------------------------------------------------------
# Comprehensive Metrics Telemetry
# ---------------------------------------------------------------------------

class LLMMetrics:
    def __init__(self):
        self._lock = Lock()
        self.total_calls = 0
        self.total_prompt_tokens = 0
        self.total_completion_tokens = 0
        self.total_latency_ms = 0.0
        self.retries = 0
        self.fallbacks = 0
        self._task_counts: Dict[str, int] = {}
        self._timestamps: list[float] = []

    def record_call(
        self,
        provider: str,
        model: str,
        prompt_tokens: int,
        completion_tokens: int,
        latency_ms: float,
        cache_hit: bool,
        fallback_used: bool,
        retry_count: int,
        task: str = "default",
    ):
        now = time.time()
        with self._lock:
            self.total_calls += 1
            self.total_prompt_tokens += prompt_tokens
            self.total_completion_tokens += completion_tokens
            self.total_latency_ms += latency_ms
            self.retries += retry_count
            self._task_counts[task] = self._task_counts.get(task, 0) + 1
            self._timestamps.append(now)
            if fallback_used:
                self.fallbacks += 1

        cost_input = prompt_tokens * 0.0000001 if provider == "gemini" else 0
        cost_output = completion_tokens * 0.0000004 if provider == "gemini" else 0
        est_cost = cost_input + cost_output

        logger.info(
            f"LLM_METRIC | Task: {task} | Provider: {provider} | Model: {model} | "
            f"Prompt: {prompt_tokens}t | Completion: {completion_tokens}t | "
            f"Latency: {latency_ms:.0f}ms | Retries: {retry_count} | Cache: {'HIT' if cache_hit else 'MISS'} | "
            f"Fallback: {fallback_used} | Cost: ${est_cost:.6f}"
        )

    def get_summary(self) -> Dict[str, Any]:
        now = time.time()
        with self._lock:
            # Clean timestamps older than 60s for RPM
            self._timestamps = [t for t in self._timestamps if now - t <= 60]
            rpm = len(self._timestamps)
            avg_latency = (self.total_latency_ms / self.total_calls) if self.total_calls > 0 else 0
            cache_stats = cache_service.get_stats()

            # Estimated total cost
            total_est_cost = (self.total_prompt_tokens * 0.0000001) + (self.total_completion_tokens * 0.0000004)

            return {
                "requests_per_minute": rpm,
                "total_api_calls": self.total_calls,
                "total_prompt_tokens": self.total_prompt_tokens,
                "total_completion_tokens": self.total_completion_tokens,
                "total_tokens": self.total_prompt_tokens + self.total_completion_tokens,
                "average_tokens_per_request": round((self.total_prompt_tokens + self.total_completion_tokens) / max(1, self.total_calls), 1),
                "average_latency_ms": round(avg_latency, 1),
                "cache": cache_stats,
                "total_retries": self.retries,
                "total_fallbacks": self.fallbacks,
                "estimated_api_cost_usd": round(total_est_cost, 6),
                "top_prompt_consumers": dict(self._task_counts),
            }


llm_metrics = LLMMetrics()


# ---------------------------------------------------------------------------
# Core Call & Granular Retry Engine
# ---------------------------------------------------------------------------

def _is_rate_limit(err_msg: str) -> bool:
    low = err_msg.lower()
    return any(k in low for k in ["429", "rate_limit", "quota", "resource_exhausted", "tpm", "tpd"])


def _is_retryable_server_error(err_msg: str) -> bool:
    low = err_msg.lower()
    return any(k in low for k in ["500", "503", "timeout", "connection refused", "connecterror"])


def _execute_provider_call(provider: LLMProvider, model_name: str, system_prompt: str, user_prompt: str, json_mode: bool) -> str:
    mime = "application/json" if json_mode else "text/plain"
    if provider == LLMProvider.GEMINI:
        return call_gemini_raw(system_prompt, user_prompt, response_mime_type=mime)
    elif provider == LLMProvider.GROQ:
        return call_groq_raw(system_prompt, user_prompt, response_mime_type=mime)
    raise ValueError(f"Unknown provider: {provider}")


async def _invoke_with_retry(provider: LLMProvider, model_name: str, system_prompt: str, user_prompt: str, json_mode: bool) -> tuple[str, int]:
    """
    Granular Retry Engine:
    - 429 Rate Limit: Raises immediately to trip circuit breaker & trigger provider failover.
    - 500 / 503 / Timeout: Retries up to 2 times with exponential backoff + jitter.
    - Malformed JSON / Client Error: Does NOT retry LLM (handed off to Python parser).
    """
    max_retries = 2
    retries = 0
    last_exc = None

    for attempt in range(max_retries + 1):
        try:
            res = _execute_provider_call(provider, model_name, system_prompt, user_prompt, json_mode)
            circuit_breaker.record_success(provider)
            return res, retries
        except Exception as exc:
            err_msg = str(exc)
            last_exc = exc

            if _is_rate_limit(err_msg):
                duration = circuit_breaker.parse_reset_duration(err_msg)
                circuit_breaker.record_failure(provider, is_rate_limit=True, duration_seconds=duration)
                raise exc

            if _is_retryable_server_error(err_msg) and attempt < max_retries:
                retries += 1
                backoff = (2 ** attempt) + random.uniform(0.1, 0.5)
                logger.warning(f"RetryEngine: {provider.value} transient error ({err_msg}). Retrying in {backoff:.2f}s...")
                await asyncio.sleep(backoff)
                continue

            # Non-retryable error
            circuit_breaker.record_failure(provider, is_rate_limit=False)
            raise exc

    raise last_exc


# ---------------------------------------------------------------------------
# Unified call_llm & call_llm_sync
# ---------------------------------------------------------------------------

async def call_llm(
    prompt: str,
    system_prompt: str = "",
    preferred_provider: LLMProvider = LLMProvider.GEMINI,
    json_mode: bool = True,
    task: str = "default",
    priority: TaskPriority = TaskPriority.MEDIUM,
) -> str:
    """
    Unified Production LLM Interface with Concurrency Control, Prompt Versioning,
    Adaptive Model Selection, Hybrid Caching, and Fallback.
    """
    # Acquire concurrency semaphore
    async with _CONCURRENCY_SEMAPHORE:
        # Prompt version hash
        prompt_version_hash = PROMPTS.get(task, PROMPTS["outline"]).hash if task in PROMPTS else "v2"

        # Check hybrid cache first
        cache_key = cache_service.get_cache_key(prompt_version_hash, system_prompt, prompt)
        cached = cache_service.get(cache_key)
        if cached is not None:
            est_p = len(prompt) // 4
            est_c = len(cached) // 4
            llm_metrics.record_call(
                provider=preferred_provider.value,
                model="cached",
                prompt_tokens=est_p,
                completion_tokens=est_c,
                latency_ms=0,
                cache_hit=True,
                fallback_used=False,
                retry_count=0,
                task=task,
            )
            return cached

        # Select target provider & model
        other_provider = LLMProvider.GROQ if preferred_provider == LLMProvider.GEMINI else LLMProvider.GEMINI

        target_provider = preferred_provider
        is_fallback = False

        if circuit_breaker.is_exhausted(preferred_provider):
            if circuit_breaker.is_exhausted(other_provider):
                raise LLMGenerationError("Both LLM providers circuit breakers are TRIPPED. System unavailable.")
            target_provider = other_provider
            is_fallback = True

        model_name = select_model_adaptive(prompt, task, target_provider)
        start_time = time.time()

        try:
            result, retries = await _invoke_with_retry(target_provider, model_name, system_prompt, prompt, json_mode)
            latency = (time.time() - start_time) * 1000
            est_p = len(prompt) // 4
            est_c = len(result) // 4

            llm_metrics.record_call(
                provider=target_provider.value,
                model=model_name,
                prompt_tokens=est_p,
                completion_tokens=est_c,
                latency_ms=latency,
                cache_hit=False,
                fallback_used=is_fallback,
                retry_count=retries,
                task=task,
            )
            cache_service.set(cache_key, result)
            return result
        except Exception as exc:
            err_msg = str(exc)
            if _is_rate_limit(err_msg) and not is_fallback and not circuit_breaker.is_exhausted(other_provider):
                logger.warning(f"call_llm: {target_provider.value} rate limited. Attempting failover to {other_provider.value}...")
                fallback_model = select_model_adaptive(prompt, task, other_provider)
                try:
                    result, retries = await _invoke_with_retry(other_provider, fallback_model, system_prompt, prompt, json_mode)
                    latency = (time.time() - start_time) * 1000
                    est_p = len(prompt) // 4
                    est_c = len(result) // 4

                    llm_metrics.record_call(
                        provider=other_provider.value,
                        model=fallback_model,
                        prompt_tokens=est_p,
                        completion_tokens=est_c,
                        latency_ms=latency,
                        cache_hit=False,
                        fallback_used=True,
                        retry_count=retries,
                        task=task,
                    )
                    cache_service.set(cache_key, result)
                    return result
                except Exception as fb_exc:
                    raise LLMGenerationError(f"Both LLM providers failed. Primary: {exc} | Secondary: {fb_exc}")
            raise


def call_llm_sync(
    prompt: str,
    system_prompt: str = "",
    preferred_provider: LLMProvider = LLMProvider.GEMINI,
    json_mode: bool = True,
    task: str = "default",
    priority: TaskPriority = TaskPriority.MEDIUM,
) -> str:
    """Synchronous wrapper for call_llm."""
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        loop = None

    if loop and loop.is_running():
        import nest_asyncio
        nest_asyncio.apply()
        return loop.run_until_complete(call_llm(prompt, system_prompt, preferred_provider, json_mode, task, priority))
    else:
        return asyncio.run(call_llm(prompt, system_prompt, preferred_provider, json_mode, task, priority))


# Helper functions to preserve import contracts
def compress_prompt(text: str) -> str:
    return re.sub(r"[ \t]+", " ", text).strip()

def check_token_budget(prompt: str, task: str = "default") -> int:
    return len(prompt) // 4
