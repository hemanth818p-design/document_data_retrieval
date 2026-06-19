import os
import shutil

from fastapi import APIRouter, UploadFile, File, HTTPException

from services.file_parser import load_document
from services.vectorstore import add_documents_to_store

router = APIRouter()

UPLOAD_DIR = "data"


@router.post("/")
async def upload_file(file: UploadFile = File(...)):
    os.makedirs(UPLOAD_DIR, exist_ok=True)

    allowed_extensions = {"pdf", "csv", "docx", "txt", "png", "jpg", "jpeg"}
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: .{ext}. Allowed: {allowed_extensions}",
        )

    save_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(save_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    try:
        documents = load_document(save_path)
        chunks_count = add_documents_to_store(documents)
    except Exception as e:
        os.remove(save_path)
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")

    return {
        "filename": file.filename,
        "status": "indexed",
        "chunks_count": chunks_count,
    }
