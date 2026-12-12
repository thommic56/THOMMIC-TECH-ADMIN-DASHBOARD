/*
 * Page-language helper. English text is the key; on Swahili pages (<html lang="sw">) tt() returns the
 * Swahili text, otherwise the English text is returned unchanged. Missing entries fall back to English.
 */
(function () {
    'use strict';
    const lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase() === 'sw' ? 'sw' : 'en';
    const SW = {
        'Switch to light theme': 'Badilisha kwenda mandhari angavu',
        'Switch to dark theme': 'Badilisha kwenda mandhari nyeusi',
        'Toggle dark theme': 'Badilisha mandhari nyeusi',
        'Open navigation menu': 'Fungua menyu',
        'Close navigation menu': 'Funga menyu',
        'Send Enquiry': 'Tuma Swali',
        'Enter a valid email address.': 'Weka barua pepe sahihi.',
        'The online contact service is not configured. Please use WhatsApp or email instead.': 'Huduma ya mawasiliano mtandaoni haijaandaliwa. Tafadhali tumia WhatsApp au barua pepe.',
        'Sending…': 'Inatuma…',
        'Sending your enquiry. Please keep this page open…': 'Tunatuma swali lako. Tafadhali acha ukurasa huu wazi…',
        'The contact service returned an unreadable response.': 'Huduma ya mawasiliano ilirudisha jibu lisilosomeka.',
        'The contact service could not accept your enquiry. Please try again or use WhatsApp.': 'Huduma ya mawasiliano haikuweza kupokea swali lako. Tafadhali jaribu tena au tumia WhatsApp.',
        'Thank you. The contact service has accepted your enquiry. We will review it and respond using the details you provided.': 'Asante. Huduma ya mawasiliano imepokea swali lako. Tutalipitia na kukujibu kwa kutumia taarifa ulizotoa.',
        'Your enquiry could not be submitted. Please try again or contact us through WhatsApp.': 'Swali lako halikuweza kutumwa. Tafadhali jaribu tena au wasiliana nasi kupitia WhatsApp.',
        'Step {n} of {total}': 'Hatua ya {n} kati ya {total}',
        'Not selected': 'Haijachaguliwa',
        'Not provided': 'Haijatolewa',
        'Not specified': 'Haijatajwa',
        'Not decided': 'Sijaamua',
        'Please enter a valid phone number, for example +255 7XX XXX XXX.': 'Tafadhali weka namba ya simu sahihi, kwa mfano +255 7XX XXX XXX.',
        'We could not reach the contact service. Please check your internet connection and try again, turn off any ad blocker for this page, or contact THOMMIC TECH directly on WhatsApp (+255 795 883 348).': 'Hatukuweza kufikia huduma ya mawasiliano. Tafadhali angalia muunganisho wako wa intaneti na ujaribu tena, zima kizuia matangazo kwa ukurasa huu, au wasiliana na THOMMIC TECH moja kwa moja kupitia WhatsApp (+255 795 883 348).',
        'Submit request': 'Tuma ombi',
        'The online enquiry service is not configured. Please use the contact details on this website.': 'Huduma ya maswali mtandaoni haijaandaliwa. Tafadhali tumia mawasiliano yaliyo kwenye tovuti hii.',
        'Sending your request securely. Please keep this page open.': 'Tunatuma ombi lako kwa usalama. Tafadhali acha ukurasa huu wazi.',
        'The request could not be accepted. Please try again or contact us directly.': 'Ombi halikuweza kupokelewa. Tafadhali jaribu tena au wasiliana nasi moja kwa moja.',
        'Your request was accepted by the contact service. This is not an appointment or quotation confirmation; THOMMIC TECH will review it and contact you about the next steps.': 'Ombi lako limepokelewa na huduma ya mawasiliano. Huu si uthibitisho wa miadi au makadirio; THOMMIC TECH italipitia na kuwasiliana nawe kuhusu hatua zinazofuata.',
        'Your request could not be submitted. Please try again.': 'Ombi lako halikuweza kutumwa. Tafadhali jaribu tena.',
        'Loading THOMMIC TECH': 'Inapakia THOMMIC TECH',
        'Testimonial {n} of {total}': 'Maoni {n} kati ya {total}',
        'The email service returned an unreadable response.': 'Huduma ya barua pepe ilirudisha jibu lisilosomeka.',
        'The email service could not send your enquiry. Please try again or use WhatsApp.': 'Huduma ya barua pepe haikuweza kutuma swali lako. Tafadhali jaribu tena au tumia WhatsApp.',
        'Thank you. Your enquiry has been sent to THOMMIC TECH. We will review it and respond using the details you provided.': 'Asante. Swali lako limetumwa kwa THOMMIC TECH. Tutalipitia na kukujibu kwa kutumia taarifa ulizotoa.',
        'The request could not be sent. Please try again or contact us directly.': 'Ombi halikuweza kutumwa. Tafadhali jaribu tena au wasiliana nasi moja kwa moja.',
        'Your request has been sent to THOMMIC TECH. This is not an appointment or quotation confirmation; THOMMIC TECH will review it and contact you about the next steps.': 'Ombi lako limetumwa kwa THOMMIC TECH. Huu si uthibitisho wa miadi au makadirio; THOMMIC TECH italipitia na kuwasiliana nawe kuhusu hatua zinazofuata.',
        'Email delivery has not been configured by the website owner yet.': 'Utumaji wa barua pepe bado haujaandaliwa na mmiliki wa tovuti. Tafadhali tumia WhatsApp au barua pepe.',
        'Too many submissions. Please wait and try again.': 'Maombi mengi mno. Tafadhali subiri kidogo kisha ujaribu tena.',
        'Please enter a valid name.': 'Tafadhali weka jina sahihi.',
        'Please enter a valid email address.': 'Tafadhali weka barua pepe sahihi.',
        'This website origin is not allowed.': 'Anwani ya tovuti hii hairuhusiwi.',
        'We could not send your enquiry right now. Please try again or contact us through WhatsApp.': 'Hatukuweza kutuma swali lako sasa hivi. Tafadhali jaribu tena au wasiliana nasi kupitia WhatsApp.',
        'Invalid form submission.': 'Fomu iliyotumwa si sahihi.',
        'Sent': 'Imetumwa',
        'Light': 'Mwanga',
        'Dark': 'Giza',
        'Hello! I’m the THOMMIC TECH chat assistant. What would you like to talk about? You can ask me in English or Kiswahili.': 'Habari! Mimi ni msaidizi wa gumzo wa THOMMIC TECH. Ungependa kuzungumzia nini? Unaweza kuniuliza kwa Kiswahili au Kiingereza.',
        'Open THOMMIC TECH AI Assistant': 'Fungua Msaidizi wa AI wa THOMMIC TECH',
        'Chat with THOMMIC TECH AI': 'Zungumza na AI ya THOMMIC TECH',
        'Start a new chat': 'Anza gumzo jipya',
        'Close chat': 'Funga gumzo',
        'Chat messages': 'Ujumbe wa gumzo',
        'Type your message…': 'Andika ujumbe wako…',
        'Type your message': 'Andika ujumbe wako',
        'Send message': 'Tuma ujumbe',
        'Send message (Enter)': 'Tuma ujumbe (Enter)',
        'Send': 'Tuma',
        'Sending': 'Inatuma',
        'Assistant is typing': 'Msaidizi anaandika',
        'Press Enter to send, Shift+Enter for a new line. Please don’t share passwords or payment details in chat.': 'Bonyeza Enter kutuma, Shift+Enter kwa mstari mpya. Tafadhali usitume nywila wala taarifa za malipo kwenye gumzo.',
        'CONNECTING…': 'INAUNGANISHA…',
        '● CHAT READY': '● GUMZO LIKO TAYARI',
        '● CONNECTING…': '● INAUNGANISHA…',
        '● AI CHAT READY': '● GUMZO LA AI LIKO TAYARI',
        '● AI ONLINE': '● AI IKO HEWANI',
        '● CHAT MODE ACTIVE': '● HALI YA GUMZO IMEWASHWA',
        'Please keep each message under 1,600 characters.': 'Tafadhali weka kila ujumbe chini ya herufi 1,600.',
        'The advanced AI service is unavailable right now. I’ll use THOMMIC TECH’s built-in information instead.': 'Huduma ya hali ya juu ya AI haipatikani kwa sasa. Nitatumia taarifa za THOMMIC TECH zilizo ndani badala yake.',
        'I couldn’t process that message just now. Please try again in a moment.': 'Sikuweza kuchakata ujumbe huo sasa hivi. Tafadhali jaribu tena baada ya muda mfupi.'
    };
    function tt(text, vars) {
        let out = lang === 'sw' && Object.prototype.hasOwnProperty.call(SW, text) ? SW[text] : text;
        if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
        return out;
    }
    window.THOMMIC_LANG = lang;
    // Swahili pages live in /sw/, so shared files are one level up.
    window.THOMMIC_ROOT = lang === 'sw' ? '../' : '';
    window.tt = tt;
})();
