import { useState, useRef, useEffect } from "react";

const API_URL = "http://127.0.0.1:8000/chat";

export default function ChatBot() {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("chat_messages");
    return saved ? JSON.parse(saved) : [
      { role: "bot", text: "Hello! I'm your banking assistant. How can I help you today?" }
    ];
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    localStorage.setItem("chat_messages", JSON.stringify(messages));
  }, [messages]);

  const sendMessage = async () => {
    const query = input.trim();
    if (!query || loading) return;
    setMessages(prev => [...prev, { role: "user", text: query }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: "bot", text: data.response }]);
    } catch {
      setMessages(prev => [...prev, { role: "bot", text: "Sorry, I couldn't connect to the server." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    localStorage.removeItem("chat_messages");
    setMessages([{ role: "bot", text: "Hello! I'm your banking assistant. How can I help you today?" }]);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-white text-gray-800 font-serif">

      <div className="w-full px-8 py-5 border-b border-gray-200 flex items-center gap-3">
        <div className="w-2.5 h-2.5 rounded-full bg-[#c9a84c]" />
        <span className="text-lg font-bold tracking-widest text-[#c9a84c]">
          KinoTech - Lending service
        </span>
        <span className="text-sm text-gray-400 ml-2">— Chat bot assistant</span>
        <button
          onClick={clearChat}
          className="ml-auto text-xs text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
        >
          Clear chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-8 flex flex-col gap-5">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[70%] px-5 py-3.5 text-[15px] leading-relaxed ${
              msg.role === "user"
                ? "rounded-[18px_18px_4px_18px] bg-[#c9a84c] text-white font-semibold"
                : "rounded-[18px_18px_18px_4px] bg-gray-100 text-gray-800 border border-gray-200"
            }`}>
              {msg.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="px-5 py-3.5 rounded-[18px_18px_18px_4px] bg-gray-100 border border-gray-200 flex gap-1.5 items-center">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-[#c9a84c] opacity-60 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="w-full px-8 py-5 border-t border-gray-200 flex gap-3">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask me anything about your bank account..."
          className="flex-1 px-5 py-3.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-[15px] outline-none font-serif focus:border-[#c9a84c] transition-colors"
        />
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          className="px-7 py-3.5 rounded-xl font-bold text-[15px] tracking-wide font-serif transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed bg-[#c9a84c] text-white cursor-pointer"
        >
          Send
        </button>
      </div>
    </div>
  );
}
