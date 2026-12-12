/* THOMMIC TECH free local assistant knowledge engine.
 * Curated company information + scored intent matching. It does not call an AI API.
 * Company facts live in thommic-knowledge.js; safety/language helpers in thommic-safety.js.
 */
(() => {
    'use strict';

    const K = (typeof window !== 'undefined' && window.ThommicKnowledge) || require('./thommic-knowledge.js');
    const Safety = (typeof window !== 'undefined' && window.ThommicSafety) || require('./thommic-safety.js');

    const COMPANY = {
        name: K.company.name,
        email: K.company.email,
        phone: K.company.phone,
        whatsapp: `${K.company.whatsappUrl}?text=Hello%20THOMMIC%20TECH%2C%20I%20would%20like%20to%20speak%20with%20your%20team.`,
        quote: K.links.quote,
        consultation: K.links.consultation,
        contact: K.links.contact,
        servicesPage: K.links.servicesPage,
        projectsPage: K.links.projectsPage
    };

    const SERVICES = K.services;

    // ---------- Matching primitives (whole words, light typo tolerance) ----------
    const tokenize = Safety.tokenize;

    const stem = (word) => (word.length > 4 ? word.replace(/(ing|ed|es|s)$/, '') : word);

    // Optimal-string-alignment distance (counts a swap such as "desing" -> "design" as 1).
    function editDistance(a, b, limit) {
        if (Math.abs(a.length - b.length) > limit) return limit + 1;
        const rows = [];
        for (let i = 0; i <= a.length; i += 1) {
            rows[i] = [i];
            for (let j = 1; j <= b.length; j += 1) rows[i][j] = i === 0 ? j : 0;
        }
        for (let i = 1; i <= a.length; i += 1) {
            for (let j = 1; j <= b.length; j += 1) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
                if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                    rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
                }
            }
        }
        return rows[a.length][b.length];
    }

    function tokenMatches(token, target) {
        if (token === target) return true;
        if (stem(token) === stem(target)) return true;
        // Typos are tolerated only for longer words, so "app"/"ios"/"lan" never fuzzy-match.
        if (target.length >= 6 && token.length >= 5) {
            return editDistance(token, target, target.length >= 10 ? 2 : 1) <= (target.length >= 10 ? 2 : 1);
        }
        return false;
    }

    function hasPhrase(tokens, phrase) {
        const target = tokenize(phrase);
        if (!target.length) return false;
        for (let start = 0; start + target.length <= tokens.length; start += 1) {
            if (target.every((word, offset) => tokenMatches(tokens[start + offset], word))) return true;
        }
        return false;
    }

    const asTokens = (value) => (Array.isArray(value) ? value : tokenize(value));
    const includesAny = (value, phrases) => {
        const tokens = asTokens(value);
        return phrases.some((phrase) => hasPhrase(tokens, phrase));
    };

    const detectLanguage = (text, fallback) => Safety.detectLanguage(text, fallback);

    function findService(text) {
        const tokens = asTokens(text);
        let best = null;
        let bestScore = 0;
        for (const service of SERVICES) {
            let score = 0;
            for (const keyword of new Set(service.keywords)) {
                if (hasPhrase(tokens, keyword)) score += tokenize(keyword).length > 1 ? 2 : 1;
            }
            if (score > bestScore) {
                best = service;
                bestScore = score;
            }
        }
        return best;
    }

    const SERVICE_SW = {
        'Website Development': {
            fit: 'Inafaa ukihitaji tovuti ya biashara, portfolio, landing page, au njia ya wateja kukupata na kuwasiliana nawe mtandaoni.',
            description: 'Tovuti za biashara na huduma, landing pages, portfolio, muundo unaojirekebisha kwa simu na kompyuta, fomu za mawasiliano na misingi ya SEO ya ukurasa.'
        },
        'Mobile Application Development': {
            fit: 'Inafaa ukihitaji wateja au wafanyakazi wako watumie huduma yako kupitia programu ya Android au iOS.',
            description: 'Kupanga na kusaidia utengenezaji wa programu za Android na iOS, ikiwemo mtiririko wa skrini, uzoefu wa mtumiaji, vipengele, miunganisho, majaribio na maandalizi ya kuchapisha.'
        },
        'Custom Software Development': {
            fit: 'Inafaa ukitaka kupanga michakato ya biashara, mauzo, bidhaa, kumbukumbu, wateja au ripoti katika mfumo mmoja.',
            description: 'Zana za michakato ya kazi, mifumo ya usimamizi na utunzaji wa kumbukumbu, dashibodi, ripoti na programu zenye hifadhidata.'
        },
        'Cybersecurity Solutions': {
            fit: 'Inafaa ukitaka kupitia na kuboresha usalama wa tovuti, programu au taratibu za kidijitali za shirika lako.',
            description: 'Ukaguzi wa usalama wa tovuti na programu, mwongozo wa kulinda akaunti na ufikiaji, uhamasishaji wa usalama na mapendekezo ya kupunguza hatari. Jaribio lolote la usalama lazima liidhinishwe kwa maandishi na liwe na mipaka iliyokubaliwa.'
        },
        'Networking Solutions': {
            fit: 'Inafaa ukihitaji mtandao wa Wi-Fi au wa ofisi uwekwe, uboreshwe au urekebishwe.',
            description: 'Usanidi wa mitandao ya waya na wireless, usanidi wa router na access point, utatuzi wa matatizo na ukaguzi wa muunganisho au wigo wa mtandao.'
        },
        'IT Support & Maintenance': {
            fit: 'Inafaa ukihitaji msaada wa kutambua tatizo la kompyuta, kusakinisha programu au kutunza vifaa.',
            description: 'Uchunguzi na utatuzi wa matatizo ya kompyuta, usakinishaji wa mfumo endeshi na programu, mwongozo wa matengenezo ya kawaida na msaada wa msingi wa vifaa na muunganisho.'
        }
    };
    const svcText = (service, language) => (language === 'sw' && SERVICE_SW[service.name]) || service;

    // What usually drives cost / timing for each service. General knowledge, not a company promise.
    const DRIVERS = {
        'Website Development': {
            en: 'the number of pages, features such as forms or online ordering, how ready your content (text, photos, logo) is, and how many revisions are needed',
            sw: 'idadi ya kurasa, vipengele kama fomu au oda za mtandaoni, utayari wa maudhui (maandishi, picha, nembo) na idadi ya marekebisho'
        },
        'Mobile Application Development': {
            en: 'whether you need Android, iOS or both, the features and screens, any integrations, and whether a back-end/database is needed',
            sw: 'kama unahitaji Android, iOS au zote, vipengele na skrini, miunganisho na kama kunahitajika mfumo wa nyuma/hifadhidata'
        },
        'Custom Software Development': {
            en: 'the workflows to cover, number of user roles, reports needed, data you want to bring in, and how many people will use it',
            sw: 'michakato itakayohusika, idadi ya aina za watumiaji, ripoti zinazohitajika, data ya kuingiza na idadi ya watumiaji'
        },
        'Cybersecurity Solutions': {
            en: 'what needs reviewing (one website, an app, or office practices), its size, and the depth of review agreed in writing',
            sw: 'kinachohitaji kupitiwa (tovuti moja, programu au taratibu za ofisi), ukubwa wake na kina cha ukaguzi kilichokubaliwa kwa maandishi'
        },
        'Networking Solutions': {
            en: 'the size of the area, number of devices and floors, wired versus wireless needs, and whether it is a new setup or a fix',
            sw: 'ukubwa wa eneo, idadi ya vifaa na ghorofa, mahitaji ya waya au wireless, na kama ni usanidi mpya au kurekebisha'
        },
        'IT Support & Maintenance': {
            en: 'the type of problem, the number of devices, and whether the work is a one-off fix or ongoing support',
            sw: 'aina ya tatizo, idadi ya vifaa, na kama ni marekebisho ya mara moja au msaada endelevu'
        }
    };

    // Small curated glossary so the offline assistant can answer common "what is…" questions correctly.
    const GLOSSARY = [
        { terms: ['domain', 'domain name'],
          en: 'A domain name is your website’s address on the internet (for example, yourbusiness.co.tz). People type it into a browser to reach your site. You usually register it for a set period and renew it. It is separate from hosting, which stores the website files.',
          sw: 'Domain ni anwani ya tovuti yako kwenye intaneti (mfano, biashara.co.tz). Watu huiandika kwenye kivinjari kufikia tovuti yako. Kwa kawaida husajiliwa kwa muda fulani na hufanyiwa upya. Ni tofauti na hosting, ambayo huhifadhi mafaili ya tovuti.' },
        { terms: ['hosting', 'web hosting'],
          en: 'Web hosting is the service that stores your website’s files on a server connected to the internet so visitors can open it at any time. A domain is the address; hosting is where the site actually lives.',
          sw: 'Web hosting ni huduma inayohifadhi mafaili ya tovuti yako kwenye seva iliyounganishwa na intaneti ili wageni waweze kuifungua wakati wowote. Domain ni anwani; hosting ndiko tovuti inakoishi.' },
        { terms: ['seo', 'search engine optimization', 'search engine optimisation'],
          en: 'SEO (search engine optimization) means preparing a website so search engines like Google can understand it and show it to people searching for what you offer. Basics include clear page titles and descriptions, useful content, fast mobile-friendly pages and sensible site structure. No one can honestly guarantee a particular ranking.',
          sw: 'SEO ni kuandaa tovuti ili injini za utafutaji kama Google ziielewe na kuionyesha kwa watu wanaotafuta unachotoa. Misingi ni vichwa na maelezo ya kurasa yaliyo wazi, maudhui yenye manufaa, kurasa za haraka zinazofaa simu, na muundo mzuri wa tovuti. Hakuna anayeweza kuahidi nafasi maalum kwa uhakika.' },
        { terms: ['responsive design', 'responsive website', 'responsive'],
          en: 'Responsive design means a website adjusts its layout automatically to fit phones, tablets and computers, so it is easy to read and use on any screen.',
          sw: 'Responsive design ni muundo wa tovuti unaojirekebisha kiotomatiki kutoshea simu, tablet na kompyuta, ili isomeke na itumike kwa urahisi kwenye skrini yoyote.' },
        { terms: ['backup', 'backups', 'data backup'],
          en: 'A backup is a separate copy of your important data (files, databases, website) kept somewhere safe so you can restore it after a mistake, device failure, theft or malware. A good habit is to keep more than one copy, with one stored away from the original device, and to test restoring occasionally.',
          sw: 'Backup ni nakala tofauti ya data yako muhimu (mafaili, hifadhidata, tovuti) inayohifadhiwa mahali salama ili uweze kuirejesha baada ya kosa, kuharibika kwa kifaa, wizi au programu hatari. Ni vizuri kuwa na nakala zaidi ya moja, moja ikiwa mbali na kifaa asilia, na kujaribu kurejesha mara kwa mara.' },
        { terms: ['phishing'],
          en: 'Phishing is a scam where someone pretends to be a trusted bank, mobile-money service or company to trick you into giving passwords, PINs or payments. Warning signs include urgency, unexpected links, spelling mistakes and requests for secret codes. Never share PINs or one-time codes, and open official apps or websites yourself instead of using links in messages.',
          sw: 'Phishing ni udanganyifu ambapo mtu anajifanya benki, huduma ya pesa za simu au kampuni unayoiamini ili akupate nywila, PIN au malipo. Dalili ni haraka isiyo ya kawaida, viungo visivyotarajiwa, makosa ya tahajia na maombi ya namba za siri. Usitoe PIN wala namba za siri; fungua programu au tovuti rasmi mwenyewe badala ya kutumia viungo vya ujumbe.' },
        { terms: ['strong password', 'good password', 'safe password', 'password manager', 'two factor', '2fa', 'mfa', 'two-factor authentication'],
          en: 'Good account protection basics: use a long, unique password for each important account (a password manager helps), turn on two-factor authentication where offered, never share one-time codes, and avoid reusing passwords across sites.',
          sw: 'Misingi ya kulinda akaunti: tumia nywila ndefu na tofauti kwa kila akaunti muhimu (programu ya kuhifadhi nywila husaidia), washa uthibitisho wa hatua mbili inapopatikana, usishiriki namba za siri za mara moja, na epuka kutumia nywila ileile kwenye tovuti nyingi.' },
        { terms: ['web app', 'web application', 'website vs app', 'website or app', 'website or mobile app', 'web or mobile'],
          en: 'A website is opened in a browser and is best for being found on search engines and sharing information. A mobile app is installed on a phone and suits frequent, personal or device-based use (notifications, camera, offline use). A web application is software you use in a browser, such as a management system. The right choice depends on who your users are and what they need to do.',
          sw: 'Tovuti hufunguliwa kwenye kivinjari na inafaa kupatikana kwenye injini za utafutaji na kushiriki taarifa. Programu ya simu husakinishwa kwenye simu na inafaa matumizi ya mara kwa mara au yanayotegemea kifaa (arifa, kamera, matumizi bila mtandao). Web application ni programu unayotumia kwenye kivinjari, kama mfumo wa usimamizi. Chaguo sahihi hutegemea watumiaji wako na wanachohitaji kufanya.' }
    ];

    const DEFINITION_CUES = ['what is', 'what are', 'whats', 'what does', 'explain', 'define', 'meaning of', 'difference between', 'tell me about', 'ni nini', 'maana ya', 'eleza', 'nieleze', 'tofauti ya', 'tofauti kati ya', 'how do i', 'how can i', 'how to', 'tips', 'nifanyeje'];

    function findGlossary(tokens) {
        if (!includesAny(tokens, DEFINITION_CUES) && tokens.length > 2) return null;
        for (const entry of GLOSSARY) {
            if (entry.terms.some((term) => hasPhrase(tokens, term))) return entry;
        }
        return null;
    }

    function getIntent(text) {
        const tokens = asTokens(text);
        const any = (phrases) => includesAny(tokens, phrases);

        if (/\b(send|share|give|tell|provide|email|text|submit|type)\b[^.?!]{0,25}\b(password|passcode|pin|card|cvv|otp|api key|nenosiri|nywila)\b/i.test(String(text))) return 'sensitive';
        if (findGlossary(tokens)) return 'glossary';
        if (any(['technology stack', 'technologies do you use', 'programming languages', 'which technologies', 'tech stack', 'frameworks', 'lugha za programu', 'teknolojia mnazotumia'])) return 'technology';
        if (any(['industries', 'which businesses', 'types of business', 'who do you serve', 'sectors', 'viwanda', 'biashara gani mnahudumia'])) return 'industries';
        if (any(['package', 'packages', 'website package', 'service package', 'pricing plans', 'service plans', 'vifurushi'])) return 'packages';
        if (any(['how long', 'timeline', 'how many days', 'how many weeks', 'delivery time', 'takes to build', 'turnaround', 'muda gani', 'itachukua muda gani', 'inachukua muda gani'])) return 'timeline';
        if (any(['hosting', 'host my website', 'website hosting', 'domain name', 'domain', 'publish my website', 'go live', 'website online', 'kupata domain'])) return 'hosting';
        if (any(['maintenance', 'after launch', 'after delivery', 'ongoing support', 'support after', 'matengenezo'])) return 'support';
        if (any(['payment methods', 'how do i pay', 'payment terms', 'deposit', 'installments', 'instalments', 'pay in', 'mpesa', 'm-pesa', 'nalipaje', 'malipo'])) return 'payment';
        if (any(['experience', 'years in business', 'how old', 'established', 'founded', 'how many clients', 'how many staff', 'team size', 'how many employees', 'certified', 'certification', 'certifications', 'awards', 'customer reviews', 'client reviews', 'good reviews', 'testimonials', 'references from clients', 'uzoefu', 'mna uzoefu', 'wateja wangapi'])) return 'credentials';
        if (any(['can you build', 'can you develop', 'do you create', 'do you make', 'do you offer', 'do you do', 'do you provide', 'i need a', 'i want a', 'nataka kutengeneza', 'naomba mtengeneze'])) {
            if (findService(tokens)) return 'service';
        }

        if (any(['how much', 'price', 'prices', 'pricing', 'cost', 'costs', 'budget', 'cheap', 'affordable', 'charge', 'bei', 'gharama', 'nalipa kiasi gani', 'mnalipisha', 'kiasi gani'])) return 'pricing';
        if (any(['quote', 'quotation', 'get a quote', 'request a quote', 'estimate', 'proposal', 'hire you', 'hire thommic', 'work with you', 'work together', 'start a project', 'get started', 'omba bei', 'makadirio', 'nukuu ya bei', 'nataka kuanza'])) return 'quote';
        if (any(['consultation', 'book a meeting', 'appointment', 'meeting', 'talk to an expert', 'discuss my idea', 'ushauri', 'miadi', 'mazungumzo'])) return 'consultation';
        if (any(['whatsapp', 'phone number', 'telephone', 'email', 'contact', 'speak to a person', 'speak to someone', 'talk to a person', 'speak to a human', 'talk to a human', 'real person', 'call you', 'wasiliana', 'wasiliani', 'namba', 'barua pepe'])) return 'contact';
        if (any(['where are you', 'location', 'office address', 'address', 'opening hours', 'office hours', 'uko wapi', 'mahali', 'anwani'])) return 'location';
        if (any(['thommic biz', 'thommic-biz'])) return 'thommic-biz';
        if (any(['portfolio', 'your projects', 'past projects', 'previous projects', 'projects have you', 'projects do you have', 'project examples', 'what have you built', 'past work', 'previous work', 'your clients', 'miradi yenu', 'miradi mliyofanya', 'kazi zenu', 'mifano ya kazi'])) return 'projects';
        if (any(['how do you work', 'your process', 'development process', 'steps', 'mnafanyaje', 'utaratibu', 'hatua'])) return 'process';
        if (any(['help me choose', 'not sure', 'which service', 'which one', 'what do i need', 'help me decide', 'sijui huduma', 'nisaidie kuchagua', 'nahitaji nini'])) return 'choose';
        if (any(['what services', 'your services', 'services do you offer', 'list services', 'service list', 'what do you offer', 'huduma zenu', 'mnatoa huduma gani', 'huduma gani'])) return 'services';
        if (any(['who are you', 'about thommic', 'about your company', 'what is thommic tech', 'company information', 'kampuni gani', 'kuhusu thommic', 'thommic tech ni nani'])) return 'about';
        if (any(['what can you do', 'how can you help', 'your capabilities', 'who am i chatting with', 'what is your name', 'are you a bot', 'are you human', 'are you real', 'unaweza kufanya nini', 'unaweza kunisaidiaje'])) return 'capabilities';
        if (any(['thank you', 'thanks', 'much appreciated', 'cheers', 'asante', 'ahsante', 'shukrani'])) return 'thanks';
        if (any(['goodbye', 'bye', 'see you', 'talk later', 'good night', 'kwaheri', 'tutaonana', 'usiku mwema'])) return 'goodbye';
        if (!findService(tokens) && any(['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'good day', 'how are you', 'how is it going', 'what is up', 'whats up', 'how are things', 'habari', 'hujambo', 'mambo', 'shikamoo', 'salaam'])) return 'greeting';
        if (tokens.length <= 3 && any(['yes', 'yeah', 'yep', 'ok', 'okay', 'sure', 'please', 'go ahead', 'continue', 'go on', 'ndiyo', 'ndio', 'sawa', 'endelea'])) return 'affirm';
        if (tokens.length <= 4 && any(['why', 'how', 'explain', 'more', 'details', 'tell me more', 'elaborate', 'zaidi', 'maelezo zaidi', 'kwa nini', 'vipi'])) return 'followup';

        if (findService(tokens)) return 'service';
        return 'unknown';
    }

    function serviceList(language) {
        if (language === 'sw') {
            return 'THOMMIC TECH inaeleza huduma hizi za teknolojia:\n\n1. Utengenezaji wa Tovuti\n2. Programu za Simu (Android na iOS)\n3. Utengenezaji wa Programu za Biashara\n4. Suluhisho za Usalama wa Mtandao\n5. Ufungaji na Utatuzi wa Mitandao\n6. Msaada na Matengenezo ya TEHAMA\n\nTazama maelezo kwenye ukurasa wa Huduma: services.html. Unahitaji huduma ipi?';
        }
        return 'THOMMIC TECH describes six technology service areas:\n\n1. Website Development\n2. Mobile Application Development\n3. Custom Software Development\n4. Cybersecurity Solutions\n5. Networking Solutions\n6. IT Support & Maintenance\n\nExplore the details on services.html. Which service are you interested in?';
    }

    // ---------- Core answer composer (one verified answer per intent) ----------
    function replyCore(message, ctx) {
        const text = String(message || '').trim();
        const tokens = tokenize(text);
        const { language, intent } = ctx;
        const service = findService(tokens);

        if (!text) return language === 'sw' ? 'Tafadhali andika swali lako ili nikusaidie.' : 'Please type a question so I can help.';

        if (intent === 'sensitive') {
            return language === 'sw'
                ? 'Tafadhali usitume nywila, funguo za API, taarifa za kadi za malipo au taarifa nyingine za siri kwenye gumzo hili. Kwa mawasiliano salama kuhusu huduma, tumia fomu rasmi ya mawasiliano.'
                : 'Please do not share passwords, API keys, payment-card details or other confidential information in this chat. Use the website enquiry form for service-related communication.';
        }

        if (intent === 'greeting') {
            return language === 'sw'
                ? 'Habari! 😊 Niko vizuri, asante. Karibu kwenye mazungumzo. Tunaweza kuzungumza kuhusu teknolojia, biashara, au jambo lolote unalotaka kufahamu. Nikusaidie nini leo?'
                : 'Hello! 😊 I’m doing well, thanks for asking. Welcome to the chat. We can talk about technology, business, THOMMIC TECH, or whatever you would like to explore. What’s on your mind today?';
        }

        if (intent === 'capabilities') {
            return language === 'sw'
                ? 'Mimi ni msaidizi wa mazungumzo wa THOMMIC TECH. Naweza kueleza huduma na miradi ya kampuni, kujibu maswali ya kawaida kuhusu teknolojia, kufafanua dhana kama websites, apps, hosting, networking na cybersecurity, na kukuelekeza kwenye njia sahihi ya kuwasiliana na timu. Kwa maswali mapana yasiyohusu kampuni, uwezo wangu katika hali hii ya msingi una mipaka.'
                : 'I’m the THOMMIC TECH chat assistant. I can explain the company’s services and published projects, answer common technology questions, explain topics such as websites, apps, hosting, networking and cybersecurity, and point you to the right way to contact the team. In this basic offline mode, my ability to answer broader questions is limited.';
        }

        if (intent === 'goodbye') {
            return language === 'sw'
                ? 'Kwaheri! Asante kwa kuzungumza na THOMMIC TECH. Uwe na siku njema — unaweza kurudi wakati wowote ukiwa na swali.'
                : 'Goodbye! Thanks for chatting with THOMMIC TECH. Have a great day, and feel free to come back whenever you have another question.';
        }

        if (intent === 'thanks') {
            return language === 'sw'
                ? 'Karibu sana! Nipo hapa kukusaidia. Unaweza kuuliza kuhusu huduma zetu au kuwasiliana na timu kupitia WhatsApp.'
                : 'You’re welcome! I’m here to help. You can ask about our services or contact the team through WhatsApp.';
        }

        if (intent === 'glossary') {
            const entry = findGlossary(tokens);
            if (entry) return language === 'sw' ? entry.sw : entry.en;
        }

        if (intent === 'credentials') {
            return language === 'sw'
                ? 'Taarifa kama miaka ya uzoefu, idadi ya wateja au wafanyakazi, vyeti na tuzo hazijachapishwa kwenye tovuti, kwa hiyo sitakisia wala kubuni. Unachoweza kuona kwenye tovuti ni huduma sita zilizoorodheshwa na miradi iliyoelezwa kwenye projects.html. Kwa maswali ya uzoefu unaohusiana na mahitaji yako, uliza timu moja kwa moja kupitia WhatsApp ' + COMPANY.phone + ' au ' + COMPANY.contact + '.'
                : 'Details such as years of experience, number of clients or staff, certifications and awards are not published on the website, so I won’t guess or invent them. What the site does show is the six listed services and the projects described on projects.html. For experience relevant to your specific need, please ask the team directly on WhatsApp (' + COMPANY.phone + ') or through ' + COMPANY.contact + '.';
        }

        if (intent === 'affirm' || intent === 'followup') {
            const topic = ctx.service;
            if (topic) {
                const drivers = DRIVERS[topic.name];
                return language === 'sw'
                    ? `${intent === 'affirm' ? 'Sawa.' : 'Zaidi kidogo:'} Kuhusu ${topic.name}: ${svcText(topic, 'sw').description}\n\nMambo yanayoathiri kazi hii kwa kawaida ni ${drivers.sw}. Ukiwa tayari, eleza mradi wako kwenye ${COMPANY.quote}; timu itapitia ombi lako.`
                    : `${intent === 'affirm' ? 'Sure.' : 'A little more:'} On ${topic.name}: ${topic.description}\n\nThings that usually shape this kind of work: ${drivers.en}. When you’re ready, describe your project at ${COMPANY.quote} and the team will review it.`;
            }
            return language === 'sw'
                ? 'Sawa! Ungependa kuzungumzia nini hasa: huduma zetu, miradi, au jinsi ya kuomba makadirio ya bei?'
                : 'Happy to continue! What would you like to look at: our services, our projects, or how to request a quote?';
        }

        if (intent === 'services') return serviceList(language);

        if (intent === 'technology') {
            return language === 'sw'
                ? 'Teknolojia zinazoonyeshwa kwenye tovuti ya THOMMIC TECH ni HTML5, CSS3, JavaScript, Python, Flask, Flutter, Dart, MySQL na SQLite. Git pia imeorodheshwa kwenye teknolojia na zana za kazi. Teknolojia inayofaa huchaguliwa kulingana na mahitaji ya mradi. Tazama sehemu ya Technology Expertise kwenye ukurasa wa mwanzo.'
                : 'The website currently lists HTML5, CSS3, JavaScript, Python, Flask, Flutter, Dart, MySQL and SQLite in its technology showcase, with Git among the development tools. The right stack depends on the project requirements; this list should not be taken as a promise that every technology fits every project. See Technology Expertise on the homepage.';
        }

        if (intent === 'industries') {
            return language === 'sw'
                ? 'Maeneo yanayoonyeshwa kwenye tovuti ni biashara za rejareja na biashara za mtandaoni, elimu na mafunzo, huduma za kitaalamu, hoteli na utalii, biashara ndogo zinazokua, pamoja na mashirika na jamii. Suluhisho halisi hutegemea mahitaji ya kila mteja.'
                : 'The website highlights Retail & Commerce, Education & Training, Professional Services, Hospitality & Tourism, Small & Growing Businesses, and Organizations & Communities. These are areas THOMMIC TECH aims to support; the exact service and scope are confirmed after discussing your needs.';
        }

        if (intent === 'packages') {
            return language === 'sw'
                ? 'Ukurasa wa huduma unaonyesha vifurushi vya kuanzia: Website Launch (muundo wa tovuti unaojibika, taarifa za biashara, njia za mawasiliano na SEO ya msingi), Business Solution (mahitaji, mtiririko wa kazi, vipengele na mipango ya majaribio), na Technical Support (tathmini ya mahitaji na wigo wa msaada). Bei hazijawekwa; tumia fomu ya Request a Quote kwa makadirio yanayolingana na mradi.'
                : 'The Services page lists three starting-point packages: Website Launch (responsive website structure, core business information, enquiry pathways and foundational SEO); Business Solution (requirements, workflows, feature planning and testing considerations); and Technical Support (needs review, agreed support scope and practical recommendations). No fixed prices are published. Use Request a Quote for a project-specific estimate.';
        }

        if (intent === 'timeline') {
            return language === 'sw'
                ? 'Muda wa utekelezaji haujawekwa kama idadi moja ya siku kwenye tovuti. Hutegemea ukubwa wa mradi, vipengele, maudhui, marekebisho na maandalizi ya mteja. Eleza mahitaji na tarehe unayolenga kwenye Request a Quote ili timu iweze kutathmini muda unaowezekana.'
                : 'The website does not publish fixed delivery times. Timing depends on project size, features, content readiness, review cycles and dependencies. Include your target date in the Request a Quote form so the team can assess a realistic schedule.';
        }

        if (intent === 'hosting') {
            return language === 'sw'
                ? 'Huduma ya website inaweza kujumuisha kupanga mahitaji ya domain na hosting, lakini tovuti haitoi mtoa huduma maalum au gharama zilizothibitishwa. Domain ni jina la tovuti; hosting ni huduma inayoweka mafaili ya tovuti mtandaoni. Taja kama tayari una domain au hosting kwenye ombi lako la bei.'
                : 'For a website project, domain and hosting requirements can be discussed as part of planning. A domain is the website address; hosting is the service that stores and serves the website files. The site does not name a required hosting provider or publish hosting prices. Mention whether you already own a domain or hosting in your quote request.';
        }

        if (intent === 'support') {
            return language === 'sw'
                ? 'THOMMIC TECH inaorodhesha IT Support & Maintenance na pia kujadili msaada baada ya kukabidhi mradi kulingana na makubaliano. Aina ya msaada, muda na gharama lazima vikubaliwe kulingana na kifaa au mfumo husika. Tuma maelezo kupitia fomu ya mawasiliano.'
                : 'THOMMIC TECH lists IT Support & Maintenance and discusses any ongoing project support according to the agreed scope. Support availability, response times and fees are not stated as a universal plan on the website, so they must be confirmed for your situation. Send the details through the Contact form.';
        }

        if (intent === 'payment') {
            return language === 'sw'
                ? 'Njia na masharti ya malipo hayajaelezwa kwenye tovuti, kwa hiyo sitakisia. Timu itathibitisha utaratibu wa malipo kwenye mazungumzo ya bei au makubaliano ya mradi. Tumia Request a Quote kueleza mradi wako.'
                : 'The website does not publish confirmed payment methods, deposits or instalment terms. The team should confirm payment arrangements in the quotation or project agreement. Use Request a Quote to describe your project.';
        }


        if (intent === 'service' && service) {
            return language === 'sw'
                ? `Huduma inayohusiana na unachohitaji ni ${service.name}. ${svcText(service, 'sw').fit}\n\nMaelezo: ${svcText(service, 'sw').description}\n\nKwa makadirio yanayolingana na mahitaji yako, fungua Request a Quote kwenye get-started.html#quote.`
                : `${service.name} may be a suitable service. ${service.fit}\n\nWhat it can cover: ${service.description}\n\nFor a project-specific estimate, use Request a Quote at get-started.html#quote. A team member reviews quote requests; this assistant does not calculate or confirm prices.`;
        }

        if (intent === 'pricing') {
            const priced = service || ctx.service;
            if (priced) {
                const drivers = DRIVERS[priced.name];
                return language === 'sw'
                    ? `Kuhusu ${priced.name}: THOMMIC TECH haijachapisha bei zilizothibitishwa, kwa hiyo siwezi kutaja kiasi. Gharama kwa kawaida hutegemea ${drivers.sw}. Tumia Request a Quote kwenye ${COMPANY.quote} ili timu ipitie mahitaji yako; msaidizi huyu haitoi bei ya mwisho.`
                    : `For ${priced.name}: THOMMIC TECH does not publish verified fixed prices, so I can’t give an amount. Cost usually depends on ${drivers.en}. Use Request a Quote at ${COMPANY.quote} so the team can review your requirements; I cannot calculate or confirm a binding price.`;
            }
            return language === 'sw'
                ? 'THOMMIC TECH haina bei za jumla zilizothibitishwa zilizochapishwa kwenye tovuti. Gharama hutegemea aina ya huduma, ukubwa wa kazi, vipengele vinavyohitajika na muda wa utekelezaji. Tafadhali tumia fomu ya Request a Quote kwenye get-started.html#quote ili timu ipitie mahitaji yako. Msaidizi huyu haitoi bei ya mwisho.'
                : 'THOMMIC TECH does not publish verified fixed prices on the website. The cost depends on the service, project scope, required features and delivery expectations. Please use Request a Quote at get-started.html#quote so the team can review your requirements. I cannot calculate or confirm a binding price.';
        }

        if (intent === 'quote') {
            return language === 'sw'
                ? 'Kwa kuomba makadirio ya bei, fungua get-started.html#quote. Eleza lengo la mradi, watumiaji wake, vipengele muhimu, bajeti unayokadiria kama unaijua na muda unaopendelea. Timu itapitia ombi lako na kuwasiliana nawe. Gumzo hili haliwezi kutuma ombi kwa niaba yako.'
                : 'To request a project quote, open get-started.html#quote. Describe the project goal, intended users, essential features, approximate budget if known and preferred timeframe. A team member will review your enquiry and follow up. This chat cannot submit the form for you.';
        }

        if (intent === 'consultation') {
            return language === 'sw'
                ? 'Kwa mazungumzo ya awali kuhusu wazo au uamuzi wa kiufundi, tumia fomu ya Consultation Request kwenye get-started.html#consultation. Unaweza kueleza mada unayotaka kujadili na muda unaopendelea. Timu lazima ithibitishe upatikanaji; fomu haithibitishi miadi moja kwa moja.'
                : 'For an initial discussion about your idea or a technical decision, use the Consultation Request form at get-started.html#consultation. Briefly describe what you want to discuss and your preferred time. The team must confirm availability; submitting the form does not reserve an appointment.';
        }

        if (intent === 'contact') {
            return language === 'sw'
                ? `Unaweza kuwasiliana na THOMMIC TECH kupitia:\nWhatsApp: ${COMPANY.phone}\nBarua pepe: ${COMPANY.email}\n\nKwa swali la jumla tumia ${COMPANY.contact}. Kwa mradi maalum, tumia ${COMPANY.quote}.`
                : `You can contact THOMMIC TECH through:\nWhatsApp/Phone: ${COMPANY.phone}\nEmail: ${COMPANY.email}\n\nFor a general enquiry, use ${COMPANY.contact}. For a defined project, use ${COMPANY.quote}.`;
        }

        if (intent === 'location') {
            return language === 'sw'
                ? 'Taarifa za tovuti zinaonyesha THOMMIC TECH inahudumia eneo la Tanzania. Anwani maalum ya ofisi na saa za kufungua hazijachapishwa, kwa hiyo sitakisia. Wasiliana na timu kupitia WhatsApp au barua pepe kwa taarifa zaidi.'
                : 'The website states that THOMMIC TECH serves Tanzania. A specific street address and office opening hours are not published, so I cannot provide them. Please contact the team by WhatsApp or email for further details.';
        }

        if (intent === 'thommic-biz') {
            return language === 'sw'
                ? 'THOMMIC BIZ ni programu ya usimamizi wa biashara inayolenga kusaidia biashara kusimamia mauzo, bidhaa, taarifa za wateja na shughuli za kila siku. Kwa mujibu wa taarifa za sasa za tovuti, THOMMIC BIZ bado iko kwenye hatua ya maendeleo; usichukulie kuwa tayari imezinduliwa au inapatikana kibiashara.'
                : 'THOMMIC BIZ is a business-management application intended to help businesses manage sales, products, customer information and daily operations. The current website describes it as a work in progress. It should not be treated as launched or commercially available yet.';
        }

        if (intent === 'projects') {
            return language === 'sw'
                ? 'Tovuti inaonyesha THOMMIC BIZ kama mradi unaoendelea, THOMMIC TECH Website kama mradi wa ndani wa kampuni, pamoja na dhana sita za maonyesho (Business Website, Mobile Application, Shop Inventory & Sales Tracker, Appointment Booking, Office Wi-Fi Plan na Website Security Checklist). Dhana hizo si miradi ya wateja iliyothibitishwa. Tazama projects.html kwa maelezo.'
                : 'The portfolio currently identifies THOMMIC BIZ as work in progress, the THOMMIC TECH Website as an internal company project, and six concept demonstrations (Business Website, Mobile Application, Shop Inventory & Sales Tracker, Appointment Booking, Office Wi-Fi Plan and Website Security Checklist). The concepts are not presented as verified completed client projects. See projects.html for details.';
        }

        if (intent === 'process') {
            return language === 'sw'
                ? 'Mchakato wetu wa kazi una hatua hizi:\n1. Kuelewa mahitaji (Discovery)\n2. Kupanga suluhisho\n3. Kubuni muonekano na mpangilio\n4. Kutengeneza\n5. Kupima na kupitia\n6. Kukabidhi na kutoa msaada kulingana na makubaliano ya mradi.\n\nIli kuanza, unaweza kuomba mazungumzo kupitia get-started.html#consultation.'
                : 'Our published working process has six steps:\n1. Discovery – understand the requirements.\n2. Planning – define a suitable solution.\n3. Design – plan the experience and structure.\n4. Development – build the solution.\n5. Testing and review – check the work.\n6. Delivery and support – hand over the work and provide support as agreed.\n\nTo discuss an idea, use get-started.html#consultation.';
        }

        if (intent === 'choose') {
            return language === 'sw'
                ? 'Naweza kukusaidia kuchagua. Unajaribu kutatua tatizo gani hasa?\n\n• Unahitaji watu wakupate mtandaoni? Website Development inaweza kufaa.\n• Unahitaji programu ya simu? Mobile Application Development inaweza kufaa.\n• Unataka kusimamia mauzo, bidhaa au taarifa? Custom Software Development inaweza kufaa.\n• Una tatizo la kompyuta, Wi-Fi au usalama? Tuna huduma za IT Support, Networking na Cybersecurity.'
                : 'I can help you narrow it down. What are you trying to achieve?\n\n• Need customers to find you online? Website Development may fit.\n• Need a phone app? Consider Mobile Application Development.\n• Need to manage sales, stock or records? Consider Custom Software Development.\n• Having computer, Wi-Fi or security issues? IT Support, Networking or Cybersecurity may fit.';
        }

        if (intent === 'about') {
            return language === 'sw'
                ? 'THOMMIC TECH ni biashara ya teknolojia ya habari na suluhisho za kidijitali inayohudumia Tanzania. Maeneo yake ya huduma ni utengenezaji wa tovuti na programu za simu, mifumo maalum ya biashara, usalama wa mtandao, mitandao na msaada wa TEHAMA. Kwa maelezo zaidi, tembelea ukurasa wa About kwenye tovuti.'
                : 'THOMMIC TECH is an information technology and digital-solutions business serving Tanzania. Its published service areas include websites, mobile applications, custom business software, cybersecurity, networking and IT support. Explore the company information on the website or contact the team for a specific enquiry.';
        }

        return language === 'sw'
            ? `Samahani, sijapata maana ya swali lako vizuri. Naweza kusaidia kuhusu huduma za THOMMIC TECH, miradi, teknolojia tunazotumia, vifurushi, muda wa utekelezaji, makadirio ya gharama au mawasiliano.

Unaweza kuniambia unataka kutengeneza nini au tatizo gani unajaribu kutatua? Ikiwa swali linahitaji taarifa ambayo haijawekwa kwenye tovuti, nitakuelekeza kwa timu badala ya kubuni jibu.`
            : `I’m not fully sure what you mean yet, and I don’t want to guess. I can help with THOMMIC TECH services, projects, technologies, packages, project timelines, quote requests and contact details.

What are you trying to build or what problem are you trying to solve? If the answer depends on information that is not published on this website, I’ll direct you to the team rather than inventing details.`;
    }

    // ---------- Conversation memory ----------
    const CONTEXTUAL_INTENTS = new Set(['timeline', 'support', 'payment', 'quote', 'consultation', 'process']);

    function recentHistory(history) {
        return (Array.isArray(history) ? history : [])
            .filter((item) => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
            .slice(-10);
    }

    // The most recently discussed service (user wording, or an assistant message about exactly one service).
    function contextService(hist) {
        for (let i = hist.length - 1; i >= 0; i -= 1) {
            const item = hist[i];
            if (item.role === 'user') {
                const match = findService(item.content);
                if (match) return match;
            } else {
                const named = SERVICES.filter((candidate) => item.content.includes(candidate.name));
                if (named.length === 1) return named[0];
            }
        }
        return null;
    }

    function reply(message, history = []) {
        const text = String(message || '').trim();
        const hist = recentHistory(history);

        // Safety first: real secrets, attack requests and prompt-injection get a fixed safe answer.
        const lastUser = [...hist].reverse().find((item) => item.role === 'user');
        const languageHint = lastUser ? detectLanguage(lastUser.content) : undefined;
        const verdict = Safety.classifyMessage(text, languageHint);
        if (verdict.type) return Safety.safeReply(verdict.type, verdict.language);

        const language = verdict.language;
        const intent = getIntent(text);
        const ownService = findService(text);
        const ctx = { language, intent, service: ownService || contextService(hist) };

        let answer = replyCore(text, ctx);

        // Carry the topic across turns: "how long?" after a mobile-app question is about mobile apps.
        if (!ownService && ctx.service && CONTEXTUAL_INTENTS.has(intent)) {
            answer = `${language === 'sw' ? 'Kuhusu' : 'Regarding'} ${ctx.service.name}: ${answer}`;
        }

        // Do not repeat the exact same answer twice in a row.
        const lastAssistant = [...hist].reverse().find((item) => item.role === 'assistant');
        const sameQuestion = lastUser && tokenize(lastUser.content).join(' ') === tokenize(text).join(' ');
        if (sameQuestion && lastAssistant && lastAssistant.content.trim().endsWith(answer.trim())) {
            return language === 'sw'
                ? `Nimeshaeleza hilo hapo juu. Kama unahitaji jibu la kina zaidi kuhusu hali yako mahususi, timu inaweza kusaidia moja kwa moja: WhatsApp ${COMPANY.phone} au ${COMPANY.email}. Au niambie ni sehemu gani hasa ungependa nieleze zaidi.`
                : `I’ve covered that above. If you need a more specific answer for your situation, the team can help directly: WhatsApp ${COMPANY.phone} or ${COMPANY.email}. Or tell me which part you’d like me to explain further.`;
        }
        return answer;
    }

    const assistant = Object.freeze({
        reply,
        services: SERVICES.map(({ name, description, fit }) => ({ name, description, fit })),
        company: Object.freeze({ ...COMPANY })
    });

    if (typeof window !== 'undefined') window.ThommicLocalAssistant = assistant;
    if (typeof module !== 'undefined' && module.exports) module.exports = assistant;
})();
