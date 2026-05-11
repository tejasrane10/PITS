import "./SuggestionButtons.css";

function SuggestionButtons({ options, onSelect }) {
  console.log("SUGGESTION OPTIONS:", options);
  return (
    <div className="suggestion-buttons">
      {options.map((opt, idx) => (
        <button
          key={idx}
          onClick={() => onSelect(opt)}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

export default SuggestionButtons;