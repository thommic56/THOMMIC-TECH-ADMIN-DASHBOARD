# THOMMIC TECH Assistant — Hybrid AI and Free Fallback Setup

## Default mode: hybrid

The assistant is configured to use hybrid mode in `js/thommic-ai-config.js`. It checks the website server:

- If a server-side OpenAI API key is configured and the backend is reachable, the assistant uses generative AI through the OpenAI Responses API.
- If no key is configured, the server cannot be reached, or an AI request fails, the widget uses the free browser-based THOMMIC TECH knowledge assistant.
- If the AI provider fails during a conversation, the page session switches to the local fallback instead of repeatedly delaying the visitor.

The API key is never stored in browser JavaScript.

## Free fallback only

The free local assistant works in a browser with a static host or VS Code Live Server. It requires no API key, Node.js server or external AI provider. To force local-only mode, set:

```js
window.THOMMIC_AI_CONFIG = Object.freeze({
    mode: 'local'
});
```

Local mode uses curated company facts and intent matching. It is not a generative model and may not understand unfamiliar questions.

## Enable generative AI in hybrid mode

1. Install Node.js 20 or later on the hosting environment.
2. Create an OpenAI API key in the API Platform.
3. Configure the key as `OPENAI_API_KEY` in the hosting provider's private environment settings, or in a local `.env` file for development. Never place it in `js/`, HTML, CSS, source control or a public download.
4. Set `OPENAI_MODEL` to a model available to your API project. The current default is `gpt-6.2-sol`.
5. Configure `ALLOWED_ORIGINS` with the exact production HTTPS origin(s).
6. Start the server with `npm start`.
7. Open `/api/health` on the deployed site and confirm it returns `aiConfigured: true`. This is a configuration check only, not proof that a model response succeeds.
8. Send test questions in English and Kiswahili and verify genuine responses.
9. Check API usage/spend limits and monitor costs.

Example local `.env` (never share or commit it):

```env
OPENAI_API_KEY=replace_with_your_secret_key
OPENAI_MODEL=gpt-6.2-sol
PORT=3000
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
TRUST_PROXY=0
```

For production, replace the local origins with the exact published HTTPS website origins. If the server is behind a trusted reverse proxy, only then configure `TRUST_PROXY=1`.

## API billing and security

OpenAI API usage is billed separately from a ChatGPT subscription. API calls may incur usage charges. Review current model pricing, billing settings and spend limits before enabling the provider. Use a restricted project key where suitable, monitor usage and do not enable automatic recharge unless you intend to.

Never expose the API key in frontend code. If a key is exposed, revoke it and create a replacement.

## Company knowledge and limitations

The local fallback uses `js/thommic-ai-local.js`. The generative AI mode uses the verified company facts and behaviour instructions defined in `server.js`. Each request includes up to 16 recent conversation messages. The server instructions tell the model to resolve follow-up references, avoid repetition, handle greetings and ordinary small talk naturally, answer common technology questions in plain language, and distinguish verified company facts from general technical knowledge and unknown company-specific details. Update both sources when published company information changes.

The assistant must not invent prices, service guarantees, delivery times, addresses, completed client projects, testimonials, certifications or employee details. It cannot access customer records, submit forms, create tickets, check a live calendar, reserve appointments or calculate a binding quotation. Visitors must use the relevant contact, quotation, consultation or WhatsApp route for human follow-up.

## Privacy behaviour

In local fallback mode, recent messages are processed by the browser and limited history is held in tab session storage. When the server confirms an AI provider is configured and available, relevant recent conversation messages are sent to the configured provider through the website server. The Privacy Policy has been updated to explain this hybrid behaviour. Visitors should not enter passwords, API keys, payment details or confidential information in chat.

## Run checks

```powershell
npm run check
```

The automated checks validate syntax, curated local responses, hybrid-mode configuration, and the presence of conversation-history/follow-up handling instructions. They do not verify a real provider response unless an API key is configured and a live test is performed. The generative model can answer much more broadly than the local fallback; the local fallback remains a limited, rule-based backup and cannot provide equivalent general intelligence. Company behaviour instructions are sent as the first developer message in the Responses API input, following current GPT-6.2 integration guidance.
