import logging
from typing import List
from sentence_transformers import CrossEncoder

logger = logging.getLogger(__name__)

# Load lightweight cross-encoder model once at module load time
MODEL_NAME = "cross-encoder/ms-marco-MiniLM-L-6-v2"
logger.info(f"Loading CrossEncoder model '{MODEL_NAME}' for RAG reranking...")
_reranker = CrossEncoder(MODEL_NAME)
logger.info("CrossEncoder model loaded successfully.")

def rerank_chunks(query: str, chunks: List[str], top_k: int = 4) -> List[str]:
    """
    Reranks candidate chunks against query using a CrossEncoder model.
    """
    if not chunks:
        return []

    # Prepare pair input format for CrossEncoder
    pairs = [[query, chunk] for chunk in chunks]
    
    # Predict cross-encoder scores
    scores = _reranker.predict(pairs)

    # Sort chunks by cross-encoder score descending
    scored_chunks = list(zip(chunks, scores))
    scored_chunks.sort(key=lambda x: x[1], reverse=True)

    reranked = [chunk for chunk, _ in scored_chunks[:top_k]]
    logger.info(f"Reranked {len(chunks)} chunks for query '{query}' -> returning top {len(reranked)} chunks.")
    return reranked
