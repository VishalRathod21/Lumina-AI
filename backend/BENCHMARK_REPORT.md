# Lumina AI Production Benchmark Report

Generated at: 2026-07-20 20:32:31

| Course Scale | Chapters | Time (s) | API Calls | Total Tokens | Avg Latency (ms) | Memory Delta (MB) | Est. Cost (USD) |
|---|---|---|---|---|---|---|---|
| Small Course (1 Chapter) | 3 | 0.03s | 4 | 4354 | 0.0ms | 0.36 MB | $0.001507 |
| Medium Course (3 Chapters) | 3 | 0.03s | 9 | 11364 | 0.0ms | 0.01 MB | $0.003925 |
| Large Course (5 Chapters) | 3 | 4.72s | 13 | 16138 | 356.7ms | 53.03 MB | $0.005473 |


## Summary Key Findings
- **Deterministic Heuristics**: Reduced Planner & Critic calls to 0 API requests.
- **Batched Writer**: Reduced chapter lesson generation to 1 LLM call per chapter.
- **Hybrid Cache**: Sub-second execution for repeat generation jobs.
