# Document Data Retrieval using LangChain

A full-stack application for retrieving and querying data from multi-format documents using **ReactJS**, **FastAPI**, and **LangChain**.

Upload documents (PDF, CSV, DOCX, TXT, Images) and ask natural language questions — the system retrieves relevant information and generates accurate answers using AI. Conversations are persisted in chat history for easy review.

---

## Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                        PRESENTATION LAYER                           │
│                         (ReactJS + Vite)                            │
│                                                                    │
│  Chat Interface  │  Chat History  │  Upload Modal  │  Source View  │
└────────────────────────────┬───────────────────────────────────────┘
                             │ HTTP (REST API)
┌────────────────────────────▼───────────────────────────────────────┐
│                          API LAYER                                  │
│                          (FastAPI)                                  │
│                                                                    │
│   POST /upload  │  POST /query  │  GET /documents  │  DELETE /doc  │
└────────────────────────────┬───────────────────────────────────────┘
                             │
┌────────────────────────────▼───────────────────────────────────────┐
│                       PROCESSING LAYER                              │
│                        (LangChain)                                  │
│                                                                    │
│   Document Loaders  │  Text Splitter  │  Embedding Generation      │
└────────────────────────────┬───────────────────────────────────────┘
                             │
┌────────────────────────────▼───────────────────────────────────────┐
│                        STORAGE LAYER                                │
│                                                                    │
│   File System (raw files)  │  FAISS Vector Store  │  localStorage  │
└────────────────────────────┬───────────────────────────────────────┘
                             │
┌────────────────────────────▼───────────────────────────────────────┐
│                      INTELLIGENCE LAYER                             │
│                                                                    │
│   Retriever  │  LLM (Azure OpenAI GPT-4o)  │  RetrievalQA Chain   │
└────────────────────────────────────────────────────────────────────┘
```

---

## Layer Responsibilities

| Layer | Technology | Responsibility |
|-------|-----------|----------------|
| **Presentation** | ReactJS, Vite | Chat UI, file upload modal, chat history sidebar, source viewer |
| **API** | FastAPI, Uvicorn | Request routing, validation, CORS, error handling |
| **Processing** | LangChain | File parsing, text chunking, embedding generation |
| **Storage** | FAISS, File System, localStorage | Persists files, vector embeddings, and chat history |
| **Intelligence** | Azure OpenAI GPT-4o, HuggingFace | Retrieves relevant chunks and generates answers |

---

## Supported File Types

| Format | Loader | Description |
|--------|--------|-------------|
| PDF | PyPDFLoader | Extracts text from PDF documents |
| CSV | CSVLoader | Parses tabular CSV data |
| DOCX | Docx2txtLoader | Reads Microsoft Word documents |
| TXT | TextLoader | Plain text files |
| PNG/JPG | UnstructuredImageLoader | OCR-based text extraction from images |

---

## Project Structure

```
Document_Data_Retrieval_using_LangChain/
│
├── .gitignore
├── README.md
│
├── backend/
│   ├── main.py                    # FastAPI application entry point
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── upload.py              # File upload endpoints
│   │   └── query.py              # Query/retrieval endpoints
│   ├── services/
│   │   ├── __init__.py
│   │   ├── file_parser.py        # Multi-format document parsing
│   │   ├── vectorstore.py        # Vector store (FAISS + HuggingFace embeddings)
│   │   └── retrieval_chain.py    # LangChain RetrievalQA chain (Azure OpenAI)
│   ├── requirements.txt          # Python dependencies
│   ├── .env.example              # Environment variable template
│   └── .env                      # Your API keys (not committed)
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx              # React entry point
│       ├── App.jsx               # Main app with chat logic & localStorage
│       ├── index.css             # Professional dark theme styles
│       ├── components/
│       │   ├── ChatHistory.jsx   # Sidebar with saved conversations
│       │   └── Message.jsx       # Chat message with source toggle
│       └── services/
│           └── api.js            # Axios API client
│
└── data/                          # Uploaded documents (gitignored)
    └── .gitkeep
```

---

## Installation & Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- Azure OpenAI API Key (for LLM answers)

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt
pip install langchain-huggingface sentence-transformers

# Configure environment variables
cp .env.example .env
# Edit .env with your Azure OpenAI credentials

# Run the server
uvicorn main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The React app runs at `http://localhost:5173` and the API at `http://localhost:8000`.

---

## API Endpoints

| Method | Endpoint | Request Body | Response |
|--------|----------|-------------|----------|
| `POST` | `/upload` | `multipart/form-data` (file) | `{ filename, status, chunks_count }` |
| `POST` | `/query` | `{ "question": "..." }` | `{ answer, sources: [...] }` |
| `GET` | `/documents` | — | `[{ filename, uploaded_at, chunks }]` |
| `DELETE` | `/documents/{filename}` | — | `{ status: "deleted" }` |

---

## Dependencies

### Backend (requirements.txt)

```
fastapi
uvicorn
python-multipart
langchain
langchain-openai
langchain-community
langchain-huggingface
sentence-transformers
faiss-cpu
pypdf
docx2txt
python-dotenv
```

### Frontend (package.json)

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "axios": "^1.7.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.0",
    "vite": "^5.4.0"
  }
}
```

---

## How It Works

### Phase 1 — Document Ingestion

1. User uploads a file via the upload modal in the React UI
2. FastAPI saves the file to `data/` directory
3. LangChain selects the appropriate **Document Loader** based on file extension
4. Document text is split into **1000-character chunks** (200-char overlap)
5. Each chunk is converted into a **vector embedding** using HuggingFace `all-MiniLM-L6-v2` (runs locally, free)
6. Vectors are stored in a **FAISS vector store** for fast similarity search

### Phase 2 — Question Answering

1. User types a natural language question in the chat interface
2. The question is converted into a vector embedding (local HuggingFace model)
3. **FAISS retriever** finds the top-5 most similar document chunks
4. Retrieved chunks + question are sent to **Azure OpenAI GPT-4o**
5. LLM generates a contextual answer based only on the retrieved content
6. Answer + source references are returned and displayed in the chat
7. Conversation is automatically saved to **localStorage** for future review

---

## Configuration

### Environment Variables (.env)

```env
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com   # Azure OpenAI endpoint
AZURE_OPENAI_API_KEY=your-api-key-here                         # Azure OpenAI API key
AZURE_OPENAI_DEPLOYMENT=gpt-4o                                 # Chat model deployment name
AZURE_OPENAI_API_VERSION=2025-01-01-preview                    # API version
```

> **Note:** Embeddings use HuggingFace `all-MiniLM-L6-v2` locally — no API key needed for embeddings.

---

## Usage

1. Start both backend and frontend servers
2. Open `http://localhost:5173` in your browser
3. Click **Upload Document** and select a text-based PDF, CSV, DOCX, or TXT file
4. Wait for the "indexed successfully" confirmation
5. Type a question in the chat input and press **Send**
6. View the AI-generated answer with expandable source references
7. Start a new conversation with **+ New** or review past chats from the sidebar

---

## Features

- **Chat-style interface** with dark professional theme
- **Chat history** saved in localStorage — survives page refreshes
- **Source references** with expandable toggle per answer
- **Modal file upload** with status feedback
- **Multi-format support** for PDF, CSV, DOCX, TXT, and images
- **Free local embeddings** via HuggingFace (no embedding API costs)
- **Azure OpenAI integration** for high-quality answer generation

---

## Tech Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Frontend | ReactJS + Vite | Chat UI with dark theme |
| Backend | FastAPI + Uvicorn | REST API server |
| AI Framework | LangChain | Document processing & retrieval orchestration |
| LLM | Azure OpenAI GPT-4o | Answer generation |
| Embeddings | HuggingFace all-MiniLM-L6-v2 | Free local text vectorization |
| Vector DB | FAISS | Similarity search |
| Chat Storage | localStorage | Persistent conversation history |
| File Parsing | PyPDF, docx2txt | Multi-format document loading |

---

## License

MIT
