import os
import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_upload_non_pdf_rejected(auth_client: AsyncClient):
    files = {"file": ("test.txt", b"Hello text file content", "text/plain")}
    response = await auth_client.post("/documents/upload", files=files)
    assert response.status_code == 400
    assert "PDF" in response.json()["detail"]

@pytest.mark.asyncio
async def test_upload_oversized_file_rejected(auth_client: AsyncClient):
    # Over 50MB dummy content header check
    big_content = b"0" * (51 * 1024 * 1024)
    files = {"file": ("huge.pdf", big_content, "application/pdf")}
    response = await auth_client.post("/documents/upload", files=files)
    assert response.status_code == 400
    assert "exceeds" in response.json()["detail"].lower()

@pytest.mark.asyncio
async def test_upload_valid_pdf_success(auth_client: AsyncClient):
    fixture_path = os.path.join(os.path.dirname(__file__), "fixtures", "sample.pdf")
    with open(fixture_path, "rb") as f:
        pdf_bytes = f.read()

    files = {"file": ("sample.pdf", pdf_bytes, "application/pdf")}
    response = await auth_client.post("/documents/upload", files=files)
    assert response.status_code == 202
    data = response.json()
    assert data["status"] == "uploaded"
    assert "id" in data

    doc_id = data["id"]
    # Verify retrieving document record
    get_res = await auth_client.get(f"/documents/{doc_id}")
    assert get_res.status_code == 200
    assert get_res.json()["filename"] == "sample.pdf"
