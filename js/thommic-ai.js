(() => {
    'use strict';

    const CHAT_STORAGE_KEY = 'thommic-tech-ai-chat-v1';
    const CHAT_ID_KEY = 'thommic-tech-ai-conversation-id-v1';
    const getConversationId = () => {
        try { let id = sessionStorage.getItem(CHAT_ID_KEY); if (!id) { id = crypto.randomUUID(); sessionStorage.setItem(CHAT_ID_KEY, id); } return id; }
        catch { return ''; }
    };
    const WELCOME_TEXT = tt('Hello! I’m the THOMMIC TECH chat assistant. What would you like to talk about? You can ask me in English or Kiswahili.');
    const MAX_LOCAL_MESSAGES = 16;

    const safeReadHistory = () => {
        try {
            const parsed = JSON.parse(sessionStorage.getItem(CHAT_STORAGE_KEY) || '[]');
            if (!Array.isArray(parsed)) return [];
            return parsed.filter((item) => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
                .slice(-MAX_LOCAL_MESSAGES);
        } catch {
            return [];
        }
    };

    const compactHistory = (messages) => {
        const selected = [];
        let total = 0;
        for (const message of [...messages].reverse()) {
            const size = String(message.content || '').length;
            if (selected.length >= MAX_LOCAL_MESSAGES || total + size > 9000) break;
            selected.unshift(message);
            total += size;
        }
        return selected;
    };

    const safeSaveHistory = (messages) => {
        try {
            sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(compactHistory(messages)));
        } catch {
            // The assistant continues to work for this page view if session storage is unavailable.
        }
    };

    const createElement = (tag, className, text) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (typeof text === 'string') node.textContent = text;
        return node;
    };

    function buildChatWidget() {
        if (document.getElementById('ttAiWidget')) return;

        const widget = createElement('div', 'tt-ai-widget');
        widget.id = 'ttAiWidget';

        const launcher = createElement('button', 'tt-ai-launcher');
        launcher.type = 'button';
        launcher.id = 'ttAiLauncher';
        launcher.setAttribute('aria-label', tt('Open THOMMIC TECH AI Assistant'));
        launcher.setAttribute('aria-controls', 'ttAiPanel');
        launcher.setAttribute('aria-expanded', 'false');
        launcher.title = tt('Chat with THOMMIC TECH AI');
        const launcherLogo = document.createElement('img');
        launcherLogo.src = (window.THOMMIC_ROOT || '') + 'assets/images/thommic-tech-logo.png';
        launcherLogo.alt = '';
        launcherLogo.width = 32;
        launcherLogo.height = 32;
        launcherLogo.loading = 'eager';
        launcher.append(launcherLogo);
        const launcherLabel = createElement('span', 'visually-hidden', 'Open THOMMIC TECH Assistant');
        launcher.append(launcherLabel);
        launcher.append(createElement('span', 'tt-ai-launcher-dot')); 

        const panel = createElement('section', 'tt-ai-panel');
        panel.id = 'ttAiPanel';
        panel.hidden = true;
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-modal', 'false');
        panel.setAttribute('aria-labelledby', 'ttAiTitle');
        panel.setAttribute('aria-describedby', 'ttAiStatus');

        const header = createElement('header', 'tt-ai-header');
        const brand = createElement('div', 'tt-ai-brand');
        const brandLogo = document.createElement('img');
        brandLogo.src = (window.THOMMIC_ROOT || '') + 'assets/images/thommic-tech-logo.png';
        brandLogo.alt = '';
        brandLogo.width = 38;
        brandLogo.height = 38;
        brandLogo.loading = 'lazy';
        const brandCopy = createElement('div', 'tt-ai-brand-copy');
        const brandTitle = createElement('strong', '', 'THOMMIC TECH');
        brandTitle.id = 'ttAiTitle';
        const status = createElement('span', 'tt-ai-status', tt('CONNECTING…'));
        status.id = 'ttAiStatus';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        brandCopy.append(brandTitle, status);
        brand.append(brandLogo, brandCopy);

        const controls = createElement('div', 'tt-ai-header-actions');
        const clearButton = createElement('button', 'tt-ai-icon-button');
        clearButton.type = 'button';
        clearButton.setAttribute('aria-label', tt('Start a new chat'));
        clearButton.title = tt('Start a new chat');
        clearButton.innerHTML = '<i class="bi bi-arrow-clockwise" aria-hidden="true"></i>';
        const closeButton = createElement('button', 'tt-ai-icon-button');
        closeButton.type = 'button';
        closeButton.setAttribute('aria-label', tt('Close chat'));
        closeButton.title = tt('Close chat');
        closeButton.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';
        controls.append(clearButton, closeButton);
        header.append(brand, controls);

        const messages = createElement('div', 'tt-ai-messages');
        messages.id = 'ttAiMessages';
        messages.setAttribute('role', 'log');
        messages.setAttribute('aria-live', 'polite');
        messages.setAttribute('aria-relevant', 'additions text');
        messages.setAttribute('aria-label', tt('Chat messages'));

        const form = createElement('form', 'tt-ai-form');
        form.id = 'ttAiForm';
        const input = document.createElement('textarea');
        input.id = 'ttAiInput';
        input.name = 'message';
        input.rows = 1;
        input.maxLength = 1600;
        input.placeholder = tt('Type your message…');
        input.setAttribute('aria-label', tt('Type your message'));
        input.autocomplete = 'off';
        input.required = true;
        const send = createElement('button', 'tt-ai-send');
        send.type = 'submit';
        send.setAttribute('aria-label', tt('Send message'));
        send.title = tt('Send message (Enter)');
        send.disabled = true; // enabled as soon as there is something to send
        send.innerHTML = '<svg class="tt-ai-send-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false"><path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z"/></svg><span class="tt-ai-send-label">' + tt('Send') + '</span>';
        form.append(input, send);

        const note = createElement('p', 'tt-ai-note', tt('Press Enter to send, Shift+Enter for a new line. Messages sent to our online assistant may be stored for support and service improvement. Please don’t share passwords or payment details.'));

        panel.append(header, messages, form, note);
        widget.append(panel, launcher);
        document.body.append(widget);

        return { widget, launcher, panel, messages, form, input, send, closeButton, clearButton, status };
    }

    function init() {
        const nodes = buildChatWidget();
        if (!nodes) return;

        const { launcher, panel, messages, form, input, send, closeButton, clearButton, status } = nodes;
        let history = safeReadHistory();
        let isSending = false;
        let previousFocus = null;

        const configuredMode = window.THOMMIC_AI_CONFIG?.mode || 'hybrid';
        const assistantMode = ['local', 'hybrid', 'api'].includes(configuredMode) ? configuredMode : 'hybrid';
        const canTryGenerativeAI = assistantMode !== 'local';
        let apiModeReady = false;
        let apiCheckComplete = !canTryGenerativeAI;
        let apiCheckPromise = Promise.resolve(false);

        const setAssistantStatus = (label, state = 'is-ready') => {
            status.textContent = label;
            status.classList.remove('is-ready', 'is-offline', 'is-connecting');
            status.classList.add(state);
        };

        if (!canTryGenerativeAI) {
            setAssistantStatus(tt('● CHAT READY'));
        } else {
            setAssistantStatus(tt('● CONNECTING…'), 'is-connecting');
            apiCheckPromise = fetch('/api/health', { headers: { 'Accept': 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(4500) })
                .then((response) => response.ok ? response.json() : Promise.reject(new Error('Health check failed')))
                .then((data) => {
                    apiModeReady = Boolean(data.aiConfigured);
                    apiCheckComplete = true;
                    setAssistantStatus(
                        apiModeReady ? tt('● AI CHAT READY') : tt('● CHAT READY'),
                        'is-ready'
                    );
                    return apiModeReady;
                })
                .catch(() => {
                    apiModeReady = false;
                    apiCheckComplete = true;
                    setAssistantStatus(tt('● CHAT READY'), 'is-ready');
                    return false;
                });
        }

        const scrollMessages = () => { messages.scrollTop = messages.scrollHeight; };

        const addMessage = (role, content, options = {}) => {
            const row = createElement('div', `tt-ai-message-row ${role === 'user' ? 'is-user' : 'is-assistant'}`);
            if (role === 'assistant') {
                const avatar = document.createElement('img');
                avatar.className = 'tt-ai-message-avatar';
                avatar.src = (window.THOMMIC_ROOT || '') + 'assets/images/thommic-tech-logo.png';
                avatar.alt = '';
                avatar.width = 25;
                avatar.height = 25;
                avatar.loading = 'lazy';
                row.append(avatar);
            }
            const bubble = createElement('div', 'tt-ai-bubble', content);
            bubble.setAttribute('dir', 'auto');
            row.append(bubble);
            messages.append(row);
            if (!options.noScroll) scrollMessages();
            return row;
        };

        const renderHistory = () => {
            messages.replaceChildren();
            if (!history.length) {
                addMessage('assistant', WELCOME_TEXT, { noScroll: true });
            } else {
                history.forEach((message) => addMessage(message.role, message.content, { noScroll: true }));
            }
            scrollMessages();
        };

        const setBusy = (busy) => {
            isSending = busy;
            input.disabled = busy;
            send.innerHTML = busy
                ? '<span class="tt-ai-send-spinner" aria-hidden="true"></span><span class="tt-ai-send-label">' + tt('Sending') + '</span>'
                : '<svg class="tt-ai-send-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false"><path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z"/></svg><span class="tt-ai-send-label">' + tt('Send') + '</span>';
            send.classList.toggle('is-busy', busy);
            form.classList.toggle('is-busy', busy);
            syncSend();
        };

        // The button is only active when there is text to send and no message is in progress.
        const syncSend = () => {
            send.disabled = isSending || !input.value.trim();
        };

        const showTyping = () => {
            const row = createElement('div', 'tt-ai-message-row is-assistant tt-ai-typing-row');
            const avatar = document.createElement('img');
            avatar.className = 'tt-ai-message-avatar';
            avatar.src = (window.THOMMIC_ROOT || '') + 'assets/images/thommic-tech-logo.png';
            avatar.alt = '';
            avatar.width = 25;
            avatar.height = 25;
            const bubble = createElement('div', 'tt-ai-bubble tt-ai-typing');
            bubble.innerHTML = '<span></span><span></span><span></span><span class="visually-hidden">' + tt('Assistant is typing') + '</span>';
            row.append(avatar, bubble);
            messages.append(row);
            scrollMessages();
            return row;
        };

        const showError = (message) => {
            addMessage('assistant', message);
        };

        const sendMessage = async (rawText) => {
            const content = String(rawText || '').trim();
            if (!content || isSending) return;
            if (content.length > 1600) {
                showError(tt('Please keep each message under 1,600 characters.'));
                return;
            }

            // Safety precheck (shared with the server): real secrets, attack requests and
            // prompt-injection never leave the browser, and secrets are not kept in history.
            const safety = window.ThommicSafety ? window.ThommicSafety.classifyMessage(content, undefined) : { type: null };

            addMessage('user', content);
            history.push({ role: 'user', content: safety.type === 'secret' ? '[message withheld for privacy]' : content });
            history = compactHistory(history);
            safeSaveHistory(history);
            input.value = '';
            input.style.height = 'auto';
            setBusy(true);
            const typing = showTyping();

            try {
                let replyText = '';

                // If a visitor sends immediately after opening the widget, wait briefly for
                // the server capability check so the first reply can use AI when available.
                if (canTryGenerativeAI && !apiCheckComplete) {
                    await apiCheckPromise;
                }

                if (safety.type) {
                    replyText = window.ThommicSafety.safeReply(safety.type, safety.language);
                } else if (canTryGenerativeAI && apiModeReady) {
                    try {
                        const response = await fetch('/api/chat', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                            body: JSON.stringify({ messages: compactHistory(history), lang: window.THOMMIC_LANG, conversation_id: getConversationId() }),
                            signal: AbortSignal.timeout(35000)
                        });
                        const data = await response.json().catch(() => ({}));
                        if (!response.ok) throw new Error(data.error || 'The AI service could not complete the request.');
                        if (data.fallback === true) {
                            // The server's accuracy check rejected the AI draft for THIS message only.
                            // Answer from verified company knowledge; keep AI available for the next one.
                            replyText = window.ThommicLocalAssistant.reply(content, history.slice(0, -1));
                        } else {
                            if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('The AI service returned an empty response.');
                            replyText = data.reply.trim().slice(0, 6000);
                            setAssistantStatus(tt('● AI ONLINE'), 'is-ready');
                        }
                    } catch (apiError) {
                        // One provider/network failure switches this page session to local mode,
                        // preventing repeated delays while preserving a useful response path.
                        apiModeReady = false;
                        setAssistantStatus(tt('● CHAT MODE ACTIVE'), 'is-offline');
                        const localReply = window.ThommicLocalAssistant.reply(content, history.slice(0, -1));
                        replyText = `${tt('The advanced AI service is unavailable right now. I’ll use THOMMIC TECH’s built-in information instead.')}\n\n${localReply}`;
                    }
                } else {
                    // Hybrid mode uses the free local assistant until the server confirms
                    // that a provider is configured. Static hosting and Live Server still work.
                    await new Promise((resolve) => window.setTimeout(resolve, 220));
                    replyText = window.ThommicLocalAssistant.reply(content, history.slice(0, -1));
                }

                typing.remove();
                addMessage('assistant', replyText);
                history.push({ role: 'assistant', content: replyText });
                history = compactHistory(history);
                safeSaveHistory(history);
            } catch (error) {
                typing.remove();
                showError(tt('I couldn’t process that message just now. Please try again in a moment.'));
            } finally {
                setBusy(false);
                input.focus();
            }
        };

        const openChat = () => {
            previousFocus = document.activeElement;
            panel.hidden = false;
            launcher.setAttribute('aria-expanded', 'true');
            launcher.classList.add('is-open');
            renderHistory();
            input.focus();
        };

        const closeChat = () => {
            panel.hidden = true;
            launcher.setAttribute('aria-expanded', 'false');
            launcher.classList.remove('is-open');
            if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
            else launcher.focus();
        };

        launcher.addEventListener('click', () => {
            if (panel.hidden) openChat();
            else closeChat();
        });
        closeButton.addEventListener('click', closeChat);
        clearButton.addEventListener('click', () => {
            history = [];
            safeSaveHistory(history);
            try { sessionStorage.removeItem(CHAT_ID_KEY); } catch {}
            renderHistory();
            input.focus();
        });

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            sendMessage(input.value);
        });

        input.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                form.requestSubmit();
            }
        });
        input.addEventListener('input', () => {
            syncSend();
            input.style.height = 'auto';
            input.style.height = `${Math.min(input.scrollHeight, 110)}px`;
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !panel.hidden) closeChat();
        });

        renderHistory();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
