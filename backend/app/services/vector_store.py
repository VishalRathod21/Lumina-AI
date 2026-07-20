import os
import json
import logging
from typing import List, Tuple
import faiss
import numpy as np

from app.services.embedding_service import embed_texts, embed_query
from app.services.bm25_service import build_bm25_index

logger = logging.getLogger(__name__)

def get_index_paths(document_id: str) -> Tuple[str, str, str]:
    """
    Returns (doc_dir, index_file_path, chunks_file_path) for a document.
    Searches inside uploads directory structure.
    """
    base_uploads = os.path.abspath("uploads")

    # Search for user folder or direct document folder
    target_dir = None
    if os.path.exists(base_uploads):
        for root, dirs, _ in os.walk(base_uploads):
            if os.path.basename(root) == document_id:
                target_dir = root
                break

    if not target_dir:
        # Default path under uploads/{document_id}
        target_dir = os.path.join(base_uploads, document_id)

    index_path = os.path.join(target_dir, "faiss.index")
    chunks_path = os.path.join(target_dir, "chunks.json")
    return target_dir, index_path, chunks_path


def build_index(document_id: str, chunks: List[str]) -> None:
    """
    Embeds text chunks, builds a FAISS IndexFlatIP (cosine similarity),
    builds BM25 index, and saves both to disk.
    """
    if not chunks:
        logger.warning(f"No text chunks provided to build vector index for document {document_id}")
        chunks = ["No content available."]

    logger.info(f"Building FAISS vector and BM25 indexes for document {document_id} with {len(chunks)} chunks.")
    embeddings = embed_texts(chunks)

    dimension = embeddings.shape[1] if embeddings.ndim > 1 else 384
    index = faiss.IndexFlatIP(dimension)
    index.add(embeddings)

    target_dir, index_path, chunks_path = get_index_paths(document_id)
    os.makedirs(target_dir, exist_ok=True)

    faiss.write_index(index, index_path)
    with open(chunks_path, "w", encoding="utf-8") as f:
        json.dump(chunks, f, ensure_ascii=False, indent=2)

    # Build BM25 index alongside FAISS index
    try:
        build_bm25_index(document_id, chunks)
    except Exception as e:
        logger.error(f"Failed to build BM25 index alongside FAISS for document {document_id}: {e}")

    logger.info(f"Vector and BM25 indexes successfully built and saved for document {document_id}")


def load_index(document_id: str) -> Tuple[faiss.Index, List[str]]:
    """
    Loads FAISS index and chunk texts from disk for a document.
    Raises FileNotFoundError if index or chunks file is missing.
    """
    _, index_path, chunks_path = get_index_paths(document_id)

    if not os.path.exists(index_path) or not os.path.exists(chunks_path):
        raise FileNotFoundError(f"Vector index for document '{document_id}' has not been built yet.")

    index = faiss.read_index(index_path)
    with open(chunks_path, "r", encoding="utf-8") as f:
        chunks = json.load(f)

    return index, chunks


def search_with_scores(document_id: str, query: str, top_k: int = 4) -> List[Tuple[str, float]]:
    """
    Searches vector index for top_k matching chunks and returns list of (chunk, score) tuples.
    """
    try:
        index, chunks = load_index(document_id)
    except FileNotFoundError:
        return []

    if not chunks:
        return []

    query_vec = embed_query(query)
    k = min(top_k, len(chunks))

    distances, indices = index.search(query_vec, k)
    matched: List[Tuple[str, float]] = []

    for idx, score in zip(indices[0], distances[0]):
        if 0 <= idx < len(chunks):
            matched.append((chunks[idx], float(score)))

    return matched


def search(document_id: str, query: str, top_k: int = 4) -> List[str]:
    """
    Searches vector index for top_k matching chunks for a query string.
    """
    results_with_scores = search_with_scores(document_id, query, top_k)
    return [chunk for chunk, _ in results_with_scores]
