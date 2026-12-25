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
│   │   ├──
