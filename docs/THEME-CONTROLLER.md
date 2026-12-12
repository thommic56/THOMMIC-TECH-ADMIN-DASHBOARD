# THOMMIC TECH Theme Controller

The website now opens in **Dark Mode by default**. The theme controller is available in the main navigation and on both legal pages.

- **Dark theme (default):** deep navy and blue surfaces, light text and bright blue accents.
- **Light theme:** a complete white/light presentation across the hero, every main section, cards, technology showcase, contact panel and form, footer, Privacy Policy and Terms of Service. Text changes to dark navy/grey and blue remains the accent colour.
- The visitor can switch themes without reloading the page.
- The selected preference is saved in browser `localStorage` under `thommic-tech-theme-v2` and restored on later visits.
- The preference is shared by the homepage, Privacy Policy and Terms of Service pages on the same domain.
- The control supports keyboard use and updates its accessible label, title and `aria-pressed` state.
- The browser theme colour updates when the visitor switches themes.

The `v2` storage key intentionally makes Dark Mode the new first-visit default rather than reusing a previous saved Light Mode preference from the earlier theme-controller version. Once a visitor switches themes after this update, their new selection is remembered.
