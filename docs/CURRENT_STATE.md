# Current State: Crust & Co.

**Last updated:** 14 December 2026

## Overview
Crust & Co. is a planned premium pizza ordering and inventory management platform with **Customer** and **Administrator** roles.

## Stage
**Documentation and environment setup.** No application code has been written.

## Confirmed technology choices
React, Vite, Axios, Node.js, Express, MongoDB with Mongoose, JWT, bcryptjs, Razorpay Test Mode, Nodemailer, node-cron, Git and GitHub.

Tailwind CSS (D-02) and HTTP polling (D-03) are **proposed**, not confirmed. See the [decision register](TECH_STACK.md#1-decision-register).

## Completed
- [x] Initial documentation (six files).

## Pending setup
- [ ] Owner approval of proposed decisions and open questions.
- [ ] Git repository and GitHub remote (not verified or created during documentation).
- [ ] Node.js and npm on the development machine (not verified).
- [ ] `.gitignore` and `.env.example`.
- [ ] `frontend/` and `backend/` scaffolding and dependencies.
- [ ] MongoDB replica set (Atlas or local).
- [ ] Razorpay test account, keys and webhook secret.
- [ ] SMTP account.
- [ ] Linting, formatting and test tooling.

## Existing files and folders
```text
crust-and-co/
├── README.md
├── agents/
│   └── RULES.md
└── docs/
    ├── CURRENT_STATE.md
    ├── DESIGN_TOKENS.md
    ├── HANDOFF.md
    └── TECH_STACK.md
```

## Implemented features
None.

## Not yet implemented

**Customer**
- [ ] Registration with email verification
- [ ] Login and logout
- [ ] Forgot and reset password
- [ ] Dashboard with pizza varieties
- [ ] Multi-step pizza builder
- [ ] Order summary and price
- [ ] Razorpay test checkout
- [ ] Server-verified order confirmation
- [ ] Order tracking
- [ ] Order history

**Administrator**
- [ ] Separate login, with no public registration
- [ ] Inventory dashboard for bases, sauces, cheeses and vegetables
- [ ] Manual stock updates
- [ ] Automatic stock deduction
- [ ] Configurable low-stock threshold
- [ ] Low-stock email
- [ ] Order management and status updates

## Known limitations
- Nothing can be installed or run.
- Ingredient names, prices, preset pizzas, logo and photography do not exist (Q-03, Q-10).
- Package versions in TECH_STACK.md have not been installed or tested together.
- Paid-but-out-of-stock handling is unresolved (D-07).

## Immediate next steps
1. Owner reviews D-01 to D-13 (D-12 is already confirmed) and Q-01 to Q-12.
2. Record approvals in TECH_STACK.md.
3. Set up Git, `.gitignore` and `.env.example`.
4. Scaffold client and server, then add linting and tests.
