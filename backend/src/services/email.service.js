const nodemailer = require("nodemailer");
const { AppError } = require("../middleware/error.middleware");

const getSmtpConfig = () => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user;
  const port = Number(process.env.SMTP_PORT || 587);

  if (!host || !user || !pass || !from) {
    throw new AppError(
      "Password reset email is not configured. Set the SMTP environment variables on the backend.",
      503,
      "EMAIL_NOT_CONFIGURED",
    );
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new AppError("SMTP_PORT must be a valid port number.", 500, "INVALID_SMTP_CONFIG");
  }

  return {
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user, pass },
    from,
  };
};

const assertEmailConfigured = () => {
  getSmtpConfig();
};

const sendPasswordResetEmail = async (email, resetUrl) => {
  const config = getSmtpConfig();
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
  });

  await transporter.sendMail({
    from: config.from,
    to: email,
    subject: "Reset your Tabsy password",
    text: `We received a request to reset your Tabsy password. Use this link within 30 minutes:\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>We received a request to reset your Tabsy password.</p><p><a href="${resetUrl}">Reset your password</a></p><p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>`,
  });
};

module.exports = { assertEmailConfigured, sendPasswordResetEmail };
