import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { sendChatMessage } from './theOfficeApi';

export default function ChatPanel() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hello! I'm your Dunder Mifflin Data & Script Assistant. Ask me anything about episodes, character dynamics, or viewership trends!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');

    // Build new messages array including the user prompt
    const updatedMessages = [...messages, { role: 'user', text: userMessage }];
    setMessages(updatedMessages);
    setLoading(true);

    // Pass the message history (excluding the initial welcome prompt if desired) to the API
    const data = await sendChatMessage(userMessage, updatedMessages.slice(1));

    setMessages(prev => [
      ...prev,
      { role: 'assistant', text: data.response || [] }
    ]);
    setLoading(false);
  };

  return (
    <div className="bg-white border border-slate-700/50 rounded-xl p-3 sm:p-6 flex flex-col h-[calc(100dvh-13rem)] min-h-[26rem] md:max-h-[800px]">
      <div className="flex flex-wrap items-center gap-x-2 border-b border-slate-700/60 pb-3 sm:pb-4 mb-4">
        <Bot className="h-6 w-6 text-[#17459D]" />
        <h2 className="text-base sm:text-lg font-semibold text-slate-900">Dunder Mifflin AI Knowledge Assistant</h2>
        <p className="text-xs text-[#17459D]">Powered by Gemini</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map((msg, i) => (
          <div key={i} className={`flex items-start space-x-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="bg-[#17459D]/20 border border-[#17459D]/30 p-2 rounded-full text-[#17459D]">
                <Bot className="h-4 w-4" />
              </div>
            )}
            <div
              className={`max-w-2xl min-w-0 break-words px-3 sm:px-5 py-3 sm:py-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === 'user'
                  ? 'bg-[#134074] text-white rounded-tr-none'
                  : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                }`}
            >
              {msg.role === 'assistant' ? (
                <div className="prose prose-slate max-w-none text-sm space-y-2">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              ) : (
                <p>{msg.text}</p>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="bg-slate-300 text-[#17459D] p-2 rounded-xl shadow-sm">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center space-x-2 text-slate-600 text-sm italic">
            <Sparkles className="h-4 w-4 animate-spin text-[#17459D]" />
            <span>Analyzing conversation history and script embeddings...</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="mt-4 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a follow-up question (e.g., 'Which episode had the highest rating in that season?')"
          className="flex-1 min-w-0 bg-white border border-slate-700 rounded-xl px-3 sm:px-4 py-3 text-slate-600 focus:outline-none focus:border-[#17459D] text-base sm:text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-[#17459D] hover:bg-[#17459D] text-white font-medium px-4 sm:px-5 py-3 rounded-xl transition flex items-center space-x-2"
        >
          <Send className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">Send</span>
        </button>
      </form>
    </div>
  );
}