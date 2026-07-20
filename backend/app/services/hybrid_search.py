import logging
from typing import List, Tuple, Dict
from uuid import UUID

from app.services.vector_store import search_with_scores
from app.services.bm25_service import search_bm25

logger = logging.getLogger(__name__)

def reciprocal_rank_fusion(
    semantic_results: List[Tuple[str, float]],
    bm25_results: List[Tuple[str, float]],
    k: int = 60
) -> List[Tuple[str, float]]:
    """
    Combines semantic and keyword search results using Reciprocal Rank Fusion (RRF).
    score(chunk) = sum(1 / (k + rank_i))
    """
    fusion_scores: Dict[str, float] = {}

    # Rank semantic results
    sorted_semantic = sorted(semantic_results, key=lambda x: x[1], reverse=True)
    for rank, (chunk, _) in enumerate(sorted_semantic):
        fusion_scores[chunk] = fusion_scores.get(chunk, 0.0) + (1.0 / (k + (rank + 1)))

    # Rank BM25 results
    sorted_bm25 = sorted(bm25_results, key=lambda x: x[1], reverse=True)
    for rank, (chunk, _) in enumerate(sorted_bm25):
        fusion_scores[chunk] = fusion_scores.get(chunk, 0.0) + (1.0 / (k + (rank + 1)))

    # Sort combined results by fusion score descending
    fused_results = sorted(fusion_scores.items(), key=lambda x: x[1], reverse=True)
    return fused_results

def hybrid_search(document_id: str | UUID, query: str, top_k: int = 6) -> List[str]:
    """
    Executes hybrid search (semantic vector + BM25 keyword search) and fuses results with RRF.
    """
    doc_id_str = str(document_id)

    # 1. Fetch top candidates from both search mechanisms
    semantic_candidates = search_with_scores(doc_id_str, query, top_k=10)
    bm25_candidates = search_bm25(doc_id_str, query, top_k=10)

    # 2. Perform Reciprocal Rank Fusion
    fused = reciprocal_rank_fusion(semantic_candidates, bm25_candidates, k=60)

    logger.info(
        f"Hybrid Search for doc '{doc_id_str}' ('{query}'): "
        f"{len(semantic_candidates)} semantic + {len(bm25_candidates)} BM25 -> {len(fused)} fused chunks"
    )

    top_chunks = [chunk for chunk, _ in fused[:top_k]]
    return top_chunks
