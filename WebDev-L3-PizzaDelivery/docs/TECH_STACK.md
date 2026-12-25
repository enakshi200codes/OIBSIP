# Tech Stack and Architecture: Crust & Co.

> **Nothing in this document is implemented.** It describes the plan. See [CURRENT_STATE.md](CURRENT_STATE.md) for what exists.

**Status labels used across all documents**

| Label | Meaning |
|---|---|
| **Confirmed** | Stated in the project brief. Change only with the owner's approval. |
| **Proposed** | Recommended default, awaiting the owner's approval. |
| **Pending** | Not yet decided. |

This file holds the **decision register**. Other documents refer to decisions by ID.

## 1. Decision Register

**Status key**
- **Confirmed:** Required by the internship brief.
- **Approved:** Selected for this project.
- **Proposed:** Recommended but not yet finalised.
- **Pending:** Requires a product decision or further verification.

| ID | Decision | Status |
|---|---|---|
| D-01 | JavaScript with ES Modules across frontend and backend | Approved |
| D-02 | Tailwind CSS v4 with `@tailwindcss/vite` and `@theme` design tokens | Approved |
| D-03 | HTTP polling for order-status updates, approximately every 10–15 seconds | Approved |
| D-04 | JWT authentication using HttpOnly cookies | Approved |
| D-05 | One `users` collection with customer/admin roles; no public admin signup | Approved |
| D-06 | Atomic inventory deduction using MongoDB transactions after payment verification | Approved |
| D-07 | Handling orders when payment succeeds but inventory becomes unavailable | Pending |
| D-08 | Razorpay checkout signature verification and webhook verification | Approved |
| D-09 | Nodemailer for email notifications and node-cron for scheduled low-stock checks | Approved |
| D-10 | Store monetary values as integer paise | Approved |
| D-11 | Monorepo structure using `frontend/` and `backend/` | Approved |
| D-12 | `agents/RULES.md` as the project's shared development rules | Confirmed |
| D-13 | Node.js runtime version | Pending verification |

**Important:** Proposed defaults in this document are not automatically approved product requirements. Pending decisions must be resolved before implementing the affected feature.

## 2. Technologies

### Frontend

| Technology | Purpose | Status |
|---|---|---|
| React | Component-based customer and admin interfaces | Confirmed |
| Vite | Development server and production build | Confirmed |
| Axios | API requests, with one shared client for credentials and errors | Confirmed |
| Tailwind CSS | Token-driven, consistent styling | Proposed (D-02) |
| React Router | Client routing and protected route screens | Proposed |

### Backend and services

| Technology | Purpose | Status |
|---|---|---|
| Node.js, Express | REST API | Confirmed |
| MongoDB, Mongoose | Data storage, schemas and validation | Confirmed |
| `jsonwebtoken` (JWT) | Authentication tokens | Confirmed (JWT); library Proposed |
| `bcryptjs` | Password hashing | Confirmed |
| Razorpay (Test Mode) | Payments | Confirmed |
| Nodemailer | Verification, password reset and low-stock email | Confirmed |
| `node-cron` | Scheduled low-stock checks | Confirmed |
| Git, GitHub | Version control | Confirmed |

### Proposed supporting dependencies

None are installed. Approval of this table is required before adding them (RULES.md, rule 3).

| Package | Why it is needed |
|---|---|
| `tailwindcss`, `@tailwindcss/vite`, `@vitejs/plugin-react` | Styling and React support in Vite |
| `react-router` | Page routing |
| `razorpay` | Official server SDK for creating payment orders |
| `zod` | Schema validation of requests and environment variables |
| `helmet` | Secure HTTP headers |
| `cors` | Restrict cross-origin access if client and API are on different origins |
| `cookie-parser` | Read the session cookie |
| `express-rate-limit` | Slow down brute force and email abuse |
| `vitest`, `supertest` | Unit and API tests |
| `mongodb-memory-server` | Disposable replica set for transaction tests |
| `eslint`, `prettier` | Consistent code quality and formatting |

### Version snapshot

Latest npm releases checked on **14 December 2026**. These are not installed or compatibility-tested. Pin exact versions at setup and commit the lockfiles.

| Package | Version | Package | Version |
|---|---|---|---|
| react | 19.3.1 | express | 5.3.0 |
| vite | 8.4.2 | mongoose | 9.13.4 |
| tailwindcss | 4.3.5 | jsonwebtoken | 9.0.3 |
| react-router | 8.5.4 | bcryptjs | 3.0.3 |
| axios | 1.22.0 | razorpay | 2.9.8 |
| zod | 4.6.7 | nodemailer | 10.6.7 |
| vitest | 5.1.2 | node-cron | 4.6.0 |

`react-router` 8 requires Node.js 22.22.0 or later and React 19.2.7 or later. Node.js 26 (D-13) satisfies the Node requirement.

## 3. Architecture (proposed)

```text
 Browser (React SPA)
   |  Axios: JSON over HTTPS, session cookie
   v
 Express API  ----->  MongoDB (replica set)
   |   ^
   |   +------------  Razorpay webhook
   +--------------->  Razorpay API (create payment order)
   +--------------->  SMTP server (Nodemailer)
   +--  node-cron (low-stock check, same process)
```

The browser also loads Razorpay Checkout directly from Razorpay.

**Backend layering:** `route → middleware (auth, role, validation) → controller → service → model`. Controllers handle HTTP only; business rules live in services.

### Frontend/backend communication

- REST over JSON, under the `/api/v1` prefix.
- In development, the Vite proxy forwards `/api` to Express, so the browser sees one origin.
- The client never calculates an authoritative price, payment result, role or stock level.

### Order status updates (D-03)

The customer's order screen requests the order every **10–15 seconds** while it is visible and its status is not final. It stops when the tab is hidden and refreshes on return. Status changes are infrequent and one-directional, so polling is enough and avoids connection management. Revisit if load or latency requirements grow.

## 4. Proposed folder structure (D-11)

Only `docs/`, `agents/` and `README.md` exist today.

```text
crust-and-co/
├── frontend/                 # not created
│   └── src/
│       ├── api/            # Axios client and request functions
│       ├── components/     # reusable UI
│       ├── features/       # auth, builder, orders, inventory
│       ├── layouts/        # customer and admin shells
│       ├── pages/
│       └── styles/         # Tailwind entry and tokens
├── backend/                 # not created
│   └── src/
│       ├── config/         # env validation, database
│       ├── routes/
│       ├── controllers/
│       ├── services/       # payment, inventory, email
│       ├── models/
│       ├── middleware/
│       ├── validators/
│       ├── jobs/           # scheduled tasks
│       └── scripts/        # admin and catalogue seeding
├── docs/
├── agents/
└── README.md
```

## 5. Data model (proposed)

| Collection | Key fields |
|---|---|
| `users` | name, email (unique), passwordHash, role, isVerified, tokenVersion, hashed verification/reset tokens with expiry |
| `ingredients` | name, category (`base`, `sauce`, `cheese`, `vegetable`), price (paise), stock (never below 0), lowStockThreshold, lowStockAlertedAt, isActive |
| `pizzaPresets` | name, description, ingredient references, image reference, isActive |
| `orders` | user, snapshot of ingredient names and prices, total, delivery details, paymentStatus, orderStatus, razorpayOrderId, razorpayPaymentId (unique when present), needsAttention, statusHistory, timestamps |

The catalogue needs exactly **5 bases** and **5 sauces** (Confirmed).

**Payment status:** `pending`, `paid`, `failed`.

**Order status** (set only after payment is verified):

| Stored value | Displayed as |
|---|---|
| `received` | Order Received |
| `in_kitchen` | In Kitchen |
| `sent_to_delivery` | Sent to Delivery |

Transitions move forward one step at a time (Proposed).

## 6. API surface (proposed, none implemented)

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `/auth/verify-email`, `/auth/login`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`; `GET /auth/me` |
| Admin auth | `POST /admin/auth/login` |
| Catalogue | `GET /pizzas`, `GET /ingredients` |
| Customer orders | `POST /orders`, `POST /orders/:id/verify-payment`, `GET /orders`, `GET /orders/:id` |
| Admin inventory | `GET /admin/inventory`, `PATCH /admin/inventory/:id` |
| Admin orders | `GET /admin/orders`, `PATCH /admin/orders/:id/status` |
| Webhook | `POST /webhooks/razorpay` |

## 7. Authentication and authorization

- Passwords are hashed with bcryptjs (proposed cost factor 12). bcrypt only uses the first 72 bytes, so reject longer passwords.
- Registration creates an unverified account. Login is blocked until the email is verified.
- Verification and reset tokens are random, single-use, short-lived and stored **hashed**.
- Forgot-password responses are identical whether or not the account exists.
- **D-04:** the JWT is sent in a cookie with `HttpOnly`, `Secure` (production) and `SameSite=Lax`. State-changing requests also require an allowed `Origin`. Logout clears the cookie.
- A `tokenVersion` check invalidates old sessions after a password reset. Logout alone does not revoke a copied token before it expires.
- Roles are `customer` and `admin`, checked on the server for every protected route. Customers can read only their own orders.
- **D-05:** there is no admin registration route. Registration ignores any client-supplied role. The separate admin login rejects non-admins.

## 8. Payments, orders and inventory

1. The client sends ingredient IDs and delivery details.
2. The server validates the selection, checks stock and calculates the total.
3. The server creates a Razorpay order and saves a local order as `pending`.
4. The client opens Razorpay Checkout with the public key ID and order ID returned by the server.
5. The client posts the payment ID and signature back.
6. The server computes HMAC-SHA256 of `order_id|payment_id` with the key secret, using the **stored** order ID, and compares in constant time.
7. The server confirms with Razorpay that the payment is captured and that amount and currency match.
8. In one transaction, it moves the order from `pending` to `paid`, sets `received`, and decrements each ingredient only if stock is sufficient.

**Webhook (D-08):** covers a closed browser or lost connection. Verify `X-Razorpay-Signature` against the **raw** request body with the webhook secret. Both paths call the same idempotent service, so stock is deducted once. Local webhook testing needs a public HTTPS tunnel (tool Pending).

**Stock shortfall (D-07):** stock can run out between steps 2 and 8. Proposed handling: roll back all deductions, record the order as `paid` with `needsAttention`, leave `orderStatus` unset, tell the customer it is being reviewed, and alert the admin. The alternative is reserving stock at step 3 with an expiry, which prevents this case but adds complexity.

Transactions require a MongoDB **replica set**. MongoDB Atlas provides one; a local setup must be configured as one.

## 9. Email and scheduled jobs

- Nodemailer sends verification, reset and low-stock messages through SMTP (Q-11).
- **D-09:** every 15 minutes (configurable), the job finds ingredients with `stock < lowStockThreshold` and no `lowStockAlertedAt`, sends one summary email, then records the time. Restocking to the threshold or above clears it.
- A failed email leaves the item unmarked so the next run retries. Email failure never rolls back an order.
- The job assumes **one** server instance. Multiple instances need a lock. A host that sleeps when idle will miss runs.

## 10. Environment variables (proposed names)

No values or services have been configured. No `.env` or `.env.example` file exists yet.

| Variable (server) | Purpose | Secret |
|---|---|---|
| `NODE_ENV` | Runtime mode | No |
| `PORT` | API port | No |
| `CLIENT_URL` | Allowed origin and base for email links | No |
| `MONGODB_URI` | Database connection | Yes |
| `JWT_SECRET` | Token signing | Yes |
| `JWT_EXPIRES_IN` | Session lifetime | No |
| `RAZORPAY_KEY_ID` | Test key ID | No (public) |
| `RAZORPAY_KEY_SECRET` | Test key secret | Yes |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook verification | Yes |
| `SMTP_HOST`, `SMTP_PORT` | Mail server | No |
| `SMTP_USER`, `SMTP_PASS` | Mail credentials | Yes |
| `EMAIL_FROM` | Sender address | No |
| `ADMIN_ALERT_EMAIL` | Low-stock and attention alerts | No |
| `LOW_STOCK_CRON` | Job schedule | No |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Used only when seeding the first admin | Yes |

| Variable (client) | Purpose |
|---|---|
| `VITE_API_BASE_URL` | API base path |

Everything prefixed `VITE_` is visible in the browser. Never put a secret there.

## 11. Development and production

| Concern | Development | Production (recommended) |
|---|---|---|
| Client | Vite dev server | Static build on a CDN or static host |
| API | Local Node process | Always-on Node host |
| Database | Atlas or local replica set | Atlas with backups and restricted access |
| Payments | Razorpay Test Mode | **Test Mode only** for this project's scope |
| Email | Test SMTP inbox | Transactional email provider |
| Cookies | `Secure` off on local HTTP | `Secure` on, HTTPS only |
| Errors | Detailed server logs | Generic client messages, structured logs |

Serve client and API from the same site (for example, by proxying `/api`). Unrelated domains would require `SameSite=None` and dedicated CSRF protection, changing D-04. Live payments would need a separate security, legal and operational review.

**Development tools:** npm, Git, ESLint, Prettier, an API client, and a MongoDB GUI (optional).

## 12. Security and error handling

**Security**
- Validate every body, parameter and query with allow-lists. Reject unknown fields and MongoDB operator injection.
- Rate-limit login, registration, password reset and order creation.
- Apply `helmet`, a strict CORS allow-list and a request body size limit.
- Never log passwords, tokens, secrets or payment signatures.

**Errors**
- One central Express error handler and one response shape (proposed): `{ "error": { "code", "message", "details" } }`.
- Use accurate status codes: 400, 401, 403, 404, 409, 429, 500.
- No stack traces in production responses.
- The client shows actionable messages and handles loading, empty, offline and retry states.
- An unconfirmed payment is shown as "being confirmed", never as success or definite failure.
