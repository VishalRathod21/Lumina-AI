"""
Request Deduplicator — Coalesces concurrent identical requests into a single execution.
"""
import asyncio
import logging
from typing import Dict, Any, Callable, Awaitable

logger = logging.getLogger(__name__)


class RequestDeduplicator:
    def __init__(self):
        self._inflight: Dict[str, asyncio.Task] = {}
        self._lock = asyncio.Lock()

    async def execute_coalesced(self, key: str, coroutine_func: Callable[[], Awaitable[Any]]) -> Any:
        """
        Executes coroutine_func if key is not already running.
        If key IS currently running, awaits the existing in-flight task and returns its result.
        """
        async with self._lock:
            if key in self._inflight:
                logger.info(f"Deduplicator: Coalescing concurrent request for key '{key}'")
                task = self._inflight[key]
            else:
                logger.info(f"Deduplicator: Creating new task for key '{key}'")
                task = asyncio.create_task(coroutine_func())
                self._inflight[key] = task

                # Cleanup on completion
                def _cleanup(fut):
                    asyncio.create_task(self._remove_key(key))

                task.add_done_callback(_cleanup)

        return await task

    async def _remove_key(self, key: str):
        async with self._lock:
            self._inflight.pop(key, None)


request_deduplicator = RequestDeduplicator()
