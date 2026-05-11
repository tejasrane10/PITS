import { useState } from "react";
import "./ChatInput.css";

function ChatInput({ onSend }) {
  console.log(onSend);
  const [text, setText] = useState("");

  const handleSend = () => {
    if (!text.trim()) return;

    onSend(text);
    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-input">
      <textarea
        className="chat-input-field"
        placeholder="Type a message..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
      />

      <button
        className="chat-send-btn"
        onClick={handleSend}
        aria-label="Send message"
      >
        ➤
      </button>
    </div>
  );
}

export default ChatInput;
