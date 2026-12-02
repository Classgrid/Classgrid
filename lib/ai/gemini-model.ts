// The Gemini model every website AI uses (Ask AI, the email AI, the support drafts, reading PDFs and pictures).
// "gemini-flash-lite-latest" is Google's own name for its newest Flash-Lite model: it moves to each new release by
// itself, so the website never stays on a model Google has retired.
// Checked 2026-12-02 on our key: every Flash model (gemini-flash-latest, 3.5, 3.7, 3.8) answered "503 high demand",
// Pro and Gemini 4 answered "429 quota exceeded"; Flash-Lite answered in about 1 second, tool calls included.
export const GEMINI_MODEL = "gemini-flash-lite-latest";
