import "./ChatHeader.css";
import LanguageSelector from "./LanguageSelector";

function ChatHeader({
  onClose,
  language,
  onLanguageChange,
  isLanguageLocked
}) {
  return (
    <div className="chat-header">
      <div className="chat-header-left">
        <div className="chat-header-top">
          <span className="chat-header-title">HelpBot</span>
        </div>

        <div className="chat-header-bottom">
          <span className="chat-header-status">
            <span className="status-dot" />
            Online
          </span>

          {!isLanguageLocked && (
            <LanguageSelector
              language={language}
              onChange={onLanguageChange}
            />
          )}
        </div>
      </div>

      <button
        className="chat-header-close"
        onClick={onClose}
        aria-label="Close chatbot"
      >
        ✖
      </button>
    </div>
  );
}

export default ChatHeader;
