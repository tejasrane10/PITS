import "./ChatToggleButton.css";

function ChatToggleButton({ isOpen, onClick }) {
  // When chat is open, do NOT render the button at all
  if (isOpen) return null;

  return (
    <button
      className="chat-toggle-btn"
      onClick={onClick}
      aria-label="Open chatbot"
    >
      💬
    </button>
  );
}

export default ChatToggleButton;
