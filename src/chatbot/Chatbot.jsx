import { useState } from "react";
import "./Chatbot.css";
import { sendMessage } from "./services/chatApi";

import ChatHeader from "./components/ChatHeader";
import ChatMessages from "./components/ChatMessages";
import ChatInput from "./components/ChatInput";
import ChatToggleButton from "./components/ChatToggleButton";

import { TEXT } from "./constants/i18n";

/* ---------------- INTENT DETECTION ---------------- */

function detectIntent(text) {
  const t = text.toLowerCase();

  if (t.includes("hospital") || t.includes("रुग्णालय")) return "hospital";
  if (t.includes("fire") || t.includes("अग्निशमन")) return "fire";
  if (t.includes("police") || t.includes("पोलीस")) return "police";
  if (t.includes("ngo") || t.includes("एनजीओ")) return "ngo";
  if (t.includes("shelter") || t.includes("निवारा")) return "shelter";

  // Disaster intents
  if (t.includes("flood") || t.includes("बाढ") || t.includes("बाढ़")) return "flood";
  if (t.includes("landslide") || t.includes("भूस्खलन")) return "landslide";
  if (t.includes("building") || t.includes("collapse") || t.includes("इमारत")) return "building";
  if (t.includes("heat") || t.includes("गरमी") || t.includes("heatwave")) return "heat";
  if (t.includes("cyclone") || t.includes("चक्रवात")) return "cyclone";

  if (t.includes("disaster") || t.includes("compare") || t.includes("distribution")) return "comparison";

  return null;
}

/* ---------------- CHATBOT ---------------- */

function Chatbot() {
  // Chat open / close
  const [isOpen, setIsOpen] = useState(false);

  // Language (session-level)
  const [language, setLanguage] = useState("en");

  // Conversation context (MEMORY)
  const [context, setContext] = useState({
    intent: null
  });

  // Messages
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: TEXT.en.greeting
    }
  ]);

  // Lock language after first user message
  const isLanguageLocked = messages.some(m => m.sender === "user");

  const toggleChatbot = () => {
    setIsOpen(prev => !prev);
  };

  const handleLanguageChange = (lang) => {
    if (isLanguageLocked) return;

    setLanguage(lang);
    setMessages([
      {
        id: 1,
        sender: "bot",
        text: TEXT[lang].greeting
      }
    ]);
  };

  /* ---------------- SEND MESSAGE ---------------- */

  const handleSendMessage = async (text) => {
    if (!text.trim()) return;

    // Detect intent from user input (always set or clear intent)
    const detectedIntent = detectIntent(text);
    setContext(prev => ({
      ...prev,
      intent: detectedIntent
    }));

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await sendMessage(text, language);


      const botMessage = {
        id: Date.now() + 1,
        sender: "bot",
        text:
          typeof response === "object" && response?.text
            ? response.text
            : language === "mr"
              ? "उत्तर उपलब्ध नाही."
              : "No response available.",
        suggestions:
          typeof response === "object" ? response.suggestions : undefined,
        chartData: typeof response === "object" ? response.chartData : undefined
      };

      // Deduplicate charts: if last bot message had identical charts, avoid resending
      const lastBot = [...messages].reverse().find(m => m.sender === 'bot');
      const chartsEqual = (a, b) => {
        if (!a || !b) return false;
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) {
          if (a[i].title !== b[i].title) return false;
          const da = JSON.stringify(a[i].data || []);
          const db = JSON.stringify(b[i].data || []);
          if (da !== db) return false;
        }
        return true;
      };

      if (botMessage.chartData && lastBot && lastBot.chartData && chartsEqual(botMessage.chartData, lastBot.chartData)) {
        botMessage.text = language === 'mr' ? 'तुम्ही आधीच हे ग्राफ मागितले आहेत. दुसरे काही पाहू इच्छिता?' : 'You already received these charts. Do you want something different or a comparison?';
        botMessage.chartData = undefined;
      }

      setMessages(prev => [...prev, botMessage]);

      // ✅ IMPORTANT: clear intent once answered
      if (botMessage.text && !botMessage.suggestions) {
        setContext(prev => ({
          ...prev,
          intent: null
        }));
      }
    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 2,
          sender: "bot",
          text:
            language === "mr"
              ? "माफ करा, सध्या उत्तर देता येत नाही."
              : "Sorry, something went wrong. Please try again."
        }
      ]);
    }
  };

  /* ---------------- SUGGESTION CLICK ---------------- */

  const handleSuggestionClick = (value) => {
    if (context.intent) {
      // rebuild full question using memory
      handleSendMessage(`${context.intent} ${value}`);
    } else {
      handleSendMessage(value);
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <>
      <ChatToggleButton isOpen={isOpen} onClick={toggleChatbot} />

      {isOpen && (
        <div className="chatbot-container">
          <ChatHeader
            onClose={toggleChatbot}
            language={language}
            onLanguageChange={handleLanguageChange}
            isLanguageLocked={isLanguageLocked}
          />

          <ChatMessages
            messages={messages}
            onSuggestionClick={handleSuggestionClick}
          />

          <ChatInput
            onSend={handleSendMessage}
            placeholder={TEXT[language].placeholder}
          />
        </div>
      )}
    </>
  );
}

export default Chatbot;
