# THOMMIC TECH Chatbot — Conversation Continuity Update

## Scope

This update addresses follow-up questions and repetitive answers in the existing chatbot. It does not rebuild the website, change the chat-only interface, or alter the contact, quotation, or consultation forms.

## What changed

- Added explicit conversation-continuity instructions to the server-side AI prompt.
- The assistant is instructed to read recent turns in order, resolve references such as “it”, “that”, “how?” and “what about the price?”, answer the newest question, and avoid repeating its previous answer.
- The assistant should ask a clarifying question only when the earlier reference is genuinely ambiguous.
- Confirmed that the browser continues sending recent chat history with each `/api/chat` request.
- Added automated checks for the continuity instructions and history transmission.

## Important limitation

The browser currently retains up to 10 recent messages for the active tab session. The AI-powered continuity behaviour requires the server to be running, a valid server-side `OPENAI_API_KEY`, and a model available to that API project. If the site falls back to the local keyword-based assistant, follow-up understanding remains limited. A passing automated check does not prove live AI answer quality; that requires a real conversation test with the API configured.

## Validation

`npm run check` passed:
- JavaScript syntax checks
- 25 local assistant tests
- Hybrid mode and conversation continuity checks
- Form configuration tests

No live OpenAI request was made during this update.
