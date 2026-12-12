# THOMMIC TECH Assistant — Accuracy & Intelligence Update (v1.2.0)

## The core idea

An AI model on its own cannot be made 100% error-free: it can still invent a price, phone number or claim.
So accuracy is built in **layers**, and every layer is tested:

```
Visitor message
   │
   ├─ 1. SAFETY PRECHECK (browser + server)  secrets / attack requests / prompt-injection
   │        → fixed safe answer, NOTHING is sent to the AI provider
   │
   ├─ 2. GROUNDING (server)  picks the verified facts relevant to THIS question
   │        (+ topic from earlier turns, + visitor language) and puts them next to the question
   │
   ├─ 3. AI DRAFT  (Gemini or OpenAI, server-side key)  → output cut-off repaired, empty output retried
   │
   ├─ 4. VERIFIER (server)  rejects invented prices, phone numbers, emails, links/pages, years/clients/
   │        certifications, guarantees, "free" offers, fake actions ("I've booked you"), claims to be
   │        human, THOMMIC BIZ "launched", leaks of internal instructions
   │        → fails? the model is told exactly why and retries ONCE
   │
   └─ 5. STILL FAILS? The bad draft is never shown. The browser answers from the verified local engine.
```

If no API key is set, the free local engine answers everything (it is now much smarter, see below).

## What changed

| Area | Before | Now |
|---|---|---|
| Company facts | Duplicated in the server prompt and the local engine (could drift) | One file: `js/thommic-knowledge.js`. A test fails if the prompt and the file disagree |
| AI answers | Shown as-is | Verified (layer 4); one corrective retry; verified fallback |
| Output cut-off | 650-token cap could cut a reply mid-sentence or return nothing | 1200 tokens, trimmed to a complete sentence, empty output retried with a bigger budget |
| Grounding | One big static prompt | Plus per-question facts, topic carried across follow-ups, language hint, “NOT PUBLISHED” list |
| Prompt | Rules only | Adds an answer method (classify → use verified facts → self-check) and worked examples |
| Privacy | A pasted password was sent to the AI provider and kept in history | Blocked before sending, redacted from history (browser and server) |
| Local engine matching | Substring matching: “pro**je**ct” looked Swahili, “plan” matched “plans”, “review” matched “reviews” | Whole-word matching, typo tolerance (“web desing”), tested regression cases |
| Local memory | Only “more/details” | Remembers the topic: “how much?”, “how long?”, “ok please” continue the right service; topic switches are followed |
| Swahili | Several replies mixed in English | Swahili service text; language kept on short follow-ups |
| New local intents | — | Experience/credentials (honest “not published”), hire/work-with-you, SEO, glossary (domain, hosting, SEO, responsive, backup, phishing, strong passwords, website vs app), abuse refusal, injection refusal, repeat handling |
| Provider failure | One failure switched the whole session off AI | Guardrail rejection falls back for that message only; real outages still switch to local |

## Keeping it error-free over time

1. **Change a company fact in one place only**: `js/thommic-knowledge.js` (and the prose in `server.js` if the wording changes; `npm run check` will flag a mismatch).
2. **Run `npm run check`** after every change (no key needed). It runs all six test files.
3. **Run `npm run eval:live`** with a real key after any change to the prompt, model or knowledge. It sends 14 real questions to the AI path, applies the same rules, and reports how often the verifier had to fall back.
4. **Turn every real mistake into a test case**: add the question to `tests/eval-live.js` and, if it is a new type of invention, a rule to `CHECKS` in `lib/assistant-core.js` plus a case in `tests/test-guardrails.js`.
5. Watch the server log for `[assistant] reply rejected (...)`. Frequent rejections of the same code mean the prompt needs a clearer rule for that topic.
6. When THOMMIC TECH publishes real information (prices, address, years, clients, payment methods) add it to the knowledge file, remove it from `notPublished`, and relax the matching check in `lib/assistant-core.js` — otherwise the verifier will (correctly) still reject it.

## Using Google Gemini (free tier) — setup

1. Go to Google AI Studio (aistudio.google.com), sign in with a Google account and create an API key. No card is needed for the free tier.
2. Create `.env` next to `server.js`: `GEMINI_API_KEY=...` and `GEMINI_MODEL=gemini-3.5-flash-lite` (or another model your key can use; the model list is at ai.google.dev/gemini-api/docs/models).
3. Run `npm start`. The console should say `provider gemini, model ...`; the chat badge shows “AI CHAT READY”.
4. Run `npm run eval:live` to test real answers.
5. If you see `[assistant] gemini HTTP 404/400` in the server log, the model name or key is wrong. Visitors only see a generic message and the free local assistant takes over.
6. The free tier has request limits. When exceeded, the visitor’s message is answered by the local assistant automatically.
7. The Privacy Policy now names Google Gemini. Free-tier terms can differ from paid terms; read Google’s current terms, and update the Privacy Policy if you change provider.

OpenAI is still supported (`OPENAI_API_KEY`, or `AI_PROVIDER=openai`).

## Honest limits

- The verifier catches the *categories* of error listed above. It cannot prove every sentence is true; a wrong general-knowledge answer (e.g. a technical detail) can still pass. The prompt tells the model to label uncertainty, and the live eval is how you measure it.
- Real AI answers were **not** tested here (no API key in the build environment). The server pipeline, for both Gemini and OpenAI, was tested end-to-end against scripted mock providers; the real Gemini request format follows Google's published `generateContent` shape but has not been confirmed against Google's live service. Run `npm run eval:live` once with your key.
- The model name (`GEMINI_MODEL`) must be one your key can use; confirm it before launch.
- The rate limiter is still in-memory and per process.
- In free local mode the assistant answers only what is in the knowledge base and the small glossary; for anything else it says so instead of guessing.

## New / changed files

- New: `js/thommic-knowledge.js`, `js/thommic-safety.js`, `lib/assistant-core.js`
- New tests: `tests/test-conversation.js`, `tests/test-guardrails.js`, `tests/test-server-pipeline.js`, `tests/eval-live.js`
- Changed: `server.js`, `js/thommic-ai-local.js`, `js/thommic-ai.js`, all `*.html` (two extra script tags), `package.json`, `.env.example`
