import { getAnswer } from "./dataAnswerEngineWithCharts";

export async function sendMessage(text, language) {
  // Simulate async (future API-ready)
  await new Promise((resolve) => setTimeout(resolve, 400));

  const result = getAnswer(text, language);

  // 🔒 HARD GUARANTEE FOR UI
  if (typeof result === "string") {
    return {
      text: result
    };
  }

  if (typeof result === "object" && result?.text) {
    return {
      text: result.text,
      suggestions: result.suggestions || [],
      chartData: result.chartData || null
    };
  }

  // Absolute fallback (should never hit in production)
  return {
    text: "Sorry, I couldn’t find a proper answer.",
    suggestions: ["Tell me about floods", "Show emergency numbers"]
  };
}
