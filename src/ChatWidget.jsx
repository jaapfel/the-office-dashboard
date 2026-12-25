import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Bot, Sparkles, MessagesSquare, Minus } from 'lucide-react';
import { sendChatMessage, fetchSuggestions } from './theOfficeApi';

// Shown if the AI cannot suggest any
const FALLBACK_QUESTIONS = [
  'Why did viewership fall in season 8?',
  'Which episodes had the most viewers?',
  "How did Dwight's role change over the series?",
];

// A chat window over the dashboard. It stays mounted when minimized, so nothing is forgotten.
export default function ChatWidget({ screen }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hello! I'm your Dunder Mifflin Data & Script Assistant. Ask me anything about episodes, characters or viewership." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const cache = useRef(new Map());
  const end = useRef(null);
  const inputRef = useRef(null);
  const openButton = useRef(null);
  const screenKey = JSON.stringify(screen);

  // New suggestions when what is on screen changes, only while the window is open
  useEffect(() => {
    if (!open) return;
    let current = true;
    if (!cache.current.has(screenKey)) cache.current.set(screenKey, fetchSuggestions(screen));
    setSuggestions(null);
    cache.current.get(screenKey).then((questions) => {
      if (!questions) cache.current.delete(screenKey);
      if (current) setSuggestions(questions ?? FALLBACK_QUESTIONS);
    });
    return () => { current = false; };
  }, [open, screenKey]);

  useEffect(() => {
    if (open) end.current?.scrollIntoView({ block: 'nearest' });
  }, [open, messages, loading, suggestions]);

  useEffect(() => {
    // Not on a phone, where focusing would bring up the keyboard over the suggestions
    if (open && window.matchMedia('(min-width: 640px)').matches) inputRef.current?.focus();
  }, [open]);

  const minimize = () => {
    setOpen(false);
    setTimeout(() => openButton.current?.focus());
  };

  const send = async (text) => {
    if (!text.trim() || loading) return;
    setInput('');
    const updatedMessages = [...messages, { role: 'user', text }];
    setMessages(updatedMessages);
    setLoading(true);
    // The welcome message is not part of the history
    const data = await sendChatMessage(text, updatedMessages.slice(1), screen);
    setMessages((prev) => [...prev, { role: 'assistant', text: data.response || '' }]);
    setLoading(false);
  };

  return (
    <>
      {!open && (
        <button
          ref={openButton}
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 bg-[#17459D] hover:bg-[#134074] text-white font-semibold text-sm rounded-full shadow-lg p-4 sm:px-5"
        >
          <MessagesSquare className="h-5 w-5" />
          <span className="sr-only sm:not-sr-only">Ask the assistant</span>
        </button>
      )}

      <div
        role="dialog"
        aria-label="AI Assistant"
        hidden={!open}
        onKeyDown={(e) => e.key === 'Escape' && minimize()}
        className={`fixed z-50 inset-0 h-[100dvh] sm:inset-auto sm:bottom-4 sm:right-4 sm:w-[26rem] sm:h-[min(40rem,calc(100dvh-2rem))] bg-white sm:border border-slate-300 sm:rounded-2xl shadow-2xl flex-col ${open ? 'flex' : 'hidden'}`}
      >
        <div className="flex items-center gap-2 bg-[#0b2545] text-white px-4 py-3 sm:rounded-t-2xl">
          <Bot className="h-5 w-5" />
          <h2 className="font-semibold text-sm flex-1">AI Assistant</h2>
          <span className="text-xs text-sky-200">Powered by Gemini</span>
          <button type="button" onClick={minimize} aria-label="Minimize" className="p-1.5 rounded hover:bg-white/10">
            <Minus className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 p-3">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] min-w-0 break-words px-3 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm space-y-2 ${msg.role === 'user' ? 'bg-[#134074] text-white rounded-tr-none' : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'}`}>
                {msg.role === 'assistant' ? <ReactMarkdown>{msg.text}</ReactMarkdown> : <p>{msg.text}</p>}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center space-x-2 text-slate-600 text-sm italic">
              <Sparkles className="h-4 w-4 animate-spin text-[#17459D]" />
              <span>Reading the scripts...</span>
            </div>
          )}
          <div ref={end} />
        </div>

        <div className="border-t border-slate-200 p-3 space-y-2">
          <div className="space-y-1.5" aria-live="polite">
            <p className="text-xs text-slate-500">{suggestions ? 'Suggested for this page' : 'Thinking of questions...'}</p>
            {suggestions?.map((question) => (
              <button
                key={question}
                type="button"
                disabled={loading}
                onClick={() => send(question)}
                className="block w-full text-left text-xs text-[#17459D] bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg px-3 py-1.5"
              >
                {question}
              </button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Your question"
              placeholder="Ask a question"
              className="flex-1 min-w-0 bg-white border border-slate-400 rounded-xl px-3 py-2.5 text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#17459D]"
            />
            <button type="submit" disabled={loading} aria-label="Send" className="bg-[#17459D] text-white px-4 rounded-xl">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
