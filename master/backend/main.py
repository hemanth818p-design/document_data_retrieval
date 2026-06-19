from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from routers import upload, query

load_dotenv()

app = FastAPI(title="Document Data Retrieval API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/upload", tags=["Upload"])
app.include_router(query.router, prefix="/query", tags=["Query"])


@app.get("/")
async def root():
    return {"message": "Document Data Retrieval API is running"}


@app.get("/documents")
async def list_documents():
    import os

    data_dir = "data"
    if not os.path.exists(data_dir):
        return []
    files = []
    for f in os.listdir(data_dir):
        filepath = os.path.join(data_dir, f)
        if os.path.isfile(filepath):
            files.append({
                "filename": f,
                "size": os.path.getsize(filepath),
            })
    return files


@app.delete("/documents/{filename}")
async def delete_document(filename: str):
    import os

    filepath = os.path.join("data", filename)
    if os.path.exists(filepath):
        os.remove(filepath)
        return {"status": "deleted", "filename": filename}
    return {"status": "not_found", "filename": filename}
