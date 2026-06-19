import { useState, useEffect, useRef } from 'react'
import ChatHistory from './components/ChatHistory'
import Message from './components/Message'
import { uploadFile, queryDocuments } from './services/api'

const STORAGE_KEY = 'doc-retrieval-chats'

function loadChats() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveChats(chats) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chats))
}

function App() {
  const [chats, setChats] = useState(loadChats)
  const [activeChatId, setActiveChatId] = useState(null)
  const [question, setQuestion] = useState('')
  const [isAsking, setIsAsking] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [uploadStatus, setUploadStatus] = useState(null)
  const [uploadStatusType, setUploadStatusType] = useState('')
  const chatEndRef = useRef(null)
  const fileInputRef = useRef(null)

  const activeChat = chats.find((c) => c.id === activeChatId)
  const messages = activeChat?.messages || []

  useEffect(() => {
    saveChats(chats)
  }, [chats])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleNewChat = () => {
    setActiveChatId(null)
  }

  const handleSelectChat = (id) => {
    setActiveChatId(id)
  }

  const handleDeleteChat = (id) => {
    setChats((prev) => prev.filter((c) => c.id !== id))
    if (activeChatId === id) setActiveChatId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!question.trim() || isAsking) return

    const userMessage = { role: 'user', content: question.trim() }
    let chatId = activeChatId

    if (!chatId) {
      chatId = Date.now().toString()
      const newChat = {
        id: chatId,
        title: question.trim().slice(0, 50),
        createdAt: Date.now(),
        messages: [userMessage],
      }
      setChats((prev) => [newChat, ...prev])
      setActiveChatId(chatId)
    } else {
      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId ? { ...c, messages: [...c.messages, userMessage] } : c
        )
      )
    }

    setQuestion('')
    setIsAsking(true)

    try {
      const result = await queryDocuments(question.trim())
      const assistantMessage = {
        role: 'assistant',
        content: result.answer,
        sources: result.sources || [],
      }
      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? { ...c, messages: [...c.messages, assistantMessage] }
            : c
        )
      )
    } catch (error) {
      const errorMessage = {
        role: 'assistant',
        content:
          error.response?.data?.detail ||
          'Error querying documents. Make sure you have uploaded documents first.',
        sources: [],
      }
      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? { ...c, messages: [...c.messages, errorMessage] }
            : c
        )
      )
    } finally {
      setIsAsking(false)
    }
  }

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploadStatus('Uploading and indexing...')
    setUploadStatusType('loading')

    try {
      const response = await uploadFile(file)
      setUploadStatus(
        `"${response.filename}" indexed successfully (${response.chunks_count} chunks)`
      )
      setUploadStatusType('success')
    } catch (error) {
      setUploadStatus(
        error.response?.data?.detail || 'Upload failed. Please try again.'
      )
      setUploadStatusType('error')
    }

    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="app-layout">
      <ChatHistory
        chats={chats}
        activeChat={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
      />

      <div className="main-content">
        <header className="app-header">
          <h1>Document Retrieval Assistant</h1>
          <div className="header-actions">
            <button className="upload-btn" onClick={() => setShowUpload(true)}>
              Upload Document
            </button>
          </div>
        </header>

        <div className="chat-area">
          {messages.length === 0 && !isAsking ? (
            <div className="welcome-message">
              <h2>Welcome</h2>
              <p>
                Upload a document and ask questions about its contents. Your
                conversations are saved automatically.
              </p>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => (
                <Message key={idx} message={msg} />
              ))}
              {isAsking && (
                <div className="message assistant">
                  <div className="message-avatar">AI</div>
                  <div className="message-content">
                    <div className="typing-indicator">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </>
          )}
        </div>

        <div className="input-area">
          <form className="query-form" onSubmit={handleSubmit}>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question about your documents..."
              disabled={isAsking}
            />
            <button type="submit" disabled={isAsking || !question.trim()}>
              {isAsking ? '...' : 'Send'}
            </button>
          </form>
        </div>
      </div>

      {showUpload && (
        <div className="upload-overlay" onClick={() => setShowUpload(false)}>
          <div className="upload-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Upload Document</h3>
            <div
              className="upload-dropzone"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleUpload}
                accept=".pdf,.csv,.docx,.txt,.png,.jpg,.jpeg"
              />
              <p>Click to select a file</p>
              <span className="formats">
                Supported: PDF, CSV, DOCX, TXT, PNG, JPG
              </span>
            </div>
            {uploadStatus && (
              <div className={`upload-status ${uploadStatusType}`}>
                {uploadStatus}
              </div>
            )}
            <div className="upload-modal-actions">
              <button onClick={() => setShowUpload(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
