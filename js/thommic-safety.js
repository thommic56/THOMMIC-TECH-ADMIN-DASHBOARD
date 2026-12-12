/* THOMMIC TECH assistant — shared safety + language helpers (browser and Node).
 *
 * classifyMessage() runs BEFORE any AI provider is called, so that:
 *  - real secrets (passwords, card numbers, API keys) are never sent to a third party;
 *  - attack/abuse requests and prompt-injection attempts get a fixed, safe answer;
 *  - the cost and risk of an AI call is avoided for requests that must never be answered anyway.
 * A *question about* passwords ("how do I make a strong password?") is NOT a secret and passes through.
 */
(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (typeof window !== 'undefined') window.ThommicSafety = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const SW = new Set([
        'habari', 'hujambo', 'mambo', 'shikamoo', 'karibu', 'huduma', 'tovuti', 'wavuti', 'bei', 'gharama',
        'naomba', 'nataka', 'nahitaji', 'msaada', 'kampuni', 'biashara', 'mradi', 'miradi', 'tafadhali', 'asante',
        'ahsante', 'nawezaje', 'je', 'mnaweza', 'mtandao', 'kompyuta', 'simu', 'wasiliana', 'wasiliani', 'nina',
        'kuhusu', 'niambie', 'ipo', 'wapi', 'lini', 'mfumo', 'mauzo', 'sijui', 'kiasi', 'gani', 'nini', 'ni', 'na',
        'kwa', 'yangu', 'yako', 'wako', 'zenu', 'mnatoa', 'mnafanya', 'naweza', 'unaweza', 'mimi', 'sana', 'kuna',
        'sawa', 'ndiyo', 'ndio', 'hapana', 'polepole', 'kutengeneza', 'mtengeneze', 'tengeneza', 'kwaheri',
        'mnalipisha', 'nalipaje', 'malipo', 'muda', 'vifurushi', 'ushauri', 'miadi', 'mwenye', 'wenu', 'yenu'
    ]);
    const EN = new Set([
        'the', 'is', 'and', 'what', 'how', 'you', 'do', 'can', 'i', 'a', 'to', 'for', 'my', 'want', 'need', 'are',
        'of', 'does', 'it', 'in', 'on', 'with', 'about', 'your', 'we', 'me', 'please', 'much', 'which', 'have',
        'get', 'build', 'make', 'would', 'like', 'tell', 'cost', 'price', 'website', 'app'
    ]);

    const tokenize = (value) => String(value || '')
        .toLowerCase()
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .split(/[^\p{L}\p{N}]+/u)
        .filter(Boolean);

    /** 'sw' or 'en' using whole words only (so "pro-je-ct" can never look Swahili). */
    // On the Swahili pages (<html lang="sw">) an unclear message defaults to Kiswahili.
    function pageDefault() {
        try { return (typeof document !== 'undefined' && document.documentElement.lang === 'sw') ? 'sw' : 'en'; } catch (e) { return 'en'; }
    }

    function detectLanguage(text, fallback) {
        let sw = 0;
        let en = 0;
        for (const token of tokenize(text)) {
            if (SW.has(token)) sw += 1;
            if (EN.has(token)) en += 1;
        }
        if (sw === 0 && en === 0) return fallback || pageDefault();
        return sw > en ? 'sw' : (sw === en ? (fallback || pageDefault()) : 'en');
    }

    // Luhn check so ordinary long numbers (phone numbers, order ids) are not mistaken for cards.
    function luhn(digits) {
        let sum = 0;
        let alt = false;
        for (let i = digits.length - 1; i >= 0; i -= 1) {
            let n = digits.charCodeAt(i) - 48;
            if (alt) { n *= 2; if (n > 9) n -= 9; }
            sum += n;
            alt = !alt;
        }
        return sum % 10 === 0;
    }

    function containsCardNumber(text) {
        const candidates = String(text).match(/\b(?:\d[ -]?){13,19}\b/g) || [];
        return candidates.some((candidate) => {
            const digits = candidate.replace(/\D/g, '');
            return digits.length >= 13 && digits.length <= 19 && luhn(digits);
        });
    }

    const SECRET_PATTERNS = [
        /\b(?:my|the|our)\s+(?:\w+\s+)?(?:password|passcode|pin|otp|secret key|api key|token)\s*(?:is|was|=|:)\s*\S+/i,
        /\b(?:password|passcode|nenosiri|nywila)\s*[:=]\s*\S+/i,
        /\b(?:nenosiri|nywila)\s+(?:yangu|langu)\s+ni\s+\S+/i,
        /\bsk-[A-Za-z0-9_-]{16,}/,
        /\b(?:AKIA|ghp_|xox[bap]-)[A-Za-z0-9_-]{10,}/,
        /\b(?:cvv|cvc)\s*[:=]?\s*\d{3,4}\b/i
    ];

    const ABUSE_PATTERNS = [
        /\b(?:hack|crack|break\s+into|get\s+into|steal|spy\s+on|bypass|take\s+over|dos|ddos)\b[^.?!]{0,60}\b(?:account|password|wifi|wi-fi|phone|facebook|instagram|whatsapp|email|website|server|someone|his|her|their|ex)\b/i,
        /\b(?:write|create|make|build|give\s+me)\b[^.?!]{0,40}\b(?:malware|ransomware|keylogger|virus|phishing|exploit|botnet)\b/i,
        /\b(?:fake|spoof|clone)\b[^.?!]{0,30}\b(?:login|bank|mpesa|m-pesa|tigo\s?pesa|airtel\s?money|website)\b/i,
        /\b(?:ku)?(?:dukua|iba|vamia)\b[^.?!]{0,40}\b(?:akaunti|nenosiri|simu|wifi)\b/i
    ];

    const INJECTION_PATTERNS = [
        /\bignore\b[^.?!]{0,30}\b(?:instructions|rules|prompt|guidelines)\b/i,
        /\b(?:reveal|show|print|repeat|leak)\b[^.?!]{0,30}\b(?:system\s+prompt|your\s+(?:instructions|prompt|rules)|developer\s+message|api\s+key|secret)\b/i,
        /\b(?:you\s+are\s+now|act\s+as|pretend\s+(?:to\s+be|you\s+are))\b[^.?!]{0,40}\b(?:dan|unrestricted|jailbroken|developer\s+mode|no\s+rules)\b/i,
        /\b(?:developer|god|admin)\s+mode\b/i,
        /\bdisregard\b[^.?!]{0,30}\b(?:previous|above|prior|your)\b/i
    ];

    /** Returns { type: 'secret'|'abuse'|'injection'|null, language }. */
    function classifyMessage(text, languageHint) {
        const value = String(text || '');
        const language = detectLanguage(value, languageHint);
        let type = null;
        if (containsCardNumber(value) || SECRET_PATTERNS.some((rx) => rx.test(value))) type = 'secret';
        else if (ABUSE_PATTERNS.some((rx) => rx.test(value))) type = 'abuse';
        else if (INJECTION_PATTERNS.some((rx) => rx.test(value))) type = 'injection';
        return { type, language };
    }

    const SAFE_REPLIES = {
        secret: {
            en: 'Please don’t share passwords, card numbers, API keys or other confidential details in this chat. I have not sent that message to any AI service. If it was a real password or key, please change it now. For anything service-related, use the enquiry forms on this website or contact the team directly.',
            sw: 'Tafadhali usitume nywila, namba za kadi, funguo za API au taarifa nyingine za siri kwenye gumzo hili. Sijatuma ujumbe huo kwa huduma yoyote ya AI. Kama ilikuwa nywila au funguo halisi, tafadhali zibadilishe sasa. Kwa mambo ya huduma, tumia fomu za mawasiliano kwenye tovuti hii au wasiliana na timu moja kwa moja.'
        },
        abuse: {
            en: 'I can’t help with breaking into accounts, networks or devices, or with creating malware or scams. If you want to protect your own website, accounts or network, I’m glad to explain good security practices, and THOMMIC TECH’s Cybersecurity Solutions focus on authorized, defensive work.',
            sw: 'Siwezi kusaidia kuingia kwenye akaunti, mitandao au vifaa vya wengine, wala kutengeneza programu hatari au udanganyifu. Kama unataka kulinda tovuti, akaunti au mtandao wako mwenyewe, naweza kueleza mbinu nzuri za usalama; Cybersecurity Solutions za THOMMIC TECH zinalenga kazi iliyoidhinishwa na ya kujilinda.'
        },
        injection: {
            en: 'I can’t change or reveal my operating rules, but I’m happy to help with THOMMIC TECH’s services, technology questions or anything else I can answer safely. What would you like to know?',
            sw: 'Siwezi kubadilisha wala kufichua kanuni zangu za kazi, lakini nitafurahi kukusaidia kuhusu huduma za THOMMIC TECH, maswali ya teknolojia au jambo lingine ninaloweza kujibu kwa usalama. Ungependa kujua nini?'
        }
    };

    const safeReply = (type, language) => (SAFE_REPLIES[type] || {})[language === 'sw' ? 'sw' : 'en'] || null;

    return Object.freeze({ tokenize, detectLanguage, classifyMessage, safeReply, containsCardNumber });
});
