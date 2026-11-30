# Issue #1145: Parts 1 and 2 visual verification

These ten **after** screenshots were captured from implementation commit
`9dafa65a46f00255d8bc7d8d9c46e0f2c595f79d` on 1 December 2026.
Each PNG is an unmodified viewport capture at the dimensions in its filename.

Environment: the real local Vite frontend, FastAPI backend and PostgreSQL 16,
started using the documented development setup. Data came from `seed_admin.py`
and `seed_demo.py`; no production credentials or real financial data were used.
A second empty demo company was created for the first-bill checks (the local
`global_settings.max_companies` limit was raised from 1 to 2).
Browser: Playwright Chromium 145.0.7632.6, headless, Asia/Kolkata timezone.

## Captures

Every case has a `390x844.png` and a `1440x900.png` capture:

- `after-new-quotation-*`: Document type, Quotation selected; no invoice count.
- `after-new-proforma-*`: Document type, Proforma invoice selected; no invoice count.
- `after-edit-quotation-*`: saved quotation, disabled document selector; no invoice count.
- `after-normal-invoice-*`: after Change in the seeded company, Sales selected;
  the count is visible on desktop and remains hidden on phones.
- `after-first-bill-change-*`: empty company after Change, Sales invoice selected.

The native select controls were not replaced or drawn over. The screenshots show
closed selects; the actual DOM options and selected values were asserted in the
browser rather than inferred from the images.

## Browser assertions

All of these passed at both viewport sizes:

- New quotation and proforma have the correct title, initial selection, Document
  type label, and exactly Quotation / Proforma invoice as options.
- Switching in both directions preserves the Valid until default and offer-only list.
- Saved quotation editing keeps the selector disabled with the same two options.
- Cancelling the quotation edit returns to sales with the full list.
- Quotations and proformas render no invoice-count pill.
- The normal composer after Change retains all six options; switching to Quotation
  hides the count without restricting that list, and switching back restores the count.
- First-bill Change retains Sales invoice, Purchase, Quotation and Proforma invoice;
  each can be selected, and the existing hint is unchanged.
- No horizontal overflow or uncaught browser page errors.

`browser-results.json` records the ten completed cases. This was focused composer
QA, not a rerun of the entire E2E suite. Creating the first saved invoice and the
subsequent full-list transition were not exercised in this browser pass; the
existing first-run unit tests and implementation remain unchanged.

## Before images

The following are **issue-provided baseline images**, not local captures. The demo
company and surrounding layout differ from this checkout. The issue's illustrated
open dropdowns are not screenshots of our native select's expanded popup.

- [Desktop new quotation baseline](https://raw.githubusercontent.com/nikhilb2/simple-invoicing-free-gst-billing-software/issue-assets/1145/before-desktop-new-quotation.png)
- [Phone new quotation baseline](https://raw.githubusercontent.com/nikhilb2/simple-invoicing-free-gst-billing-software/issue-assets/1145/before-phone-new-quotation.png)

## Reproduce manually

Start the documented development services and seed a local demo database. Sign in
with the development admin, then open `/invoices?new=quotation`,
`/invoices?new=proforma`, and `/invoices?edit_quotation=<saved quotation id>`.
Check both types, the validity date, the disabled edit control and the header.
Open `/invoices` in the seeded company and tap Change to inspect all six choices.
Repeat in an empty demo company to inspect the first-bill four-choice list.
Use 390 x 844 and 1440 x 900 viewports.
