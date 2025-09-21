import React, { useState, useRef } from 'react';
import './Helper.css';

const API_URL = 'http://localhost:8000/chat';

const Helper: React.FC = () => {
  const [messages, setMessages] = useState<{ text: string; sender: 'user' | 'bot' }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatWindowRef = useRef<HTMLDivElement>(null);

  const appendMessage = (text: string, sender: 'user' | 'bot') => {
    setMessages((prev) => [...prev, { text, sender }]);
    setTimeout(() => {
      if (chatWindowRef.current) {
        chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
      }
    }, 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userMessage = input.trim();
    if (!userMessage) return;
    appendMessage(userMessage, 'user');
    setInput('');
    setLoading(true);
    appendMessage('Mentor typing...', 'bot');
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage }),
      });
      const data = await response.json();
      setMessages((prev) => prev.slice(0, -1)); // Remove 'Mentor typing...'
      appendMessage(data.reply, 'bot');
    } catch {
      setMessages((prev) => prev.slice(0, -1));
      appendMessage("Sorry, couldn't get a reply.", 'bot');
    }
    setLoading(false);
  };

  return (
    <div className="chatbot-container">
      <h2 className="chat-header">AI Mentor Chatbot</h2>
      <div id="chat-window" className="chat-window" ref={chatWindowRef}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.sender === 'user' ? 'user-msg' : 'bot-msg'}`}>{msg.text}</div>
        ))}
      </div>
      <form id="chat-form" autoComplete="off" onSubmit={handleSubmit}>
        <input
          type="text"
          id="chat-input"
          placeholder="Ask a question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          required
          disabled={loading}
        />
        <button type="submit" disabled={loading}>Send</button>
      </form>
    </div>
  );
};

export default Helper;
