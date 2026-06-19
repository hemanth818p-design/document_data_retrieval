from langchain_community.document_loaders import (
    PyPDFLoader,
    CSVLoader,
    Docx2txtLoader,
    TextLoader,
    UnstructuredImageLoader,
)


LOADER_MAP = {
    "pdf": PyPDFLoader,
    "csv": CSVLoader,
    "docx": Docx2txtLoader,
    "txt": TextLoader,
    "png": UnstructuredImageLoader,
    "jpg": UnstructuredImageLoader,
    "jpeg": UnstructuredImageLoader,
}


def load_document(file_path: str):
    ext = file_path.rsplit(".", 1)[-1].lower()
    loader_cls = LOADER_MAP.get(ext)
    if not loader_cls:
        raise ValueError(f"Unsupported file type: .{ext}")
    loader = loader_cls(file_path)
    return loader.load()

    return documents
