import re
import fitz  # PyMuPDF
from typing import List, Dict, Any

def extract_text_from_pdf(file_path: str) -> Dict[str, Any]:
    """
    Opens a PDF file using PyMuPDF and extracts text page by page.
    Handles scanned/empty pages gracefully without crashing.
    Raises ValueError if file is corrupted or not a valid PDF.
    """
    try:
        doc = fitz.open(file_path)
    except Exception as e:
        raise ValueError(f"Invalid or corrupted PDF file: {str(e)}")

    if not doc:
        raise ValueError("Could not open PDF file.")

    if doc.is_encrypted:
        if not doc.authenticate(""):
            raise ValueError("PDF is password protected and cannot be extracted.")

    pages_data = []
    full_text_parts = []

    try:
        for page_num in range(len(doc)):
            try:
                page = doc[page_num]
                text = page.get_text("text") or ""
                text = text.strip()
            except Exception:
                text = ""

            pages_data.append({
                "page_number": page_num + 1,
                "text": text
            })
            if text:
                full_text_parts.append(text)
    finally:
        doc.close()

    full_text = "\n\n".join(full_text_parts)
    return {
        "page_count": len(pages_data),
        "full_text": full_text,
        "pages": pages_data
    }

def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 150) -> List[str]:
    """
    Splits text into overlapping word-based chunks respecting sentence boundaries
    where possible instead of cutting mid-sentence.
    """
    if not text or not text.strip():
        return []

    # Split into sentences or paragraph blocks
    sentences = re.split(r'(?<=[.!?])\s+|\n+', text)
    sentences = [s.strip() for s in sentences if s.strip()]

    chunks = []
    current_words: List[str] = []

    for sentence in sentences:
        sentence_words = sentence.split()
        if not sentence_words:
            continue

        # If a single sentence exceeds chunk_size, split by words directly
        if len(sentence_words) > chunk_size:
            if current_words:
                chunks.append(" ".join(current_words))
                current_words = current_words[-overlap:] if overlap < len(current_words) else current_words

            for i in range(0, len(sentence_words), max(1, chunk_size - overlap)):
                sub_words = sentence_words[i:i + chunk_size]
                chunks.append(" ".join(sub_words))
            current_words = []
            continue

        if len(current_words) + len(sentence_words) > chunk_size:
            chunks.append(" ".join(current_words))
            overlap_words = current_words[-overlap:] if overlap < len(current_words) else current_words
            current_words = overlap_words + sentence_words
        else:
            current_words.extend(sentence_words)

    if current_words:
        chunks.append(" ".join(current_words))

    return chunks
