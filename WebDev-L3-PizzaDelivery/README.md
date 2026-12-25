<div align="center">

# Crust & Co.

**An artisan pizza ordering and inventory management platform**

`Status: documentation stage` · `No application code yet`

</div>

---

Crust & Co. will let customers build their own pizza, pay in Razorpay Test Mode and follow their order, while administrators manage ingredients and fulfilment. The visual direction is **Modern Italian Editorial**.

> [!IMPORTANT]
> This repository currently contains documentation only. It cannot be installed or run.

## Planned features

| Customers | Administrators |
|---|---|
| Email-verified registration and password reset | Separate login, no public sign-up |
| Pizza varieties dashboard | Inventory for bases, sauces, cheeses and vegetables |
| Builder: 5 bases, 5 sauces, cheese, vegetables | Manual stock updates |
| Live summary and price | Automatic deduction after confirmed orders |
| Razorpay test checkout, verified on the server | Configurable low-stock email alerts |
| Order tracking and history | Order management and status updates |

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Axios, Tailwind CSS *(proposed)* |
| Backend | Node.js, Express |
| Data | MongoDB, Mongoose |
| Security | JWT, bcryptjs |
| Services | Razorpay Test Mode, Nodemailer, node-cron |

## Architecture overview (proposed)

```text
React SPA ── REST/JSON ──> Express API ──> MongoDB
                              ├──> Razorpay (test)
                              ├──> Email (SMTP)
                              └──  Scheduled low-stock check
```

Order status will refresh by polling *(proposed)*. Details: [TECH_STACK.md](docs/TECH_STACK.md).

## Screenshots
*To be added once interfaces exist.*

## Prerequisites (for upcoming setup)
- Node.js 26 LTS *(proposed)* and npm
- Git
- MongoDB replica set, such as MongoDB Atlas
- Razorpay account with Test Mode keys
- SMTP account

## Setup
**Not yet available.** There is no `package.json`, `frontend/`, `backend/` or `.env.example`. Installation steps will be added after scaffolding is created and tested.

## Environment variables
Secrets will live in untracked `.env` files, with placeholders in `.env.example`. The server will need settings for the database, JWT, Razorpay, SMTP and admin seeding. The proposed list is in [TECH_STACK.md](docs/TECH_STACK.md#10-environment-variables-proposed-names).

## Development commands
None confirmed yet.

## Project structure (current)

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

The planned `frontend/` and `backend/` layout is in [TECH_STACK.md](docs/TECH_STACK.md#4-proposed-folder-structure-d-11).

## Security notes
The design requires server-side price calculation, payment verification and role checks, hashed passwords, and no secrets in Git. These are requirements, **not yet implemented protections**.

## Development status
- [x] Project documentation
- [x] Environment setup
- [x] Authentication
- [x] Catalogue, inventory and pizza builder
- [x] Orders and payments
- [x] Tracking and notifications
- [ ] Testing and deployment

## Future improvements
Ideas outside the current scope: a multi-item cart, coupons, a delivery status, saved pizzas, WebSocket updates and sales reporting.

## Documentation
| Document | Purpose |
|---|---|
| [Current state](docs/CURRENT_STATE.md) | What exists today |
| [Handoff](docs/HANDOFF.md) | Context for the next session |
| [Design tokens](docs/DESIGN_TOKENS.md) | Visual system |
| [Tech stack](docs/TECH_STACK.md) | Architecture and decisions |
| [Rules](agents/RULES.md) | Development standards |

## License
Not yet chosen.
