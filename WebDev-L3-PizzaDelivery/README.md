# Crust & Co. 🍕

**An artisan pizza ordering and inventory management platform.**

Crust & Co. is a full-stack pizza ordering application where customers can explore pizzas, create custom combinations, manage their carts, and place orders. Administrators can manage inventory, monitor stock levels, and oversee order fulfilment.

Built with a **Modern Italian Editorial** visual identity, the application combines a customer-facing ordering experience with an administrative management dashboard.

## ✨ Features

### Customer experience
- User registration and login.
- Email verification and password reset flows.
- Browse the pizza menu.
- Custom Pizza Builder with selectable bases, sauces, cheese, and vegetables.
- Dynamic pizza pricing and ingredient summaries.
- Shopping cart with persistent cart data.
- Checkout with Cash on Delivery and simulated Razorpay payment.
- Order history and order status tracking.
- Eligible order cancellation.

### Admin dashboard
- Separate administrator login.
- Dashboard statistics.
- Order management and status updates.
- Inventory management for pizza ingredients.
- Create and edit inventory items.
- Manual stock updates.
- Low-stock alerts.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| Email | Nodemailer, Ethereal Email for testing |
| Payments | Razorpay-style demo payment simulation |
| Development | Git, npm |

## 🎨 Design Direction

**Modern Italian Editorial**

The visual identity uses a warm, minimal palette and editorial typography.

- Warm Ivory — `#F4EBDD`
- Espresso — `#292722`
- Burgundy — `#6E252B`
- Fraunces and Inter typography.

The interface also includes custom branding, animated loading and intro screens, and a custom cursor.

## 🏗️ Project Structure

```text
WebDev-L3-PizzaDelivery/
├── agents/
│   └── RULES.md
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── jobs/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   └── package.json
├── docs/
│   ├── CURRENT_STATE.md
│   ├── DESIGN_TOKENS.md
│   ├── HANDOFF.md
│   └── TECH_STACK.md
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   └── package.json
├── README.md
└── .gitignore
```

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- MongoDB database
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/enakshi200codes/OIBSIP.git
cd OIBSIP/WebDev-L3-PizzaDelivery
```

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

Configure the environment variables using the backend and frontend configuration requirements before starting the application.

### Running the application

Start the backend and frontend in separate terminals using their respective development scripts.

Refer to each folder's `package.json` for the available commands.

## 💳 Payment and Email Testing

**Payment:** The current payment flow uses a simulated Razorpay-style integration for demonstration. It supports success and failure scenarios, but does not process real payments or charge actual money.

**Email:** Ethereal Email is used for development and testing. Verification and password-reset emails can be previewed through Ethereal rather than delivered to a regular inbox.

## 🔐 Security Considerations

The application includes authentication, protected routes, password hashing, and HTTP-only authentication cookies.

Payment processing is simulated. A production payment gateway integration, live email delivery, and production deployment configuration would require additional setup.

Never commit environment files, API keys, database credentials, or other secrets.

## 🧪 Testing

The following application flows have been manually tested:

- Registration, email verification, login, and password reset.
- Session persistence and protected routes.
- Menu browsing and cart operations.
- Custom pizza creation.
- Cash on Delivery checkout.
- Simulated payment success and failure.
- Customer order history and cancellation.
- Admin authentication and order management.
- Inventory updates and low-stock alerts.
- Responsive layouts and production frontend build.

## 📸 Screenshots

Screenshots of the application will be added here.

## 📚 Documentation

Additional project documentation:

- [Current State](docs/CURRENT_STATE.md)
- [Handoff Notes](docs/HANDOFF.md)
- [Design Tokens](docs/DESIGN_TOKENS.md)
- [Technology Stack](docs/TECH_STACK.md)
- [Development Rules](agents/RULES.md)

## 🔮 Future Improvements

- Real payment gateway integration.
- Production email delivery.
- Deployment and hosting.
- Live order updates.
- Coupons and promotional offers.
- Saved custom pizza combinations.
- Sales analytics and reporting.

## 📄 License

No license has been selected yet.
