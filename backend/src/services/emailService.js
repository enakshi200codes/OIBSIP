import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

export const sendVerificationEmail = async (email, token) => {
  const verificationLink =
    `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Verify your Crust & Co. account",
    html: `
      <h2>Welcome to Crust & Co.!</h2>
      <p>Please verify your email address to activate your account.</p>
      <a href="${verificationLink}">Verify my email</a>
      <p>This link will expire after a limited time.</p>
    `,
  });

  console.log(
    "Verification email preview:",
    nodemailer.getTestMessageUrl(info)
  );
};

export const sendPasswordResetEmail = async (email, token) => {
  const resetLink =
    `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Reset your Crust & Co. password",
    html: `
      <h2>Password reset request</h2>
      <p>Click below to reset your password.</p>
      <a href="${resetLink}">Reset my password</a>
      <p>If you did not request this, you can ignore this email.</p>
    `,
  });
};

// LOW STOCK ALERT
export const sendLowStockAlert = async (items) => {
  const itemRows = items.map((item) => `
    <tr>
      <td>${escapeHtml(item.name)}</td>
      <td>${escapeHtml(item.category)}</td>
      <td>${item.stock} ${escapeHtml(item.unit)}</td>
      <td>${item.lowStockThreshold} ${escapeHtml(item.unit)}</td>
    </tr>
  `).join("");

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: process.env.ADMIN_EMAIL,
    subject: "Crust & Co. — Low Stock Alert",
    html: `
      <h2>Inventory needs attention</h2>
      <p>The following ingredients have reached their low-stock threshold:</p>
      <table border="1" cellpadding="8" cellspacing="0">
        <thead>
          <tr>
            <th>Ingredient</th>
            <th>Category</th>
            <th>Current stock</th>
            <th>Threshold</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>
      <p>Please review your inventory dashboard.</p>
    `,
  });
};