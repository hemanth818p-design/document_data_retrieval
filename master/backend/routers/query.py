from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.retrieval_chain import get_answer

router = APIRouter()


class QueryRequest(BaseModel):
    question: str


@router.post("/")
async def query_documents(request: QueryRequest):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    try:
        result = get_answer(request.question)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing query: {str(e)}")

    return {
        "answer": result["answer"],
        "sources": [
            {
                "content": doc.page_content[:200],
                "metadata": doc.metadata,
            }
            for doc in result.get("source_documents", [])
        ],
    }
