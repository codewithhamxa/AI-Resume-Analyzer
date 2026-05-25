import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, UserRound } from 'lucide-react';
import { generateBotReply } from '../../services/chatService';

const PROMPTS = [
  'How can I improve my resume?',
  'Is my resume ATS-friendly?',
  'What skills should I add?',
  'How can I improve project descriptions?',
];

export default function ChatBot({ resumeData, analysis, keywordMatch }) {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      content: 'Upload a resume or load the sample, then ask me for targeted improvement suggestions.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  function sendMessage(content = input) {
    const trimmed = content.trim();
    if (!trimmed || isTyping) return;

    setMessages((current) => [...current, { role: 'user', content: trimmed }]);
    setInput('');
    setIsTyping(true);

    window.setTimeout(() => {
      const reply = generateBotReply(trimmed, resumeData, analysis, keywordMatch);
      setMessages((current) => [...current, { role: 'bot', content: reply }]);
      setIsTyping(false);
    }, 650);
  }

  return (
    <section className="dashboard-card flex min-h-[540px] flex-col p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="muted-label">AI Chatbot</p>
          <h2 className="section-title mt-1">Resume improvement coach</h2>
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-indigo-50 text-indigo-700">
          <Sparkles size={22} />
        </div>
      </div>

      <div ref={scrollRef} className="mt-5 flex-1 space-y-4 overflow-y-auto rounded-lg bg-slate-50 p-4">
        {messages.map((message, index) => (
          <MessageBubble key={`${message.role}-${index}-${message.content}`} message={message} />
        ))}
        {isTyping && (
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <Bot size={16} />
            <span className="inline-flex gap-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:120ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:240ms]" />
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage();
        }}
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
          placeholder="Ask for resume feedback..."
        />
        <button
          type="submit"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-blue-700 text-white transition hover:bg-blue-800"
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </form>
    </section>
  );
}

function MessageBubble({ message }) {
  const isBot = message.role === 'bot';

  return (
    <div className={`flex gap-3 ${isBot ? '' : 'justify-end'}`}>
      {isBot && (
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-700">
          <Bot size={17} />
        </div>
      )}
      <div
        className={`max-w-[82%] rounded-lg px-4 py-3 text-sm leading-6 ${
          isBot ? 'bg-white text-slate-700 shadow-sm' : 'bg-slate-950 text-white'
        }`}
      >
        {message.content}
      </div>
      {!isBot && (
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-200 text-slate-700">
          <UserRound size={17} />
        </div>
      )}
    </div>
  );
}
