/* THOMMIC TECH verified knowledge — SINGLE SOURCE OF TRUTH.
 *
 * Used by: the server (AI prompt + reply guardrails) and the browser fallback assistant.
 * Edit company facts HERE ONLY. Anything not listed here is "not published" and the
 * assistant must say so instead of guessing.
 */
(function (root, factory) {
    'use strict';
    const knowledge = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = knowledge;
    if (typeof window !== 'undefined') window.ThommicKnowledge = knowledge;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const company = Object.freeze({
        name: 'THOMMIC TECH',
        focus: 'information technology and digital solutions',
        areaServed: 'Tanzania',
        email: 'thommictech@gmail.com',
        phone: '+255 795 883 348',
        phoneDigits: '255795883348',
        whatsappUrl: 'https://wa.me/255795883348'
    });

    const links = Object.freeze({
        contact: 'index.html#contact',
        quote: 'get-started.html#quote',
        consultation: 'get-started.html#consultation',
        servicesPage: 'services.html',
        projectsPage: 'projects.html'
    });

    // Every page the assistant may link to. A link to any other .html file is treated as invented.
    const validPages = Object.freeze([
        'index.html', 'services.html', 'projects.html', 'get-started.html',
        'insights.html', 'privacy-policy.html', 'terms-of-service.html', '404.html'
    ]);

    const SERVICES = [
    {
        name: 'Website Development',
        keywords: ['website', 'web site', 'web development', 'web design', 'landing page', 'portfolio site', 'business site', 'ecommerce', 'e-commerce', 'online store', 'shopping website', 'website for my business', 'tovuti', 'wavuti', 'duka online', 'seo', 'search engine', 'web designer', 'web developer', 'webpage', 'web page', 'online presence', 'blog', 'duka la mtandaoni'],
        description: 'Business and service websites, landing pages, portfolio sites, responsive desktop and mobile layouts, enquiry forms and on-page SEO foundations.',
        fit: 'A good fit if you need a business website, portfolio, landing page or a way for customers to find and contact you online.'
    },
    {
        name: 'Mobile Application Development',
        keywords: ['mobile app', 'mobile application', 'android app', 'ios app', 'iphone app', 'phone app', 'app development', 'application development', 'android', 'ios', 'application', 'app', 'app ya simu', 'programu ya simu', 'mobile apps', 'apps', 'smartphone app', 'programu'],
        description: 'Planning and development support for Android and iOS applications, including screen flows, user experience, features, integrations, testing and release preparation.',
        fit: 'A good fit if your customers or staff need to use your service through an Android or iOS application.'
    },
    {
        name: 'Custom Software Development',
        keywords: ['custom software', 'business software', 'management system', 'business system', 'pos system', 'point of sale', 'inventory', 'stock management', 'sales management', 'database system', 'record keeping', 'automate my business', 'business automation', 'database', 'software', 'system', 'mfumo', 'programu ya biashara', 'mauzo', 'hesabu za bidhaa', 'crm', 'erp', 'dashboard', 'reports', 'booking system', 'invoicing', 'accounting system', 'school management', 'hotel system', 'inventory system', 'web app', 'web application'],
        description: 'Workflow tools, management and record-keeping systems, dashboards, reports and database-backed applications.',
        fit: 'A good fit if you want to organize business processes, sales, stock, records, customers or reports in one system.'
    },
    {
        name: 'Cybersecurity Solutions',
        keywords: ['cybersecurity', 'cyber security', 'website security', 'application security', 'secure my website', 'protect my website', 'security audit', 'security review', 'usalama wa mtandao', 'usalama wa tovuti', 'security', 'secure', 'hacked', 'hacker', 'malware', 'cyber', 'data protection', 'usalama', 'ulinzi wa mtandao'],
        description: 'Security-focused website and application reviews, account and access protection guidance, security awareness and risk-improvement recommendations. Any security testing must be authorized in writing and have agreed boundaries.',
        fit: 'A good fit if you want to review and improve the security of a website, application or organization’s digital practices.'
    },
    {
        name: 'Networking Solutions',
        keywords: ['networking', 'network setup', 'wifi', 'wi-fi', 'router', 'access point', 'lan', 'internet connection', 'network problem', 'internet not working', 'slow internet', 'wifi installation', 'mtandao wa wifi', 'mtandao wa intaneti', 'network', 'wireless', 'ethernet', 'internet', 'mtandao', 'intaneti'],
        description: 'Wired and wireless network setup, router and access-point configuration, troubleshooting and connectivity or coverage reviews.',
        fit: 'A good fit if you need a Wi-Fi or office network installed, improved or troubleshot.'
    },
    {
        name: 'IT Support & Maintenance',
        keywords: ['it support', 'computer repair', 'computer problem', 'laptop repair', 'computer maintenance', 'software installation', 'windows installation', 'troubleshoot computer', 'computer is slow', 'laptop is slow', 'virus on my computer', 'kompyuta', 'laptop', 'matengenezo ya kompyuta', 'msaada wa kompyuta', 'computer', 'slow computer', 'slow laptop', 'windows', 'install software', 'virus', 'kompyuta yangu', 'laptop yangu'],
        description: 'Computer diagnostics, troubleshooting, operating-system and software installation, routine maintenance guidance and basic device or connectivity support.',
        fit: 'A good fit if you need help diagnosing a computer issue, installing software or maintaining devices.'
    }
];

    const projects = Object.freeze([
        { name: 'THOMMIC BIZ', status: 'in progress', note: 'Business management application (sales, products, customer information, daily operations). Planned capabilities (subject to change): product catalogue, sales records, customer information, stock tracking, simple summaries, owner/staff access. Described on the website as a work in progress; NOT launched or commercially available.' },
        { name: 'THOMMIC TECH Website', status: 'internal project', note: 'The company\'s own website.' },
        { name: 'Business Website Concept', status: 'concept', note: 'Demonstration concept, not confirmed completed client work.' },
        { name: 'Mobile Application Concept', status: 'concept', note: 'Demonstration concept, not confirmed completed client work.' },
        { name: 'Shop Inventory & Sales Tracker Concept', status: 'concept', note: 'Concept for tracking stock and daily sales in a small shop; not a client project.' },
        { name: 'Appointment Booking Concept', status: 'concept', note: 'Concept for booking and scheduling in a small business; not a client project.' },
        { name: 'Small Office Wi-Fi Plan Concept', status: 'concept', note: 'Planning concept for an office network; not a completed installation.' },
        { name: 'Website Security Checklist Concept', status: 'concept', note: 'Concept for a plain-language website security review; not a client review.' }
    ]);

    const process = Object.freeze(['Discovery', 'Planning', 'Design', 'Development', 'Testing and review', 'Delivery and support (terms depend on the project agreement)']);

    const technologies = Object.freeze(['HTML5', 'CSS3', 'JavaScript', 'Python', 'Flask', 'Flutter', 'Dart', 'MySQL', 'SQLite', 'Git']);

    // Things the website does NOT publish. The assistant must never invent them.
    const notPublished = Object.freeze([
        'service prices, discounts or price ranges',
        'delivery dates or fixed timelines',
        'payment methods, deposits or instalment terms',
        'street address or office opening hours',
        'number of staff, years in business, number of clients',
        'certifications, awards, testimonials or guarantees',
        'named hosting providers or hosting prices',
        'live availability, appointment slots or project status'
    ]);

    return Object.freeze({ company, links, validPages, services: SERVICES, projects, process, technologies, notPublished });
});
