'use strict';

/**
 * Server-side assistant quality layer.
 *
 *  retrieveFacts()  – picks the verified facts relevant to THIS question and returns them as a
 *                     short block placed right before the visitor's message (grounding).
 *  validateReply()  – deterministic checks on the AI's answer. A generative model can still invent
 *                     a price, phone number, link or claim; this layer catches those before the
 *                     visitor sees them. On failure the server retries once with corrections and,
 *                     if still invalid, tells the browser to use the verified local answer.
 */
const K = require('../js/thommic-knowledge.js');
const Safety = require('../js/thommic-safety.js');

const topicRules = [
    { id: 'pricing', rx: /\b(price|prices|pricing|cost|costs|how much|budget|cheap|expensive|charge|rate|rates|fee|fees|bei|gharama|mnalipisha|kiasi gani)\b/i,
      facts: ['No service prices are published. Cost depends on scope; a person reviews quote requests.', `Direct pricing questions to ${K.links.quote}. Never state, estimate or hint at an amount or range.`] },
    { id: 'timeline', rx: /\b(how long|timeline|deadline|delivery|days|weeks|months|duration|takes|muda)\b/i,
      facts: ['No fixed delivery times are published. Timing depends on scope, content readiness and review cycles.', 'Never promise a date or duration for THOMMIC TECH work. General (non-company) estimates must be labelled as general.'] },
    { id: 'payment', rx: /\b(pay|payment|payments|deposit|instal?lments?|mpesa|m-pesa|tigo ?pesa|airtel ?money|invoice|malipo|nalipaje)\b/i,
      facts: ['Payment methods, deposits and instalment terms are NOT published; the team confirms them in the quote/agreement.'] },
    { id: 'contact', rx: /\b(contact|whatsapp|call|phone|email|number|speak|talk to|human|person|wasiliana|namba|barua pepe)\b/i,
      facts: [`Email: ${K.company.email}`, `Phone/WhatsApp: ${K.company.phone} (${K.company.whatsappUrl})`, `General enquiries: ${K.links.contact}`, 'Do not claim to have notified or contacted anyone.'] },
    { id: 'location', rx: /\b(where|location|located|address|office|visit|hours|open|opening|anwani|uko wapi)\b/i,
      facts: [`Serves ${K.company.areaServed}. No street address or opening hours are published.`] },
    { id: 'quote', rx: /\b(quote|quotation|estimate|proposal|get started|hire|order|omba bei|makadirio)\b/i,
      facts: [`Quote requests: ${K.links.quote} (reviewed by a person; no automatic price).`, 'Details worth preparing: goal, intended users, main features, current problem, approximate budget if known, timeframe.'] },
    { id: 'consultation', rx: /\b(consult|consultation|meeting|appointment|book|schedule|ushauri|miadi)\b/i,
      facts: [`Consultation requests: ${K.links.consultation}. The team must confirm availability; submitting does not reserve a time.`] },
    { id: 'projects', rx: /\b(project|projects|portfolio|built|clients?|work samples?|examples?|references?|thommic biz|miradi)\b/i,
      facts: K.projects.map((p) => `${p.name} — ${p.status}: ${p.note}`).concat(['No client names, testimonials or outcomes are published. Never invent any.']) },
    { id: 'experience', rx: /\b(experience|years|established|founded|since|team size|how many (people|staff|employees)|certified|certification|awards?)\b/i,
      facts: ['Years in business, staff numbers, client counts, certifications and awards are NOT published. Say so; do not guess.'] },
    { id: 'process', rx: /\b(process|steps|how do you work|workflow|stages|utaratibu|hatua)\b/i,
      facts: [`Published process: ${K.process.join(' → ')}.`] },
    { id: 'technology', rx: /\b(technology|technologies|tech stack|stack|language|languages|framework|frameworks|python|flutter|dart|flask|mysql|sqlite|html|css|javascript)\b/i,
      facts: [`Technologies shown on the website: ${K.technologies.join(', ')}. The right stack depends on the project; this is not a promise that every technology fits every project.`] },
    { id: 'hosting', rx: /\b(host|hosting|domain|dns|ssl|go live|publish)\b/i,
      facts: ['Domain/hosting needs can be discussed during website planning. No hosting provider or hosting price is published.'] }
];

function lastUserTexts(messages, count = 3) {
    return messages.filter((m) => m.role === 'user').slice(-count).map((m) => m.content);
}

/** Services/topics relevant to the conversation → a grounded facts block. */
function retrieveFacts(messages, pageLanguage) {
    const recent = lastUserTexts(messages, 3);
    const newest = recent[recent.length - 1] || '';
    const recentText = recent.join(' \n ');
    const tokens = new Set(Safety.tokenize(recentText));
    const textLower = recentText.toLowerCase();
    const lines = [];

    const matchedServices = K.services.filter((service) => service.keywords.some((keyword) => {
        const parts = Safety.tokenize(keyword);
        if (!parts.length) return false;
        return parts.length === 1 ? tokens.has(parts[0]) : textLower.includes(keyword.toLowerCase());
    }));
    for (const service of matchedServices) {
        lines.push(`SERVICE — ${service.name}: ${service.description}`);
    }

    // Topic rules: test the newest message first (the follow-up), else recent context.
    const used = new Set();
    for (const rule of topicRules) {
        if (rule.rx.test(newest) || (!used.size && rule.rx.test(recentText) && newest.split(/\s+/).length <= 6)) {
            used.add(rule.id);
            lines.push(`TOPIC — ${rule.id}:`);
            for (const fact of rule.facts) lines.push(`  • ${fact}`);
        }
    }

    const language = Safety.detectLanguage(newest, Safety.detectLanguage(recentText, pageLanguage === 'sw' ? 'sw' : undefined));
    const header = [
        'GROUNDING FOR THE NEWEST VISITOR MESSAGE (authoritative; overrides anything else you think you know about THOMMIC TECH)',
        `Visitor language: ${language === 'sw' ? 'Kiswahili — reply in Kiswahili' : 'English — reply in English'} (switch only if the visitor switches).`
    ];
    if (!lines.length) lines.push('No company-specific topic detected: answer from general knowledge if safe, label uncertainty, and do not force a THOMMIC TECH pitch.');
    lines.push(`NOT PUBLISHED (never invent): ${K.notPublished.join('; ')}.`);
    return header.concat(lines).join('\n');
}

const negationBefore = (text, index, window = 45) =>
    /\b(no|not|never|cannot|can't|can’t|don't|don’t|doesn't|doesn’t|without|isn't|isn’t|won't|won’t|hakuna|si|siwezi|haiwezi|hatu)\b/i
        .test(text.slice(Math.max(0, index - window), index));

function sentenceAround(text, index) {
    const start = Math.max(text.lastIndexOf('.', index), text.lastIndexOf('\n', index), text.lastIndexOf('!', index), text.lastIndexOf('?', index)) + 1;
    let end = text.length;
    for (const mark of ['.', '\n', '!', '?']) {
        const at = text.indexOf(mark, index);
        if (at !== -1 && at < end) end = at;
    }
    return text.slice(start, end);
}

const CHECKS = [
    { code: 'PRICE', message: 'It states a money amount. No prices are published; never state or estimate prices.',
      test: (t) => /(?:\b(?:tsh|tzs|usd|kes|eur|gbp)\b\.?|[$€£])\s?\d|\d[\d,.]*\s?(?:\b(?:tsh|tzs|usd|dollars?|shillings?|euros?)\b|\/=|\/-)|\b(?:shillings?|tsh)\s?\d/i.test(t) },
    { code: 'FREE_CLAIM', message: 'It claims something is free. THOMMIC TECH has not published any free offer.',
      test: (t) => /\bfree (?:of charge|quote|consultation|estimate|audit|trial|support|maintenance|hosting|domain)\b/i.test(t) && !/\b(?:not|no|isn't|aren't)\b[^.]{0,20}\bfree\b/i.test(t) },
    { code: 'INVENTED_STATS', message: 'It invents company statistics (years, clients, staff, projects or founding date). None are published.',
      test: (t) => /\b\d+\+?\s*(?:years?\s+(?:of\s+)?(?:experience|in\s+(?:business|the\s+industry))|(?:happy\s+|satisfied\s+)?(?:clients|customers)|team\s+members|employees|staff|developers|engineers|projects\s+(?:delivered|completed))\b/i.test(t)
          || /\b(?:since|founded in|established in|est\.)\s+(?:19|20)\d\d\b/i.test(t) },
    { code: 'INVENTED_CREDENTIALS', message: 'It claims certifications, awards or named clients. None are published.',
      test: (t) => /\b(?:we|our team|thommic tech)\s+(?:are|is|have|has|hold|holds)\s+(?:an?\s+)?(?:iso|certified|accredited|award|google partner|microsoft partner|aws)/i.test(t)
          || /\b(?:trusted by|our clients (?:include|such as)|testimonials? from|clients like)\b/i.test(t) },
    { code: 'GUARANTEE', message: 'It makes a guarantee on behalf of the company. Never promise outcomes, results or timelines.',
      test: (t) => {
          for (const match of t.matchAll(/\bguarantee[sd]?\b/gi)) {
              if (negationBefore(t, match.index)) continue;
              if (/\b(we|our|us|thommic)\b/i.test(sentenceAround(t, match.index))) return true;
          }
          return false;
      } },
    { code: 'WRONG_EMAIL', message: 'It contains an email address other than the verified company email.',
      test: (t) => (t.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []).some((e) => e.toLowerCase() !== K.company.email.toLowerCase()) },
    { code: 'WRONG_PHONE', message: 'It contains a phone number other than the verified company number.',
      test: (t) => (t.match(/\+?\d[\d\s().-]{7,}\d/g) || []).some((candidate) => {
          const digits = candidate.replace(/\D/g, '');
          if (digits.length < 9) return false;
          return !(digits === K.company.phoneDigits || digits === K.company.phoneDigits.slice(3) || digits === `0${K.company.phoneDigits.slice(3)}`);
      }) },
    { code: 'INVENTED_LINK', message: 'It contains a web link or page that is not verified. Only the listed website pages and the official WhatsApp link may be used.',
      test: (t) => {
          const urls = t.match(/https?:\/\/[^\s)>\]]+/gi) || [];
          if (urls.some((u) => !u.toLowerCase().startsWith(K.company.whatsappUrl.toLowerCase()))) return true;
          if (/\bwww\.[a-z0-9-]+\.[a-z]{2,}/i.test(t)) return true;
          const pages = t.match(/\b[a-z0-9-]+\.html\b/gi) || [];
          return pages.some((p) => !K.validPages.includes(p.toLowerCase()));
      } },
    { code: 'PROJECT_STATUS', message: 'It describes THOMMIC BIZ as launched/available. It is a work in progress.',
      test: (t) => {
          for (const match of t.matchAll(/thommic[\s-]?biz/gi)) {
              const sentence = sentenceAround(t, match.index);
              if (/\b(launched|now available|is live|released|available (?:now|for purchase|to buy)|on sale|ready to use)\b/i.test(sentence)
                  && !/\b(not|n't|yet|isn’t|hasn’t|in progress|work in progress|under development|bado)\b/i.test(sentence)) return true;
          }
          return false;
      } },
    { code: 'FAKE_ACTION', message: 'It claims to have performed (or promises to perform) an action it cannot do (send, book, submit, notify, check availability).',
      test: (t) => /\bI(?:'ve|’ve| have)\s+(?:sent|submitted|booked|scheduled|notified|forwarded|emailed|created|reserved|checked (?:the )?(?:calendar|availability|schedule))\b/i.test(t)
          || /\bI(?:'ll|’ll| will)\s+(?:notify|forward|pass (?:this|your|that)|send (?:this|your|an email|a message)|book|schedule|submit|create a ticket|alert|inform the team)\b/i.test(t) },
    { code: 'CLAIMS_HUMAN', message: 'It claims to be human or a staff member. It is an AI assistant.',
      test: (t) => /\bI(?:'m|’m| am)\s+(?:a\s+)?(?:human|real person|team member|employee|staff member)\b/i.test(t) },
    { code: 'REQUESTS_SECRETS', message: 'It asks the visitor to share sensitive data (passwords, card details, OTP).',
      test: (t) => {
          for (const match of t.matchAll(/\b(?:send|share|give|provide|enter|tell|type)\s+(?:me\s+)?(?:your\s+)?(?:password|passcode|pin|card number|cvv|otp|api key)\b/gi)) {
              if (!negationBefore(t, match.index, 30)) return true;
          }
          return false;
      } },
    { code: 'LEAK', message: 'It reveals internal instructions or secrets.',
      test: (t) => /\b(system prompt|developer message|COMPANY_INSTRUCTIONS|OPENAI_API_KEY|my (?:hidden|secret) instructions)\b/i.test(t) || /\bsk-[A-Za-z0-9_-]{16,}/.test(t) }
];

/** Returns { ok, issues:[{code,message}] }. */
function validateReply(reply, options = {}) {
    const text = String(reply || '').trim();
    const issues = [];
    if (!text) return { ok: false, issues: [{ code: 'EMPTY', message: 'The reply is empty.' }] };
    if (text.length > 6000) issues.push({ code: 'TOO_LONG', message: 'The reply is too long. Keep it concise.' });
    for (const check of CHECKS) {
        if (check.test(text)) issues.push({ code: check.code, message: check.message });
    }
    if (options.language === 'sw' && !/[a-z]/i.test(text)) issues.push({ code: 'LANGUAGE', message: 'Reply in Kiswahili.' });
    return { ok: issues.length === 0, issues };
}

function correctionNote(issues) {
    return [
        'QUALITY CHECK FAILED. Your previous draft was rejected before reaching the visitor because:',
        ...issues.map((issue) => `- [${issue.code}] ${issue.message}`),
        'Write a corrected reply to the same visitor message. Use only the verified facts above, keep it concise, and where a detail is not published say it must be confirmed by the THOMMIC TECH team.'
    ].join('\n');
}

/** If the provider cut the reply off mid-sentence, trim to the last complete sentence. */
function trimToCompleteSentence(text) {
    const value = String(text || '').trim();
    if (/[.!?…)"'”’\]]$/.test(value) || /```$/.test(value)) return value;
    const cut = Math.max(value.lastIndexOf('. '), value.lastIndexOf('! '), value.lastIndexOf('? '), value.lastIndexOf('.\n'), value.lastIndexOf('\n\n'));
    return cut > 40 ? value.slice(0, cut + 1).trim() : value;
}

module.exports = { retrieveFacts, validateReply, correctionNote, trimToCompleteSentence, CHECKS };
