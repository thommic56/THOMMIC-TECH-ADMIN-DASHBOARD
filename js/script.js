/* =========================================
   THOMMIC TECH - JAVASCRIPT
========================================= */

// 0. Persistent light / dark theme controller
const THEME_STORAGE_KEY = "thommic-tech-theme-v3";
const themeToggle = document.getElementById("themeToggle");
const themeToggleIcon = document.getElementById("themeToggleIcon");
const themeToggleLabel = document.getElementById("themeToggleLabel");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme, persist = true) {
    const selectedTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = selectedTheme;

    if (themeColorMeta) {
        themeColorMeta.setAttribute(
            "content",
            selectedTheme === "dark" ? "#071426" : "#ffffff"
        );
    }

    if (themeToggle) {
        const darkModeEnabled = selectedTheme === "dark";
        themeToggle.setAttribute("aria-pressed", String(darkModeEnabled));
        themeToggle.setAttribute(
            "title",
            darkModeEnabled ? tt("Switch to light theme") : tt("Switch to dark theme")
        );
        themeToggle.setAttribute("aria-label", tt("Toggle dark theme"));
    }

    if (themeToggleIcon) {
        themeToggleIcon.innerHTML = selectedTheme === "dark"
            ? '<i class="bi bi-sun-fill" aria-hidden="true"></i>'
            : '<i class="bi bi-moon-stars-fill" aria-hidden="true"></i>';
    }

    if (themeToggleLabel) {
        themeToggleLabel.textContent = selectedTheme === "dark" ? tt("Light") : tt("Dark");
    }

    if (persist) {
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, selectedTheme);
        } catch (error) {
            // The theme still works for this page if browser storage is blocked.
        }
    }
}

let initialTheme = "dark";
try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === "dark" || savedTheme === "light") {
        initialTheme = savedTheme;
    }
} catch (error) {
    // Use the default dark theme when browser storage is unavailable.
}
applyTheme(initialTheme, false);

// 0.1 Keep the glass navigation treatment consistent on every content page.
// The same scroll state is applied on Home, Services, Projects, Insights,
// Get Started and any future page that uses the shared .header component.
const siteHeader = document.querySelector(".header");
let headerScrollUpdatePending = false;

function updateHeaderScrollState() {
    if (!siteHeader || headerScrollUpdatePending) return;
    headerScrollUpdatePending = true;

    window.requestAnimationFrame(() => {
        siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
        headerScrollUpdatePending = false;
    });
}

if (siteHeader) {
    updateHeaderScrollState();
    window.addEventListener("scroll", updateHeaderScrollState, { passive: true });
    window.addEventListener("pageshow", updateHeaderScrollState);
}

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const nextTheme = document.documentElement.dataset.theme === "dark"
            ? "light"
            : "dark";
        applyTheme(nextTheme);
    });
}

// 1. Accessible mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function closeNavigation() {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", tt("Open navigation menu"));
    menuToggle.innerHTML = '<i class="bi bi-list" aria-hidden="true"></i>';
}

if (menuToggle && navLinks) {
    // Read the current accessibility state instead of relying on a class toggle.
    // This keeps rapid taps and repeated open/close actions in sync.
    menuToggle.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();

        const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
        navLinks.classList.toggle("active", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? tt("Close navigation menu") : tt("Open navigation menu")
        );
        menuToggle.innerHTML = isOpen
            ? '<i class="bi bi-x-lg" aria-hidden="true"></i>'
            : '<i class="bi bi-list" aria-hidden="true"></i>';
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeNavigation);
    });

    document.addEventListener("click", (event) => {
        if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
            closeAllDropdowns();
            closeNavigation();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            const openDropdown = dropdownItems.find((item) => item.classList.contains("is-open"));
            if (openDropdown) {
                closeDropdown(openDropdown, true);
                return;
            }
            closeNavigation();
            menuToggle.focus();
        }
    });
}

// 1.1 Accessible Services and Projects dropdown navigation.
const dropdownItems = Array.from(document.querySelectorAll(".nav-item-dropdown"));

function closeDropdown(item, returnFocus = false) {
    const trigger = item?.querySelector(".nav-dropdown-toggle");
    if (!item || !trigger) return;
    item.classList.remove("is-open");
    trigger.setAttribute("aria-expanded", "false");
    if (returnFocus) trigger.focus();
}

function closeAllDropdowns(except = null) {
    dropdownItems.forEach((item) => {
        if (item !== except) closeDropdown(item);
    });
}

dropdownItems.forEach((item) => {
    const trigger = item.querySelector(".nav-dropdown-toggle");
    if (!trigger) return;

    trigger.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const shouldOpen = !item.classList.contains("is-open");
        closeAllDropdowns(item);
        item.classList.toggle("is-open", shouldOpen);
        trigger.setAttribute("aria-expanded", String(shouldOpen));
    });

    item.querySelectorAll(".nav-dropdown-menu a").forEach((link) => {
        link.addEventListener("click", () => {
            closeAllDropdowns();
        });
    });
});

// 2. Smooth scrolling respects the visitor's reduced-motion preference.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
        const targetId = link.getAttribute("href");
        if (!targetId || targetId === "#") return;

        const target = document.getElementById(targetId.slice(1));
        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "auto"
                : "smooth",
            block: "start"
        });
    });
});

// 2.1 Professional navigation hover and active-section feedback.
// Hover/focus styling is handled in CSS; this keeps the current section
// highlighted while visitors scroll or use the top navigation links.
const mainNavigationLinks = navLinks
    ? Array.from(navLinks.querySelectorAll('a[href^="#"]'))
    : [];

const mainNavigationSections = mainNavigationLinks
    .map((link) => {
        const target = document.querySelector(link.getAttribute("href"));
        return target ? { link, target } : null;
    })
    .filter(Boolean);

function setActiveNavigationLink(sectionId) {
    mainNavigationLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${sectionId}`;
        link.classList.toggle("is-active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

let navigationUpdateQueued = false;
function updateActiveNavigationLink() {
    if (!mainNavigationSections.length || navigationUpdateQueued) return;
    navigationUpdateQueued = true;

    window.requestAnimationFrame(() => {
        const headerHeight = document.querySelector(".header")?.offsetHeight || 0;
        const activationPoint = window.scrollY + headerHeight +
            Math.min(150, Math.max(60, window.innerHeight * 0.2));

        let activeSection = mainNavigationSections[0];

        for (const item of mainNavigationSections) {
            if (item.target.offsetTop <= activationPoint) {
                activeSection = item;
            }
        }

        // At the very bottom, identify the final linked section as current.
        const pageBottom = window.scrollY + window.innerHeight;
        if (pageBottom >= document.documentElement.scrollHeight - 4) {
            activeSection = mainNavigationSections[mainNavigationSections.length - 1];
        }

        setActiveNavigationLink(activeSection.target.id);
        navigationUpdateQueued = false;
    });
}

if (mainNavigationSections.length) {
    window.addEventListener("scroll", updateActiveNavigationLink, { passive: true });
    window.addEventListener("resize", updateActiveNavigationLink);
    updateActiveNavigationLink();
}

// Footer year is updated using the dedicated #currentYear element below.

// =================================
// CONTACT FORM AND SUBMISSION
// =================================
const contactForm = document.querySelector(".contact-form");
const contactFormStatus = document.getElementById("contactFormStatus");
let isSubmitting = false;

function setFormStatus(message, state = "") {
    if (!contactFormStatus) return;
    contactFormStatus.textContent = message;
    contactFormStatus.classList.toggle("is-success", state === "success");
    contactFormStatus.classList.toggle("is-error", state === "error");
}

if (contactForm) {
    const submitButton = contactForm.querySelector('button[type="submit"]');
    const submitLabel = submitButton?.querySelector(".submit-label");
    const contactOriginalLabel = submitLabel?.textContent || tt("Send Enquiry");
    const emailInput = contactForm.elements.namedItem("email");
    const phoneInput = contactForm.elements.namedItem("phone");

    emailInput?.addEventListener("input", () => emailInput.setCustomValidity(""));
    phoneInput?.addEventListener("input", () => phoneInput.setCustomValidity(""));

    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (isSubmitting) return;
        setFormStatus("");

        if (!contactForm.reportValidity()) return;

        const emailValue = emailInput?.value.trim() || "";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailValue)) {
            emailInput?.setCustomValidity(tt("Enter a valid email address."));
            emailInput?.reportValidity();
            return;
        }

        if (phoneInput && !isValidPhone(phoneInput.value)) {
            phoneInput.setCustomValidity(PHONE_ERROR_MESSAGE);
            phoneInput.reportValidity();
            return;
        }

        const endpoint = contactForm.getAttribute("action");
        if (!endpoint || endpoint !== '/api/contact') {
            setFormStatus(
                tt("The online contact service is not configured. Please use WhatsApp or email instead."),
                "error"
            );
            return;
        }

        isSubmitting = true;
        let sentOk = false;
        if (submitButton) submitButton.disabled = true;
        if (submitLabel) submitLabel.textContent = tt("Sending…");
        setFormStatus(tt("Sending your enquiry. Please keep this page open…"));

        try {
            // Send the form to the website backend; Email API credentials remain server-side.
            const payload = Object.fromEntries(new FormData(contactForm).entries());
            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(payload)
            });

            let result;
            try {
                result = await response.json();
            } catch {
                throw new Error(tt("The email service returned an unreadable response."));
            }

            if (!response.ok || !(result.success === true || result.success === "true")) {
                throw new Error(
                    tt(result.message || result.error ||
                    "The email service could not send your enquiry. Please try again or use WhatsApp.")
                );
            }

            setFormStatus(
                tt("Thank you. Your enquiry has been sent to THOMMIC TECH. We will review it and respond using the details you provided."),
                "success"
            );
            contactForm.reset();
            sentOk = true;
        } catch (error) {
            setFormStatus(
                friendlyFormError(error, tt("Your enquiry could not be submitted. Please try again or contact us through WhatsApp.")),
                "error"
            );
        } finally {
            isSubmitting = false;
            if (sentOk) {
                showSentState(submitButton, submitLabel, contactOriginalLabel);
            } else {
                if (submitButton) submitButton.disabled = false;
                if (submitLabel) submitLabel.textContent = contactOriginalLabel;
            }
        }
    });
}

const currentYear = document.getElementById("currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

// Project enquiry wizard: step validation, progress state and review summary.
const projectWizardControllers = new WeakMap();

function initProjectEnquiryWizard(form) {
    const steps = Array.from(form.querySelectorAll('[data-wizard-step]'));
    const indicators = Array.from(form.querySelectorAll('[data-wizard-indicator]'));
    const countLabel = form.querySelector('[data-wizard-count]');
    const reviewBindings = {
        service: form.querySelector('[data-review-service]'),
        description: form.querySelector('[data-review-description]'),
        location: form.querySelector('[data-review-location]'),
        budget: form.querySelector('[data-review-budget]'),
        timeframe: form.querySelector('[data-review-timeframe]')
    };
    if (!steps.length) return;

    let currentStep = 0;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const setStep = (index, options = {}) => {
        currentStep = Math.max(0, Math.min(index, steps.length - 1));
        steps.forEach((step, stepIndex) => {
            step.hidden = stepIndex !== currentStep;
            step.setAttribute('aria-hidden', String(stepIndex !== currentStep));
        });
        indicators.forEach((indicator, stepIndex) => {
            indicator.classList.toggle('is-current', stepIndex === currentStep);
            indicator.classList.toggle('is-complete', stepIndex < currentStep);
            if (stepIndex === currentStep) indicator.setAttribute('aria-current', 'step');
            else indicator.removeAttribute('aria-current');
        });
        if (countLabel) countLabel.textContent = tt('Step {n} of {total}', { n: currentStep + 1, total: steps.length });

        if (currentStep === steps.length - 1) updateReview();

        if (options.focus !== false) {
            const focusTarget = steps[currentStep].querySelector('input:not([type="hidden"]), select, textarea, button');
            if (focusTarget) focusTarget.focus({ preventScroll: true });
        }
        if (options.scroll) {
            form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
        }
    };

    const validatePanel = (panel) => {
        const fields = Array.from(panel.querySelectorAll('input, select, textarea'))
            .filter((field) => field.willValidate && !field.disabled);
        for (const field of fields) {
            if (!field.checkValidity()) {
                field.reportValidity();
                field.focus({ preventScroll: true });
                return false;
            }
        }
        return true;
    };

    const validateAllSteps = () => {
        for (let stepIndex = 0; stepIndex < steps.length; stepIndex += 1) {
            const panel = steps[stepIndex];
            const fields = Array.from(panel.querySelectorAll('input, select, textarea'))
                .filter((field) => field.willValidate && !field.disabled);
            const invalidField = fields.find((field) => !field.checkValidity());
            if (invalidField) {
                setStep(stepIndex, { focus: false, scroll: true });
                window.requestAnimationFrame(() => {
                    invalidField.reportValidity();
                    invalidField.focus({ preventScroll: true });
                });
                return false;
            }
        }
        return true;
    };

    const updateReview = () => {
        const value = (name) => {
            const field = form.elements.namedItem(name);
            if (field && field.tagName === 'SELECT' && field.selectedIndex >= 0 && field.value.trim()) {
                // Show the visitor's own-language label; the submitted value stays the English one.
                return field.options[field.selectedIndex].text.trim();
            }
            return field && typeof field.value === 'string' && field.value.trim()
                ? field.value.trim()
                : '';
        };
        if (reviewBindings.service) reviewBindings.service.textContent = value('service') || tt('Not selected');
        if (reviewBindings.description) {
            const description = value('project_description');
            reviewBindings.description.textContent = description
                ? (description.length > 180 ? `${description.slice(0, 177)}…` : description)
                : tt('Not provided');
        }
        if (reviewBindings.location) reviewBindings.location.textContent = value('project_location') || tt('Not provided');
        if (reviewBindings.budget) reviewBindings.budget.textContent = value('estimated_budget') || tt('Not specified');
        if (reviewBindings.timeframe) reviewBindings.timeframe.textContent = value('preferred_timeframe') || tt('Not decided');
    };

    form.querySelectorAll('[data-wizard-next]').forEach((button) => {
        button.addEventListener('click', () => {
            if (!validatePanel(steps[currentStep])) return;
            setStep(currentStep + 1, { focus: true, scroll: true });
        });
    });

    form.querySelectorAll('[data-wizard-back]').forEach((button) => {
        button.addEventListener('click', () => setStep(currentStep - 1, { focus: true, scroll: true }));
    });

    // Enter moves forward on intermediate steps instead of accidentally submitting the form.
    form.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' || event.shiftKey || event.target.matches('textarea, button')) return;
        if (currentStep < steps.length - 1) {
            event.preventDefault();
            const nextButton = steps[currentStep].querySelector('[data-wizard-next]');
            nextButton?.click();
        }
    });

    form.addEventListener('input', () => {
        if (currentStep === steps.length - 1) updateReview();
    });
    form.addEventListener('change', () => {
        if (currentStep === steps.length - 1) updateReview();
    });

    setStep(0, { focus: false });
    projectWizardControllers.set(form, {
        validateAll: validateAllSteps,
        reset: () => setStep(0, { focus: false, scroll: false })
    });
}

document.querySelectorAll('form[data-wizard="project-enquiry"]').forEach(initProjectEnquiryWizard);

// A phone number is required on every form. It must contain 7-15 real digits (so "       " or "+++" is rejected).
const PHONE_ERROR_MESSAGE = tt("Please enter a valid phone number, for example +255 7XX XXX XXX.");
const isValidPhone = (value) => {
    const text = String(value || "").trim();
    const digits = text.replace(/\D/g, "");
    return /^\+?[0-9().\s-]{7,25}$/.test(text) && digits.length >= 7 && digits.length <= 15;
};

// A network-level failure (browser throws TypeError "Failed to fetch") gets a clear, actionable message.
const NETWORK_ERROR_MESSAGE = tt("We could not reach the contact service. Please check your internet connection and try again, turn off any ad blocker for this page, or contact THOMMIC TECH directly on WhatsApp (+255 795 883 348). Your details are still in the form.");
const friendlyFormError = (error, fallback) => {
    if (error instanceof TypeError) return NETWORK_ERROR_MESSAGE;
    return error instanceof Error && error.message ? error.message : fallback;
};

// After a successful send the button itself confirms it: green tt("Sent") with a check mark for a few
// seconds (and it stays disabled so a double-click cannot send the same request twice).
const SENT_STATE_MS = 6000;
function showSentState(button, labelEl, restoreLabel, onRestore) {
    if (!button) { if (onRestore) onRestore(); return; }
    const icon = button.querySelector("i");
    const previousIcon = icon ? icon.className : "";
    button.classList.add("is-sent");
    button.disabled = true;
    if (labelEl) labelEl.textContent = tt("Sent");
    // Inline SVG check mark, so it still shows if the icon font is blocked or slow to load.
    if (icon) {
        icon.className = "tt-sent-icon";
        icon.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 14.4-4-4 1.4-1.4 2.6 2.6 5-5 1.4 1.4-6.4 6.4Z"/></svg>';
    }
    window.setTimeout(() => {
        button.classList.remove("is-sent");
        button.disabled = false;
        if (labelEl) labelEl.textContent = restoreLabel;
        if (icon) { icon.className = previousIcon; icon.innerHTML = ""; }
        if (onRestore) onRestore();
    }, SENT_STATE_MS);
}

// 5. Quote and consultation request forms submit to the same-origin backend email endpoint.
const leadForms = document.querySelectorAll("form[data-contact-submit]");

leadForms.forEach((form) => {
    const status = form.querySelector(".lead-form-status");
    const submitButton = form.querySelector('button[type="submit"]');
    const submitLabel = submitButton?.querySelector(".submit-label");
    const originalLabel = submitLabel?.textContent || submitButton?.textContent || tt("Submit request");
    const emailField = form.elements.namedItem("email");
    emailField?.addEventListener("input", () => emailField.setCustomValidity(""));

    const setLeadStatus = (message, state = "") => {
        if (!status) return;
        status.textContent = message;
        status.classList.toggle("is-success", state === "success");
        status.classList.toggle("is-error", state === "error");
    };

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (form.dataset.submitting === "true") return;
        setLeadStatus("");

        const wizardController = projectWizardControllers.get(form);
        if (wizardController) {
            if (!wizardController.validateAll()) return;
        } else if (!form.reportValidity()) {
            return;
        }

        const endpoint = form.getAttribute("action");
        if (!endpoint || endpoint !== '/api/contact') {
            setLeadStatus(tt("The online enquiry service is not configured. Please use the contact details on this website."), "error");
            return;
        }

        const honeypot = form.querySelector('input[name="_honey"]');
        if (honeypot?.value.trim()) return;

        const phone = form.elements.namedItem("phone");
        if (phone && !isValidPhone(phone.value)) {
            phone.setCustomValidity(PHONE_ERROR_MESSAGE);
            phone.reportValidity();
            phone.addEventListener("input", () => phone.setCustomValidity(""), { once: true });
            return;
        }

        const email = form.elements.namedItem("email");
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
            email.setCustomValidity(tt("Enter a valid email address."));
            email.reportValidity();
            return;
        }
        email?.addEventListener("input", () => email.setCustomValidity(""), { once: true });

        form.dataset.submitting = "true";
        let sentOk = false;
        if (submitButton) submitButton.disabled = true;
        if (submitLabel) submitLabel.textContent = tt("Sending…");
        setLeadStatus(tt("Sending your request securely. Please keep this page open."));

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Accept": "application/json" },
                body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
            });
            let result;
            try { result = await response.json(); }
            catch { throw new Error(tt("The email service returned an unreadable response.")); }

            if (!response.ok || !(result.success === true || result.success === "true")) {
                throw new Error(tt(result.message || result.error || "The request could not be sent. Please try again or contact us directly."));
            }

            setLeadStatus(tt("Your request has been sent to THOMMIC TECH. This is not an appointment or quotation confirmation; THOMMIC TECH will review it and contact you about the next steps."), "success");
            form.reset();
            sentOk = true;
        } catch (error) {
            setLeadStatus(friendlyFormError(error, tt("Your request could not be submitted. Please try again.")), "error");
        } finally {
            form.dataset.submitting = "false";
            if (sentOk) {
                // Keep the quote wizard on its last step while tt("Sent") is visible, then return to step 1.
                showSentState(submitButton, submitLabel, originalLabel, () => wizardController?.reset());
            } else {
                if (submitButton) submitButton.disabled = false;
                if (submitLabel) submitLabel.textContent = originalLabel;
            }
        }
    });
});

// Consultation requests are requests only; set the minimum date to the visitor's local today.
const consultationDate = document.getElementById("consultDate");
if (consultationDate) {
    const now = new Date();
    const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString().slice(0, 10);
    consultationDate.min = localToday;
}

// Preselect a quote service when a visitor arrives from a service detail link.
const quoteService = document.getElementById("quoteService");
if (quoteService) {
    const params = new URLSearchParams(window.location.search);
    const requestedService = params.get("service");
    if (requestedService) {
        const matchingOption = Array.from(quoteService.options).find((option) =>
            option.value.toLowerCase() === requestedService.toLowerCase() ||
            option.textContent.trim().toLowerCase() === requestedService.toLowerCase()
        );
        if (matchingOption) quoteService.value = matchingOption.value;
    }
}


// 6. Lightweight branded page loader. It appears only when a page takes
// more than a brief moment to load and never blocks access indefinitely.
(function initBrandedPreloader() {
    if (!document.body) return;

    const loader = document.createElement("div");
    loader.className = "site-preloader";
    loader.setAttribute("role", "status");
    loader.setAttribute("aria-live", "polite");
    loader.setAttribute("aria-label", tt("Loading THOMMIC TECH"));
    loader.innerHTML = `
        <div class="preloader-content">
            <img class="preloader-logo" src="${(window.THOMMIC_ROOT || '')}assets/images/thommic-tech-logo.png" alt="" width="84" height="84">
            <div class="preloader-wordmark">THOMMIC<span>TECH</span></div>
            <div class="preloader-track" aria-hidden="true"></div>
        </div>`;
    document.body.append(loader);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown = false;
    let completed = false;
    const revealTimer = window.setTimeout(() => {
        if (completed) return;
        shown = true;
        loader.classList.add("is-visible");
    }, prefersReducedMotion ? 260 : 130);

    const finish = () => {
        if (completed) return;
        completed = true;
        window.clearTimeout(revealTimer);
        if (!shown) {
            loader.remove();
            return;
        }
        loader.classList.add("is-leaving");
        window.setTimeout(() => loader.remove(), prefersReducedMotion ? 0 : 240);
    };

    if (document.readyState === "complete") {
        // Avoid a distracting flash when the page is already fully loaded.
        completed = true;
        window.clearTimeout(revealTimer);
        loader.remove();
        return;
    }
    window.addEventListener("load", finish, { once: true });
    // Fail-safe in case a third-party asset never finishes loading.
    window.setTimeout(finish, 2400);
})();

// 7. Floating back-to-top control removed: the AI assistant is the sole fixed action.

// 8. Accessible testimonial carousel. Only entries with explicit publication
// permission are rendered. The data list is intentionally empty until real
// customer feedback is supplied and approved.
(function initTestimonialCarousel() {
    const root = document.querySelector("[data-testimonial-carousel]");
    const dataNode = document.getElementById("thommicTestimonials");
    if (!root || !dataNode) return;

    const emptyState = root.querySelector("[data-testimonial-empty]");
    const viewport = root.querySelector("[data-testimonial-viewport]");
    const track = root.querySelector("[data-testimonial-track]");
    const controls = root.querySelector("[data-testimonial-controls]");
    const counter = root.querySelector("[data-testimonial-counter]");
    const previousButton = root.querySelector("[data-testimonial-previous]");
    const nextButton = root.querySelector("[data-testimonial-next]");
    if (!emptyState || !viewport || !track || !controls || !counter || !previousButton || !nextButton) return;

    let entries = [];
    try {
        const parsed = JSON.parse(dataNode.textContent || "[]");
        if (Array.isArray(parsed)) {
            entries = parsed.filter((entry) =>
                entry && entry.permission === true &&
                typeof entry.name === "string" && entry.name.trim() &&
                typeof entry.quote === "string" && entry.quote.trim()
            );
        }
    } catch (error) {
        console.warn("THOMMIC TECH testimonials data could not be read.", error);
    }

    if (!entries.length) return; // section stays hidden: no unfinished-looking empty state

    const section = root.closest("section");
    if (section) section.hidden = false;

    let currentIndex = 0;
    emptyState.hidden = true;
    viewport.hidden = false;
    controls.hidden = entries.length < 2;

    const render = () => {
        const entry = entries[currentIndex];
        const slide = document.createElement("article");
        slide.className = "testimonial-slide";
        slide.setAttribute("role", "group");
        slide.setAttribute("aria-roledescription", "slide");
        slide.setAttribute("aria-label", tt('Testimonial {n} of {total}', { n: currentIndex + 1, total: entries.length }));

        const quoteMark = document.createElement("span");
        quoteMark.className = "testimonial-quote-mark";
        quoteMark.setAttribute("aria-hidden", "true");
        quoteMark.textContent = "“";

        const quote = document.createElement("blockquote");
        quote.textContent = entry.quote.trim();

        const attribution = document.createElement("div");
        attribution.className = "testimonial-attribution";
        const name = document.createElement("strong");
        name.textContent = entry.name.trim();
        attribution.append(name);

        if (typeof entry.role === "string" && entry.role.trim()) {
            const role = document.createElement("span");
            role.textContent = entry.role.trim();
            attribution.append(role);
        }
        if (typeof entry.service === "string" && entry.service.trim()) {
            const service = document.createElement("span");
            service.textContent = `· ${entry.service.trim()}`;
            attribution.append(service);
        }

        slide.append(quoteMark, quote, attribution);
        track.replaceChildren(slide);
        counter.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(entries.length).padStart(2, "0")}`;
        previousButton.disabled = entries.length < 2;
        nextButton.disabled = entries.length < 2;
    };

    previousButton.addEventListener("click", () => {
        currentIndex = (currentIndex - 1 + entries.length) % entries.length;
        render();
    });
    nextButton.addEventListener("click", () => {
        currentIndex = (currentIndex + 1) % entries.length;
        render();
    });
    render();
})();
