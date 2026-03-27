'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot, Send, User, Loader2, Sparkles, BookOpen, FileText, Brain, RefreshCw } from 'lucide-react';
import type { Note } from '@/lib/db';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const SUGGESTIONS = [
  { icon: Brain, label: 'Explain a concept', prompt: 'Explain the concept of photosynthesis in simple terms' },
  { icon: BookOpen, label: 'Study plan', prompt: 'Create a 2-week study plan for my upcoming exams' },
  { icon: FileText, label: 'Summarize notes', prompt: 'Help me summarize my chemistry notes on atomic structure' },
  { icon: Sparkles, label: 'Problem solving', prompt: 'How do I approach solving integration problems in calculus?' },
];

function formatAIText(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^## (.*?)$/gm, '<h2>$1</h2>')
    .replace(/^### (.*?)$/gm, '<h3>$1</h3>')
    .replace(/^• (.*?)$/gm, '<li>$1</li>')
    .replace(/^\* (.*?)$/gm, '<li>$1</li>')
    .replace(/^(\d+)\. (.*?)$/gm, '<li>$2</li>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .split('\n').map(line => {
      if (line.startsWith('<h2>') || line.startsWith('<h3>') || line.startsWith('<li>') || line === '') return line;
      return `<p>${line}</p>`;
    }).join('');
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [useNoteContext, setUseNoteContext] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch('/api/notes').then(r => r.json()).then(data => {
      setNotes(Array.isArray(data) ? data : []);
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(text?: string) {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg: Message = { role: 'user', content: msg, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    const context = useNoteContext && notes.length > 0
      ? notes.slice(0, 5).map(n => `${n.title}: ${n.content}`).join('\n\n')
      : undefined;

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, context }),
      });
      const data = await res.json();
      const reply = data.reply || data.error || 'Sorry, I could not generate a response.';
      setMessages(prev => [...prev, { role: 'assistant', content: reply, timestamp: new Date() }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Connection error. Please check your internet and try again.',
        timestamp: new Date(),
      }]);
    }
    setLoading(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function clearChat() {
    setMessages([]);
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Bot size={24} style={{ color: 'var(--accent)' }} /> AI Study Assistant
          </h1>
          <p className="page-subtitle">Ask anything about your studies</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <div
              onClick={() => setUseNoteContext(v => !v)}
              className="w-9 h-5 rounded-full transition-colors flex-shrink-0 relative cursor-pointer"
              style={{ background: useNoteContext ? 'var(--accent)' : 'var(--border)' }}
            >
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${useNoteContext ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </div>
            <span style={{ color: 'var(--text-muted)' }}>Use notes context</span>
          </label>
          {messages.length > 0 && (
            <button onClick={clearChat} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
              <RefreshCw size={12} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto card p-4 mb-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-16 h-16 rounded-2xl bg-brand-600 flex items-center justify-center mb-4 shadow-xl shadow-brand-600/30">
              <Bot size={32} className="text-white" />
            </div>
            <h2 className="text-xl font-bold font-display mb-2" style={{ color: 'var(--text)' }}>
              How can I help you study?
            </h2>
            <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
              Ask me anything — concepts, summaries, study plans, or problem-solving strategies.
            </p>
            <div className="grid grid-cols-2 gap-3 w-full max-w-lg">
              {SUGGESTIONS.map(({ icon: Icon, label, prompt }) => (
                <button
                  key={label}
                  onClick={() => sendMessage(prompt)}
                  className="card p-3 text-left hover:scale-[1.02] transition-transform flex items-start gap-2.5"
                >
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'var(--accent-light)' }}>
                    <Icon size={14} style={{ color: 'var(--accent)' }} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold" style={{ color: 'var(--text)' }}>{label}</p>
                    <p className="text-xs mt-0.5 line-clamp-2" style={{ color: 'var(--text-muted)' }}>{prompt}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 animate-slide-up ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'assistant' ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'}`}>
                  {msg.role === 'assistant'
                    ? <Bot size={16} className="text-white" />
                    : <User size={16} style={{ color: 'var(--text-muted)' }} />
                  }
                </div>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === 'user'
                  ? 'rounded-tr-sm'
                  : 'rounded-tl-sm'
                }`}
                  style={{
                    background: msg.role === 'user' ? 'var(--accent)' : 'var(--bg)',
                    color: msg.role === 'user' ? '#fff' : 'var(--text)',
                  }}>
                  {msg.role === 'assistant' ? (
                    <div
                      className="ai-response text-sm"
                      dangerouslySetInnerHTML={{ __html: formatAIText(msg.content) }}
                    />
                  ) : (
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  )}
                  <p className="text-xs mt-1.5 opacity-60">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 animate-slide-up">
                <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center flex-shrink-0">
                  <Bot size={16} className="text-white" />
                </div>
                <div className="rounded-2xl rounded-tl-sm px-4 py-3" style={{ background: 'var(--bg)' }}>
                  <div className="flex gap-1.5 items-center h-5">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-2 h-2 rounded-full bg-brand-400 animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="card p-3 flex gap-3 items-end flex-shrink-0">
        <textarea
          ref={textareaRef}
          className="flex-1 resize-none text-sm outline-none bg-transparent"
          style={{ color: 'var(--text)', minHeight: '40px', maxHeight: '120px' }}
          placeholder="Ask a study question... (Enter to send, Shift+Enter for newline)"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
        />
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: 'var(--accent)' }}
        >
          {loading ? <Loader2 size={16} className="text-white animate-spin" /> : <Send size={16} className="text-white" />}
        </button>
      </div>
    </div>
  );
}
