# AI Session Handoff: Crust & Co.

**Last updated:** 14 December 2026

## Read first
1. [CURRENT_STATE.md](CURRENT_STATE.md): what actually exists
2. This file
3. [DESIGN_TOKENS.md](DESIGN_TOKENS.md)
4. [TECH_STACK.md](TECH_STACK.md): architecture and decision register
5. [RULES.md](../agents/RULES.md): mandatory rules

## Purpose
A premium, production-minded platform where customers customise pizzas, order, pay in test mode and track orders, and administrators manage stock and orders.

## Current progress
Documentation only. **No application code, database, integration or interface exists.**

## Architecture (proposed)
React single-page app → Express REST API (`/api/v1`) → MongoDB. Razorpay for test payments, SMTP through Nodemailer, `node-cron` inside the API process. Backend layers: route, middleware, controller, service, model.

## Stack
React, Vite, Axios, Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Razorpay Test Mode, Nodemailer, node-cron, Git/GitHub. Proposed: Tailwind CSS, JavaScript, React Router, Node.js 26 LTS.

## Brand
Modern Italian Editorial. Ivory `#F4EBDD`, burgundy `#6E252B`, olive `#596348`, espresso `#292722`, golden `#D99A54`. Serif headings, sans-serif interface. No logo exists. Golden is never used for text on ivory.

## Functional requirements

**Customer**
1. Registration with email verification.
2. JWT login and logout.
3. Email-based password reset.
4. Dashboard of pizza varieties.
5. Multi-step builder: base (5 options), sauce (5 options), cheese, multiple vegetables.
6. Live summary of ingredients and total price.
7. Razorpay test checkout.
8. Confirmation only after server-side verification.
9. Tracking: Order Received, In Kitchen, Sent to Delivery.
10. Order history.

**Administrator**
1. Separate login.
2. No public registration.
3. Inventory dashboard.
4. Categories: bases, sauces, cheeses, vegetables.
5. View and manually update stock.
6. Automatic deduction after a confirmed order.
7. Configurable low-stock threshold.
8. Automated low-stock email.
9. Order management dashboard.
10. Status updates that appear on the customer dashboard.

**Updates:** status changes must reach the customer dashboard. Polling or WebSockets are both allowed; polling is proposed (D-03).

## Conventions (proposed)
- Files: `PascalCase.jsx` for components; `kebab-case.js` elsewhere.
- Code: `camelCase` variables; `PascalCase` components and models.
- Commits: Conventional Commits (`feat:`, `fix:`, `docs:`).
- Branches: `feature/<name>`, `fix/<name>`; keep `main` working.
- Money in integer paise; timestamps stored in UTC.

## Security essentials
- Secrets only in untracked `.env` files.
- Server-side validation, authentication and role checks.
- Never trust browser-reported prices, roles or payment success.
- Verify both Razorpay signatures; process each payment once.
- Deduct stock atomically; never below zero.
- Hash passwords and one-time tokens.

## Pending tasks (suggested order)
| Phase | Work |
|---|---|
| 0 | Approvals, Git, `.gitignore`, `.env.example`, scaffolding, tooling |
| 1 | Data models, admin and catalogue seeding |
| 2 | Authentication, verification, password reset |
| 3 | Catalogue, admin inventory, pizza builder |
| 4 | Orders, payment verification, webhook, stock deduction |
| 5 | Admin orders, customer tracking and history |
| 6 | Low-stock job and email |
| 7 | Accessibility, security and end-to-end testing; deployment |

Build each phase with its interface, API and tests together.

## Instructions for the next agent
1. Read the five documents above, then inspect the repository. If code and documents disagree, report it and correct the documents to match reality.
2. Do not treat **Proposed** decisions as approved. Ask the owner about any that affect your task.
3. Start at Phase 0 unless CURRENT_STATE.md shows otherwise, and only when the owner asks for implementation.
4. Make small, tested changes.
5. Before finishing, update CURRENT_STATE.md, and this file if architecture, progress or next steps changed.
