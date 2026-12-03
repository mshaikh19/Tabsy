const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { assertEmailConfigured } = require("../src/services/email.service");
const emailService = require("../src/services/email.service");
const User = require("../src/models/User");
const authService = require("../src/services/auth.service");

test("password reset email reports missing SMTP configuration", () => {
  const keys = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "SMTP_FROM", "SMTP_PORT"];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  keys.forEach((key) => delete process.env[key]);

  try {
    assert.throws(assertEmailConfigured, {
      code: "EMAIL_NOT_CONFIGURED",
      statusCode: 503,
    });
  } finally {
    keys.forEach((key) => {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    });
  }
});

test("forgot password emails a link with a hashed single-use token", async () => {
  const originalFindOne = User.findOne;
  const originalAssertConfigured = emailService.assertEmailConfigured;
  const originalSendEmail = emailService.sendPasswordResetEmail;
  const previousFrontendUrl = process.env.FRONTEND_URL;
  const user = { passwordReset: null, save: async () => {} };
  let delivered;

  User.findOne = async () => user;
  emailService.assertEmailConfigured = () => {};
  emailService.sendPasswordResetEmail = async (email, resetUrl) => {
    delivered = { email, resetUrl };
  };
  process.env.FRONTEND_URL = "https://tabsy.example/";

  try {
    const result = await authService.forgotPassword({ destination: "person@example.com" });
    const token = new URL(delivered.resetUrl).searchParams.get("token");

    assert.equal(delivered.email, "person@example.com");
    assert.equal(new URL(delivered.resetUrl).origin, "https://tabsy.example");
    assert.equal(new URL(delivered.resetUrl).pathname, "/set-new-password");
    assert.equal(
      user.passwordReset.token,
      crypto.createHash("sha256").update(token).digest("hex"),
    );
    assert.equal("devToken" in result, false);
  } finally {
    User.findOne = originalFindOne;
    emailService.assertEmailConfigured = originalAssertConfigured;
    emailService.sendPasswordResetEmail = originalSendEmail;
    if (previousFrontendUrl === undefined) delete process.env.FRONTEND_URL;
    else process.env.FRONTEND_URL = previousFrontendUrl;
  }
});
