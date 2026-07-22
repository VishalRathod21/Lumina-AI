import os
import re
import uuid
import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.api.deps import get_current_user
from app.core.database import get_db, SessionLocal
from app.models.user import User
from app.models.document import Document
from app.schemas.document import DocumentResponse, DocumentUploadResponse
from app.services.pdf_service import extract_text_from_pdf, chunk_text
from app.services.vector_store import build_index

logger = logging.getLogger(__name__)

router = APIRouter()

MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB


def build_document_index(document_id: str, document_text: str) -> None:
    """
    Chunks document text and builds the FAISS vector store index.
    """
    chunks = chunk_text(document_text, chunk_size=1000, overlap=150)
    build_index(document_id, chunks)


async def process_pdf_background(document_id: str, file_path: str):
    """
    Periodic & Async Safe Design Note:
    Instantiates a fresh AsyncSession (via SessionLocal()) to update document status,
    save extracted text, and build vector store index after upload response is sent.
    """
    async with SessionLocal() as db:
        try:
            logger.info(f"Starting background PDF text extraction for document {document_id}")
            result = await db.execute(select(Document).where(Document.id == document_id))
            document = result.scalars().first()
            if not document:
                logger.error(f"Document {document_id} not found in background task.")
                return

            document.status = "processing"
            await db.commit()

            # Extract text from PDF file
            extracted_data = extract_text_from_pdf(file_path)

            document.page_count = extracted_data["page_count"]
            document.extracted_text = extracted_data["full_text"]
            document.status = "ready"
            await db.commit()
            logger.info(f"Successfully extracted text for document {document_id}: {document.page_count} pages.")

            # Build FAISS vector store index for RAG
            logger.info(f"Building FAISS vector index for document {document_id}...")
            build_document_index(document_id, extracted_data["full_text"])
            logger.info(f"FAISS index built successfully for document {document_id}.")

        except Exception as e:
            logger.exception(f"Failed to process PDF text extraction for document {document_id}: {str(e)}")
            try:
                result = await db.execute(select(Document).where(Document.id == document_id))
                document = result.scalars().first()
                if document:
                    document.status = "failed"
                    await db.commit()
            except Exception as rollback_err:
                logger.error(f"Failed to update status to failed for document {document_id}: {str(rollback_err)}")


@router.post("/upload", response_model=DocumentUploadResponse, status_code=status.HTTP_202_ACCEPTED)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if file.content_type != "application/pdf" and not (file.filename and file.filename.lower().endswith(".pdf")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Only PDF files ('application/pdf') are allowed."
        )

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds maximum allowed limit of 50MB."
        )
    if len(contents) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded PDF file is empty."
        )

    uploads_base = os.path.abspath("uploads")
    user_upload_dir = os.path.join(uploads_base, str(current_user.id))
    os.makedirs(user_upload_dir, exist_ok=True)

    doc_id = str(uuid.uuid4())
    original_name = file.filename if file.filename else "document.pdf"
    
    # 1. Strip directory components (prevents path traversal)
    clean_name = os.path.basename(original_name)
    base, ext = os.path.splitext(clean_name)
    
    # 2. Restrict base filename characters to alphanumeric, dash, and underscore
    safe_base = re.sub(r'[^a-zA-Z0-9_-]', '', base.replace(" ", "_"))
    if not safe_base:
        safe_base = "document"
    
    safe_filename = f"{safe_base}.pdf"
    saved_filename = f"{doc_id}_{safe_filename}"
    file_path = os.path.abspath(os.path.join(user_upload_dir, saved_filename))

    # 3. Guarantee destination is strictly inside user_upload_dir
    if not file_path.startswith(os.path.abspath(user_upload_dir) + os.sep):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file path sequence detected in uploaded filename."
        )

    with open(file_path, "wb") as f:
        f.write(contents)

    doc_record = Document(
        id=doc_id,
        user_id=current_user.id,
        filename=original_name,
        file_path=file_path,
        page_count=0,
        extracted_text=None,
        status="uploaded"
    )
    db.add(doc_record)
    await db.commit()
    await db.refresh(doc_record)

    background_tasks.add_task(process_pdf_background, doc_id, file_path)

    return DocumentUploadResponse(
        id=doc_id,
        filename=original_name,
        status="uploaded",
        message="PDF uploaded successfully. Extraction and indexing in progress."
    )


@router.get("/", response_model=List[DocumentResponse])
async def list_documents(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Document)
        .where(Document.user_id == current_user.id)
        .order_by(Document.created_at.desc())
    )
    documents = result.scalars().all()
    return documents


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Document)
        .where(Document.id == document_id, Document.user_id == current_user.id)
    )
    document = result.scalars().first()
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found or access denied."
        )
    return document


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Document)
        .where(Document.id == document_id, Document.user_id == current_user.id)
    )
    document = result.scalars().first()
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found or access denied."
        )

    if document.file_path and os.path.exists(document.file_path):
        try:
            os.remove(document.file_path)
        except Exception as e:
            logger.warning(f"Could not remove file at {document.file_path}: {str(e)}")

    await db.delete(document)
    await db.commit()
    return None
