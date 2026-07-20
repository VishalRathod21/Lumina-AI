import os
import pickle
import logging
from typing import List, Tuple
from uuid import UUID
from rank_bm25 import BM25Okapi

logger = logging.getLogger(__name__)

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")

def _tokenize(text: str) -> List[str]:
    return text.lower().split()

def build_bm25_index(document_id: str | UUID, chunks: List[str]) -> None:
    """
    Builds a BM25Okapi index for document chunks and saves index + raw chunks to disk.
    """
    doc_id_str = str(document_id)
    doc_dir = os.path.join(UPLOAD_DIR, doc_id_str)
    os.makedirs(doc_dir, exist_ok=True)
    
    tokenized_corpus = [_tokenize(chunk) for chunk in chunks]
    bm25 = BM25Okapi(tokenized_corpus)

    bm25_path = os.path.join(doc_dir, "bm25.pkl")
    with open(bm25_path, "wb") as f:
        pickle.dump({"index": bm25, "chunks": chunks}, f)

    logger.info(f"Built and saved BM25 index with {len(chunks)} chunks to {bm25_path}")

def load_bm25_index(document_id: str | UUID) -> Tuple[BM25Okapi, List[str]]:
    """
    Loads BM25 index and raw chunks from disk.
    """
    doc_id_str = str(document_id)
    bm25_path = os.path.join(UPLOAD_DIR, doc_id_str, "bm25.pkl")

    if not os.path.exists(bm25_path):
        raise FileNotFoundError(f"BM25 index file not found at {bm25_path}")

    with open(bm25_path, "rb") as f:
        data = pickle.load(f)
        return data["index"], data["chunks"]

def search_bm25(document_id: str | UUID, query: str, top_k: int = 8) -> List[Tuple[str, float]]:
    """
    Searches the BM25 index for top_k relevant chunks and scores.
    """
    try:
        bm25, chunks = load_bm25_index(document_id)
    except FileNotFoundError as e:
        logger.warning(f"search_bm25 index missing: {e}")
        return []

    tokenized_query = _tokenize(query)
    scores = bm25.get_scores(tokenized_query)

    # Pair chunks with scores and sort descending
    chunk_scores = list(zip(chunks, scores))
    chunk_scores.sort(key=lambda x: x[1], reverse=True)

    return chunk_scores[:top_k]
