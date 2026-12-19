# ACCESSIBILITY REPORT

Automated axe-core checks are included in the Playwright suite and reported no serious or critical violations on the key pages covered by that test. Earlier probes also checked representative contrast/landmark issues and 320px overflow.

Implemented semantics include a skip link, labeled navigation/forms, focus-visible styles, dialog/date-picker ARIA handling, localized direction and keyboard-operable controls.

Not a complete certification: full manual keyboard-only search/filter/detail review, screen-reader testing, focus restoration in every dialog, every dark-mode page, touch testing and a complete WCAG 2.2 AA audit remain not run. Firefox/WebKit accessibility checks are also not run.
