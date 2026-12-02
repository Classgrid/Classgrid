// The Mistral model the website AI uses (Ask AI, the email AI, the support drafts).
// "ministral-14b-latest" is Mistral's own name for its newest Ministral 14B: it moves to each new release by itself.
// Checked 2026-12-02 on both keys (free plan): open-mistral-nemo is retired ("Model open-mistral-nemo is deprecated"),
// Mistral Small and Medium allow 0 requests a minute, and Ministral 14B allows 2 a minute with tool calls.
export const MISTRAL_MODEL = "ministral-14b-latest";
