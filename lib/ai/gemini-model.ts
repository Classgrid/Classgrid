// The Gemini model every website AI uses (Ask AI, the email AI, the support drafts, reading PDFs and pictures).
// "gemini-flash-latest" is Google's own name for its newest Flash model: it moves to each new release by itself,
// so the website never stays on an old model that Google has retired.
export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-flash-latest";
