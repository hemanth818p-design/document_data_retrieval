import { useState } from 'react'

function Message({ message }) {
  const [showSources, setShowSources] = useState(false)

  return (
    <div className={`message ${message.role}`}>
      <div className="message-avatar">
        {message.role === 'user' ? 'U' : 'AI'}
      </div>
      <div className="message-content">
        {message.content}
        {message.sources && message.sources.length > 0 && (
          <div className="sources-toggle">
            <button onClick={() => setShowSources(!showSources)}>
              {showSources ? 'Hide' : 'Show'} sources ({message.sources.length})
            </button>
            {showSources && (
              <div className="sources-list">
                {message.sources.map((source, idx) => (
                  <div key={idx} className="source-item">
                    <div>{source.content}...</div>
                    {source.metadata && (
                      <div className="source-meta">
                        {source.metadata.source && `File: ${source.metadata.source}`}
                        {source.metadata.page !== undefined &&
                          ` | Page: ${source.metadata.page + 1}`}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Message
