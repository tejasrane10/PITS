import ChatMessage from "./ChatMessage";
import "./ChatMessages.css";
import { useEffect, useRef } from "react";

function ChatMessages({ messages, onSuggestionClick }) {
    const messagesEndRef = useRef(null);
  
    // Auto-scroll to bottom when messages change
    useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);
  return (
    <div className="chat-messages">
      {messages.map((msg) => (
        <ChatMessage
          key={msg.id}
          message={msg}
          onSuggestionClick={onSuggestionClick}
        />
      ))}
      {/* Scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
}

export default ChatMessages;
