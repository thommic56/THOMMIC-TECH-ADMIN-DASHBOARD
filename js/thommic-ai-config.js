/*
 * THOMMIC TECH assistant operating mode.
 *
 * hybrid (recommended):
 *   - Uses the secure server-side AI endpoint when a provider key is configured.
 *   - Automatically falls back to the free browser-based company assistant
 *     when no key/server is available or the AI request fails.
 *
 * local: always use the free browser-based assistant; no server/API required.
 * api: compatibility alias for hybrid behaviour (AI when available, local fallback).
 *
 * Never put an AI provider secret in this file or any browser JavaScript.
 */
window.THOMMIC_AI_CONFIG = Object.freeze({
    mode: 'hybrid'
});
