const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("../src/models/User");
const authService = require("../src/services/auth.service");
const { generateRefreshToken } = require("../src/utils/token");

test("logout revokes the refresh token even when the access token is expired", async () => {
  const originalFindById = User.findById;
  const sessions = [
    { token: "other-device-token" },
    { token: generateRefreshToken({ _id: "user-logout-test" }) },
  ];
  const refreshToken = sessions[1].token;
  const user = {
    refreshTokens: sessions,
    save: async () => {},
  };
  User.findById = async (id) => {
    assert.equal(id, "user-logout-test");
    return user;
  };

  try {
    await authService.logout(undefined, refreshToken);
    assert.deepEqual(user.refreshTokens, [{ token: "other-device-token" }]);
  } finally {
    User.findById = originalFindById;
  }
});
