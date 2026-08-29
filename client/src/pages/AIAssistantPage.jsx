import { useState, useRef, useEffect } from 'react';
import api from '../services/api';
import { Bot, Send, User, BookOpen, AlertCircle, Loader } from 'lucide-react';

const SAMPLE_QUESTIONS = [
  'What documents are required for PCB consent in Maharashtra?',
  'What is the difference between Red, Orange, and Green category industries?',
  'When is EPFO registration mandatory for an industrial unit?',
  'What is Zero Liquid Discharge (ZLD) requirement for textile industries?',
  'How long does it take to get a Factory License?',
];

const Message = ({ msg }) => {
  if (msg.role === 'user') {
    return (
      <div className="flex justify-end gap-3">
        <div className="max-w-lg bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed">
          {msg.content}
        </div>
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
          <User size={16} className="text-blue-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
        <Bot size={16} className="text-white" />
      </div>
      <div className="max-w-2xl space-y-3">
        <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed border border-gray-100 shadow-sm text-gray-800">
          {msg.loading ? (
            <div className="flex items-center gap-2 text-gray-400">
              <Loader size={14} className="animate-spin" />
              <span>Searching regulatory documents...</span>
            </div>
          ) : msg.content}
        </div>

        {msg.sources?.length > 0 && (
          <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5 mb-2">
              <BookOpen size={12} /> Sources
            </p>
            <div className="space-y-1.5">
              {msg.sources.map(s => (
                <div key={s.citationNumber} className="text-xs text-gray-600 flex items-start gap-2">
                  <span className="text-blue-600 font-mono font-bold flex-shrink-0">[{s.citationNumber}]</span>
                  <span>
                    <strong>{s.source}</strong> — {s.authority}, {s.state}
                    {s.pageNumber && ` (Page ${s.pageNumber})`}
                    <span className="text-gray-400 ml-1">({s.relevanceScore}% match)</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {msg.disclaimer && (
          <div className="flex items-start gap-2 text-xs text-gray-400 bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-100">
            <AlertCircle size={12} className="flex-shrink-0 mt-0.5 text-yellow-500" />
            {msg.disclaimer}
          </div>
        )}
      </div>
    </div>
  );
};

const AIAssistantPage = () => {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hello! I'm your regulatory compliance assistant. Ask me anything about industrial approvals, environmental clearances, labor laws, or any regulatory requirement. I'll answer based on official government documents with citations.",
    sources: [],
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (question) => {
    const q = question || input.trim();
    if (!q || loading) return;

    setInput('');
    setMessages(m => [...m,
      { role: 'user', content: q },
      { role: 'assistant', content: '', loading: true }
    ]);
    setLoading(true);

    try {
      const res = await api.post('/ai/ask', { question: q });
      const { answer, sources, disclaimer } = res.data.data;
      setMessages(m => {
        const updated = [...m];
        updated[updated.length - 1] = { role: 'assistant', content: answer, sources, disclaimer, loading: false };
        return updated;
      });
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Sorry, I encountered an error. Please try again.';
      setMessages(m => {
        const updated = [...m];
        updated[updated.length - 1] = { role: 'assistant', content: errMsg, sources: [], loading: false };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-white flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900">AI Regulatory Assistant</h1>
            <p className="text-xs text-gray-400">Grounded in official government documents • Always cites sources</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
        {messages.map((msg, i) => <Message key={i} msg={msg} />)}
        <div ref={bottomRef} />
      </div>

      {/* Sample questions */}
      {messages.length <= 1 && (
        <div className="px-6 pb-3">
          <p className="text-xs text-gray-400 mb-2">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_QUESTIONS.slice(0, 3).map(q => (
              <button
                key={q}
                onClick={() => handleSend(q)}
                className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors border border-blue-100"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-6 py-4 border-t border-gray-100 bg-white flex-shrink-0">
        <div className="flex gap-3">
          <input
            className="input-field flex-1"
            placeholder="Ask about any regulatory requirement..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            disabled={loading}
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="btn-primary px-4 py-2 flex-shrink-0"
          >
            <Send size={16} />
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2">⚠️ Responses are grounded in indexed regulatory documents. Verify critical information with the relevant authority.</p>
      </div>
    </div>
  );
};

export default AIAssistantPage;
