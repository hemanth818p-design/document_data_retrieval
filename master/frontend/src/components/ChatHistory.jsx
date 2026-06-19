import { useState } from 'react'

function ChatHistory({ chats, activeChat, onSelectChat, onNewChat, onDeleteChat }) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Chat History</h2>
        <button className="new-chat-btn" onClick={onNewChat}>
          + New
        </button>
      </div>
      <div className="chat-list">
        {chats.length === 0 ? (
          <div className="no-chats">
            No conversations yet.<br />Upload a document and start asking questions.
          </div>
        ) : (
          chats.map((chat) => (
            <div
              key={chat.id}
              className={`chat-list-item ${activeChat === chat.id ? 'active' : ''}`}
              onClick={() => onSelectChat(chat.id)}
            >
              <div>
                <div className="chat-title">{chat.title}</div>
                <div className="chat-date">{formatDate(chat.createdAt)}</div>
              </div>
              <button
                className="delete-chat-btn"
                onClick={(e) => {
                  e.stopPropagation()
                  onDeleteChat(chat.id)
                }}
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function formatDate(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date

  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default ChatHistory
