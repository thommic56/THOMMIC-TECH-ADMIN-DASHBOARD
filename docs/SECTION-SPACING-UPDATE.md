# THOMMIC TECH – Section Spacing Update

## Purpose
Reduce the excessive space visible above the Services and Contact headings when visitors use the navigation links.

## Changes
- Set a single scroll offset for the sticky header using `scroll-padding-top`.
- Removed the additional `scroll-margin-top` offset previously applied to anchored sections, which combined with the page scroll padding and created an unnecessarily large landing gap.
- Reduced the top padding of the Services and Contact sections on desktop and mobile while preserving their bottom spacing and internal layouts.

## Files changed
- `css/style.css`

No HTML, JavaScript, contact form, location, WhatsApp, social, theme-controller or legal-page behaviour was changed.

## Verification
- The updated CSS rules were checked for placement at the end of the stylesheet so they override the earlier general section spacing rules.
- JavaScript was not modified.
- Live browser and physical-device visual verification remain to be performed in the local browser using Live Server.
