import SuggestionButtons from "./SuggestionButtons";
import "./ChatMessage.css";

function LineSVG({ data = [], width = 420, height = 160 }) {
  if (!data.length) return null;
  const padding = 30;
  const values = data.map(d => d.value);
  const labels = data.map(d => d.label);
  const max = Math.max(...values, 1);
  const stepX = (width - padding * 2) / Math.max(1, data.length - 1);

  const points = values.map((v, i) => {
    const x = padding + i * stepX;
    const y = padding + (1 - v / max) * (height - padding * 2);
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg width={width} height={height}>
      <polyline fill="none" stroke="#3b82f6" strokeWidth="2" points={points} />
      {values.map((v, i) => {
        const x = padding + i * stepX;
        const y = padding + (1 - v / max) * (height - padding * 2);
        return <circle key={i} cx={x} cy={y} r={3} fill="#1e40af" />;
      })}
      {labels.map((l, i) => (
        <text key={i} x={padding + i * stepX} y={height - 6} fontSize="10" textAnchor="middle">{l}</text>
      ))}
    </svg>
  );
}

function BarSVG({ data = [], width = 420, height = 160 }) {
  if (!data.length) return null;
  const padding = 30;
  const values = data.map(d => d.value);
  const labels = data.map(d => d.label);
  const max = Math.max(...values, 1);
  const barWidth = (width - padding * 2) / data.length * 0.7;

  return (
    <svg width={width} height={height}>
      {values.map((v, i) => {
        const x = padding + i * ((width - padding * 2) / data.length) + ((width - padding * 2) / data.length - barWidth) / 2;
        const h = (v / max) * (height - padding * 2);
        const y = height - padding - h;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barWidth} height={h} fill="#10b981" />
            <text x={x + barWidth / 2} y={height - 8} fontSize="10" textAnchor="middle">{labels[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function PieSVG({ data = [], width = 300, height = 160 }) {
  if (!data.length) return null;
  const cx = width / 4;
  const cy = height / 2;
  const r = Math.min(width, height) / 4 - 8;
  const total = data.reduce((s, d) => s + (d.value || 0), 0) || 1;
  let angle = -Math.PI / 2;
  const colors = ["#f59e0b", "#ef4444", "#6366f1", "#10b981", "#3b82f6", "#8b5cf6"];

  const slices = data.map((d, i) => {
    const portion = (d.value || 0) / total;
    const next = angle + portion * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(next);
    const y2 = cy + r * Math.sin(next);
    const large = portion > 0.5 ? 1 : 0;
    const path = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
    angle = next;
    return { path, color: colors[i % colors.length], label: d.label, value: d.value };
  });

  return (
    <svg width={width} height={height}>
      {slices.map((s, i) => (
        <path key={i} d={s.path} fill={s.color} stroke="#fff" strokeWidth="0.5" />
      ))}
      <g transform={`translate(${width / 2},16)`}>
        {data.map((d, i) => (
          <g key={i} transform={`translate(0, ${i * 16})`}>
            <rect x={0} y={0} width={12} height={12} fill={colors[i % colors.length]} />
            <text x={18} y={10} fontSize="12">{d.label} ({d.value})</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

function ChatMessage({ message, onSuggestionClick }) {
  const isUser = message.sender === "user";

  const renderChart = (c) => {
    const { type, title, data, xAxisLabel, yAxisLabel } = c || {};
    return (
      <div className="chart-block" key={title}>
        <div className="chart-title">{title}</div>
        {type === "line" && <LineSVG data={data} />}
        {type === "bar" && <BarSVG data={data} />}
        {type === "pie" && <PieSVG data={data} />}
      </div>
    );
  };

  return (
    <div className={`chat-message ${isUser ? "user" : "bot"}`}>
      <div className="chat-bubble">
        <div className="message-text">{message.text}</div>

        {message.chartData && message.chartData.length > 0 && (
          <div className="charts-section">
            {message.chartData.map((c, i) => (
              <div className="chart-wrapper" key={`chart-${i}`}>
                {renderChart(c)}
              </div>
            ))}
          </div>
        )}

        {message.suggestions && (
          <SuggestionButtons options={message.suggestions} onSelect={onSuggestionClick} />
        )}
      </div>
    </div>
  );
}

export default ChatMessage;
