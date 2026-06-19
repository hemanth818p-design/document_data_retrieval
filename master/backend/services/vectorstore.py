import os

from dotenv import load_dotenv
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

load_dotenv()

VECTORSTORE_PATH = "vectorstore_index"

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200,
)

embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2",
)


def get_vectorstore():
    if os.path.exists(VECTORSTORE_PATH):
        return FAISS.load_local(
            VECTORSTORE_PATH, embeddings, allow_dangerous_deserialization=True
        )
    return None


def add_documents_to_store(documents) -> int:
    chunks = text_splitter.split_documents(documents)

    existing_store = get_vectorstore()
    if existing_store:
        existing_store.add_documents(chunks)
        existing_store.save_local(VECTORSTORE_PATH)
    else:
        vectorstore = FAISS.from_documents(chunks, embeddings)
        vectorstore.save_local(VECTORSTORE_PATH)

    return len(chunks)


def get_retriever(k: int = 5):
    vectorstore = get_vectorstore()
    if not vectorstore:
        raise ValueError("No documents have been indexed yet. Please upload documents first.")
    return vectorstore.as_retriever(search_kwargs={"k": k})
