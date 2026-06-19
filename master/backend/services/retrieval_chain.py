import os

from langchain_openai import AzureChatOpenAI
from langchain_classic.chains import RetrievalQA

from services.vectorstore import get_retriever


def get_answer(question: str) -> dict:
    retriever = get_retriever(k=5)

    llm = AzureChatOpenAI(
        azure_deployment=os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4o"),
        azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
        api_key=os.getenv("AZURE_OPENAI_API_KEY"),
        api_version=os.getenv("AZURE_OPENAI_API_VERSION", "2025-01-01-preview"),
        temperature=0,
    )

    chain = RetrievalQA.from_chain_type(
        llm=llm,
        chain_type="stuff",
        retriever=retriever,
        return_source_documents=True,
    )

    result = chain.invoke({"query": question})

    return {
        "answer": result["result"],
        "source_documents": result.get("source_documents", []),
    }
