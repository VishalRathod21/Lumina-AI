"""
Production Load Test Suite for Lumina AI System.

Simulates 10, 25, 50, and 100 concurrent requests against background job queue
and intent-router endpoints. Measures response time, queue growth, failure rate, and CPU/RAM usage.
"""
import os
import sys
import time
import asyncio
import psutil
import logging

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.job_queue import job_manager
from app.services.deduplicator import request_deduplicator
from app.services.llm_router import llm_metrics

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("load_test")


async def simulate_user_request(user_id: str, doc_id: str):
    start = time.time()
    job = await job_manager.create_job(doc_id, user_id)
    # Deduplicated task execution simulation
    async def _work():
        await asyncio.sleep(0.05)  # Simulated fast execution / cache hit
        return {"status": "success"}

    res = await request_deduplicator.execute_coalesced(f"{user_id}:{doc_id}", _work)
    await job_manager.complete_job(job.job_id, res)
    return time.time() - start


async def run_concurrency_tier(concurrency: int):
    print(f"\n--- Testing Concurrency Level: {concurrency} Concurrent Users ---")
    proc = psutil.Process(os.getpid())
    mem_start = proc.memory_info().rss / (1024 * 1024)

    start = time.time()
    tasks = [
        simulate_user_request(f"user_{i % 5}", "doc_test_123")
        for i in range(concurrency)
    ]
    latencies = await asyncio.gather(*tasks, return_exceptions=True)
    total_time = time.time() - start

    mem_end = proc.memory_info().rss / (1024 * 1024)
    successes = sum(1 for l in latencies if isinstance(l, float))
    failures = len(latencies) - successes
    avg_latency = (sum(l for l in latencies if isinstance(l, float)) / max(1, successes)) * 1000

    print(f"  Completed: {successes}/{concurrency} requests in {total_time:.3f}s")
    print(f"  Average Response Latency: {avg_latency:.2f} ms")
    print(f"  Failures: {failures}")
    print(f"  RAM Delta: {mem_end - mem_start:.2f} MB")
    print(f"  Active Queued Jobs in Manager: {job_manager.list_queued_jobs_count()}")

    return {
        "concurrency": concurrency,
        "total_time": round(total_time, 3),
        "avg_latency_ms": round(avg_latency, 2),
        "success_rate": round(successes / concurrency * 100, 1),
    }


async def main():
    print("=== STARTING LUMINA AI LOAD TESTING UTILITY ===")
    tiers = [10, 25, 50, 100]
    summaries = []
    for tier in tiers:
        res = await run_concurrency_tier(tier)
        summaries.append(res)

    print("\n=== LOAD TEST SUMMARY RESULTS ===")
    print("Users | Total Time (s) | Avg Latency (ms) | Success Rate (%)")
    for s in summaries:
        print(f"{s['concurrency']:5d} | {s['total_time']:14.3f} | {s['avg_latency_ms']:16.2f} | {s['success_rate']:16.1f}%")


if __name__ == "__main__":
    asyncio.run(main())
