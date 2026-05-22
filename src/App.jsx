import { useState, useRef, useEffect } from 'react'
import './App.css'

const API_KEY_STORAGE = 'mimo_api_key'

function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE) || '')
  const [showSettings, setShowSettings] = useState(false)
  const [activeTab, setActiveTab] = useState('chat')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [codeInput, setCodeInput] = useState('')
  const [toolResult, setToolResult] = useState('')
  const [targetLang, setTargetLang] = useState('python')
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const saveApiKey = (key) => {
    setApiKey(key)
    localStorage.setItem(API_KEY_STORAGE, key)
    setShowSettings(false)
  }

  const callMiMo = async (systemPrompt, userPrompt) => {
    if (!apiKey) {
      setShowSettings(true)
      throw new Error('Please set your MiMo API key first')
    }

    const res = await fetch('https://api.xiaomimimo.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'MiMo-V2.5-Pro',
        messages: [
          { role: 'system', content: systemPrompt },
          ...(Array.isArray(userPrompt) ? userPrompt : [{ role: 'user', content: userPrompt }]),
        ],
        temperature: 0.7,
      }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error?.message || `API error: ${res.status}`)
    }

    const data = await res.json()
    return data.choices[0].message.content
  }

  // Chat
  const sendChat = async () => {
    if (!input.trim() || loading) return
    const userMsg = { role: 'user', content: input }
    const newMsgs = [...messages, userMsg]
    setMessages(newMsgs)
    setInput('')
    setLoading(true)
    try {
      const reply = await callMiMo(
        'You are MiMo DevTools AI, an expert programming assistant. Help developers with coding questions, debugging, architecture, and best practices. Be concise but thorough. Use code blocks with language tags.',
        newMsgs
      )
      setMessages([...newMsgs, { role: 'assistant', content: reply }])
    } catch (err) {
      setMessages([...newMsgs, { role: 'assistant', content: `❌ ${err.message}` }])
    }
    setLoading(false)
  }

  // Tools
  const runTool = async (tool) => {
    if (!codeInput.trim() || loading) return
    setLoading(true)
    setToolResult('')

    const prompts = {
      explain: {
        system: 'You are a code explanation expert. Explain the given code clearly, covering: 1) What it does (overview), 2) How it works (step by step), 3) Key concepts used. Use simple language. Format with markdown.',
        user: `Explain this code:\n\n\`\`\`\n${codeInput}\n\`\`\``
      },
      bugs: {
        system: 'You are a senior code reviewer and bug hunter. Analyze the code for: 1) Bugs and errors, 2) Security vulnerabilities, 3) Performance issues, 4) Edge cases not handled. Rate severity (Critical/High/Medium/Low). Suggest fixes with code.',
        user: `Find bugs and issues in this code:\n\n\`\`\`\n${codeInput}\n\`\`\``
      },
      docs: {
        system: 'You are a documentation expert. Generate comprehensive documentation for the given code including: 1) Overview/description, 2) Parameters/arguments, 3) Return values, 4) Usage examples, 5) Notes/caveats. Use JSDoc/docstring format appropriate for the language.',
        user: `Generate documentation for this code:\n\n\`\`\`\n${codeInput}\n\`\`\``
      },
      convert: {
        system: `You are a code translation expert. Convert the given code to ${targetLang}. Maintain the same logic and functionality. Use idiomatic patterns of the target language. Add comments explaining any significant differences.`,
        user: `Convert this code to ${targetLang}:\n\n\`\`\`\n${codeInput}\n\`\`\``
      },
      optimize: {
        system: 'You are a performance optimization expert. Analyze the code and: 1) Identify performance bottlenecks, 2) Suggest optimizations with explanations, 3) Provide the optimized version. Consider time complexity, space complexity, and best practices.',
        user: `Optimize this code:\n\n\`\`\`\n${codeInput}\n\`\`\``
      },
      generate: {
        system: 'You are an expert programmer. Generate clean, production-ready code based on the description. Include: 1) The complete implementation, 2) Brief comments, 3) Example usage. Choose the most appropriate language unless specified.',
        user: codeInput
      },
      tests: {
        system: 'You are a testing expert. Generate comprehensive unit tests for the given code. Cover: 1) Happy path, 2) Edge cases, 3) Error cases. Use the appropriate testing framework for the language (Jest, pytest, JUnit, etc.).',
        user: `Generate unit tests for this code:\n\n\`\`\`\n${codeInput}\n\`\`\``
      },
    }

    try {
      const { system, user } = prompts[tool]
      const result = await callMiMo(system, user)
      setToolResult(result)
    } catch (err) {
      setToolResult(`❌ ${err.message}`)
    }
    setLoading(false)
  }

  return (
    <div className="app">
      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>⚙️ API Settings</h2>
            <p className="modal-desc">Enter your Xiaomi MiMo API key from <a href="https://platform.xiaomimimo.com" target="_blank">platform.xiaomimimo.com</a></p>
            <input
              type="password"
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="Enter MiMo API key..."
              className="modal-input"
            />
            <div className="modal-actions">
              <button onClick={() => setShowSettings(false)} className="btn-secondary">Cancel</button>
              <button onClick={() => saveApiKey(apiKey)} className="btn-primary">Save</button>
            </div>
          </div>
        </div>
      )}

      <header className="header">
        <div className="header-left">
          <h1>⚡ MiMo DevTools</h1>
          <span className="badge">Powered by MiMo-V2.5-Pro</span>
        </div>
        <button className="settings-btn" onClick={() => setShowSettings(true)}>
          {apiKey ? '🔑' : '⚙️ Set API Key'}
        </button>
      </header>

      <nav className="tabs">
        {[
          ['chat', '💬 Dev Chat'],
          ['explain', '🧠 Explain'],
          ['bugs', '🐛 Bug Finder'],
          ['docs', '📝 Docs Gen'],
          ['convert', '🔄 Convert'],
          ['optimize', '🚀 Optimize'],
          ['generate', '✨ Generate'],
          ['tests', '🧪 Tests'],
        ].map(([key, label]) => (
          <button key={key} className={activeTab === key ? 'active' : ''} onClick={() => setActiveTab(key)}>
            {label}
          </button>
        ))}
      </nav>

      <main className="main">
        {activeTab === 'chat' ? (
          <div className="chat-container">
            <div className="messages">
              {messages.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">💬</div>
                  <h3>Dev Chat</h3>
                  <p>Ask anything about coding, architecture, debugging...</p>
                  <div className="suggestions">
                    <button onClick={() => setInput('How do I implement JWT auth in Express?')}>JWT auth in Express</button>
                    <button onClick={() => setInput('Explain React useEffect cleanup')}>useEffect cleanup</button>
                    <button onClick={() => setInput('Best practices for REST API design')}>REST API design</button>
                    <button onClick={() => setInput('How to optimize SQL queries?')}>Optimize SQL</button>
                  </div>
                </div>
              )}
              {messages.map((msg, i) => (
                <div key={i} className={`message ${msg.role}`}>
                  <span className="avatar">{msg.role === 'user' ? '👤' : '⚡'}</span>
                  <div className="bubble">
                    <pre>{msg.content}</pre>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="message assistant">
                  <span className="avatar">⚡</span>
                  <div className="bubble typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div className="chat-input">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendChat()}
                placeholder="Ask a coding question..."
                disabled={loading}
              />
              <button onClick={sendChat} disabled={loading || !input.trim()}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 2L11 13"/><path d="M22 2L15 22L11 13L2 9L22 2Z"/></svg>
              </button>
            </div>
          </div>
        ) : (
          <div className="tool-container">
            <div className="tool-header">
              <h2>
                {activeTab === 'explain' && '🧠 Code Explainer'}
                {activeTab === 'bugs' && '🐛 Bug Finder'}
                {activeTab === 'docs' && '📝 Documentation Generator'}
                {activeTab === 'convert' && '🔄 Code Converter'}
                {activeTab === 'optimize' && '🚀 Code Optimizer'}
                {activeTab === 'generate' && '✨ Code Generator'}
                {activeTab === 'tests' && '🧪 Test Generator'}
              </h2>
              <p className="tool-desc">
                {activeTab === 'explain' && 'Paste code and get a clear explanation of how it works'}
                {activeTab === 'bugs' && 'Find bugs, security issues, and potential problems'}
                {activeTab === 'docs' && 'Auto-generate documentation for your code'}
                {activeTab === 'convert' && 'Convert code between programming languages'}
                {activeTab === 'optimize' && 'Get performance optimization suggestions'}
                {activeTab === 'generate' && 'Describe what you need and get production-ready code'}
                {activeTab === 'tests' && 'Generate comprehensive unit tests for your code'}
              </p>
            </div>

            {activeTab === 'convert' && (
              <div className="convert-options">
                <label>Target Language:</label>
                <select value={targetLang} onChange={e => setTargetLang(e.target.value)}>
                  {['python', 'javascript', 'typescript', 'java', 'go', 'rust', 'c++', 'c#', 'ruby', 'php', 'swift', 'kotlin'].map(l => (
                    <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
                  ))}
                </select>
              </div>
            )}

            <textarea
              className="code-input"
              value={codeInput}
              onChange={e => setCodeInput(e.target.value)}
              placeholder={activeTab === 'generate' ? 'Describe what code you want to generate...\n\nExample: "A Python function that validates email addresses using regex, handles edge cases, and returns a boolean"' : 'Paste your code here...'}
              spellCheck={false}
            />

            <button className="run-btn" onClick={() => runTool(activeTab)} disabled={loading || !codeInput.trim()}>
              {loading ? '⏳ Processing...' : `Run ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}`}
            </button>

            {toolResult && (
              <div className="result-box">
                <div className="result-header">
                  <span>Result</span>
                  <button onClick={() => navigator.clipboard.writeText(toolResult)}>📋 Copy</button>
                </div>
                <pre className="result-content">{toolResult}</pre>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Built with <a href="https://platform.xiaomimimo.com" target="_blank">Xiaomi MiMo API</a> — MiMo-V2.5-Pro Model</p>
        <p className="footer-sub">MiMo Orbit 100T Token Creator Incentive Program</p>
      </footer>
    </div>
  )
}

export default App