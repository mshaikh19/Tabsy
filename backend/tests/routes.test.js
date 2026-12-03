const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../src/app");

test("new API route groups are mounted", async (t) => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const paths = [
    "/api/v1/admin/overview",
    "/api/v1/reports",
    "/api/v1/payment-methods",
    "/api/v1/expenses/0123456789abcdef01234567/history",
  ];

  for (const path of paths) {
    const response = await fetch(`${baseUrl}${path}`);
    assert.notEqual(response.status, 404, `${path} should be mounted`);
  }

  const passwordResponse = await fetch(`${baseUrl}/api/v1/auth/change-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ currentPassword: "old-password", newPassword: "new-password" }),
  });
  assert.equal(passwordResponse.status, 401, "password change should require authentication");
});
