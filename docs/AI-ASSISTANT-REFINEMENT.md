# THOMMIC TECH AI Assistant — Refinement Update

## User-requested changes
- Reduced the floating chatbot launcher to a compact circular button.
- Used the existing transparent THOMMIC TECH logo as the chatbot launcher and assistant avatar.
- Improved contrast for the dark and light themes with clearer blue/cyan accents and readable message/input colours.
- Reduced the chat panel dimensions while retaining responsive sizing.
- Expanded the free local knowledge engine with answers for technology stack, industries, service packages, project timelines, domain/hosting, ongoing support and payment-term questions.
- Improved service keyword recognition for common natural-language requests such as e-commerce sites, Android/iOS apps, business automation, Wi-Fi installation and computer troubleshooting.
- Improved the fallback response so the assistant acknowledges uncertainty, asks what the visitor is trying to achieve and avoids inventing unpublished business facts.

## Important capability note
The assistant remains a browser-based, rule-and-knowledge-base chatbot. It does not become a generative AI model and cannot reliably answer arbitrary questions. It now covers more verified website topics and handles unknown questions more honestly. A future generative AI upgrade still requires a secure server-side AI provider integration.

## Verification
- `npm run check`: passed.
- 25 local assistant behaviour tests passed, including English and Kiswahili examples, service matching, pricing honesty, technology stack, industries, packages, timelines, hosting and payment-term boundaries.
- JavaScript syntax checks passed.
- Live browser visual testing and physical mobile-device testing remain outstanding.
