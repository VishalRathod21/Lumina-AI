import numpy as np
from typing import List
from sentence_transformers import SentenceTransformer

# Load model once at module level
model = SentenceTransformer("all-MiniLM-L6-v2")

def embed_texts(texts: List[str]) -> np.ndarray:
    """
    Encodes a list of text strings into normalized float32 embeddings.
    """
    if not texts:
        return np.empty((0, 384), dtype=np.float32)
    embeddings = model.encode(texts, convert_to_numpy=True, normalize_embeddings=True)
    return np.asarray(embeddings, dtype=np.float32)

def embed_query(query: str) -> np.ndarray:
    """
    Encodes a single query string into a normalized 2D float32 embedding vector.
    """
    if not query or not query.strip():
        return np.zeros((1, 384), dtype=np.float32)
    embeddings = model.encode([query], convert_to_numpy=True, normalize_embeddings=True)
    return np.asarray(embeddings, dtype=np.float32)
