import "./LanguageSelector.css";

function LanguageSelector({ language, onChange }) {
  return (
    <div className="language-selector">
      <button
        className={language === "en" ? "active" : ""}
        onClick={() => onChange("en")}
      >
        English
      </button>

      <button
        className={language === "mr" ? "active" : ""}
        onClick={() => onChange("mr")}
      >
        मराठी
      </button>
    </div>
  );
}

export default LanguageSelector;
