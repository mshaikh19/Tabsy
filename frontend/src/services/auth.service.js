import API, { API_BASE_URL, setToken, setStoredUser, getStoredUser } from "./api";

export const authService = {
  async register(payload) {
    const { data } = await API.post("/auth/register", payload);
    const { user, accessToken } = data.data;
    setToken(accessToken);
    setStoredUser(user);
    return user;
  },

  async login(payload) {
    const { data } = await API.post("/auth/login", payload);
    const { user, accessToken } = data.data;
    setToken(accessToken);
    setStoredUser(user);
    return user;
  },

  async loginWithGoogle(credential) {
    const { data } = await API.post("/auth/google", { credential });
    const { user, accessToken } = data.data;
    setToken(accessToken);
    setStoredUser(user);
    return user;
  },

  // Restore a session from the httpOnly refresh cookie. Used on startup and
  // after the OAuth redirect, so login works even if the ?accessToken= param
  // never reaches the app (e.g. it was stripped or the page reloaded).
  async refresh() {
    const { data } = await API.post("/auth/refresh");
    const { user, accessToken } = data.data;
    setToken(accessToken);
    setStoredUser(user);
    return user;
  },

  async logout() {
    try {
      await API.post("/auth/logout");
    } finally {
      setToken(null);
      setStoredUser(null);
    }
  },

  async me() {
    const { data } = await API.get("/auth/me");
    const user = data.data.user;
    setStoredUser(user);
    return user;
  },

  async forgotPassword(destination) {
    const { data } = await API.post("/auth/forgot-password", { destination });
    return data.data;
  },

  async resetPassword(token, newPassword) {
    const { data } = await API.post("/auth/reset-password", { token, newPassword });
    return data;
  },

  async changePassword(payload) {
    const { data } = await API.post("/auth/change-password", payload);
    return data;
  },

  async verifyEmail(email, otp) {
    const { data } = await API.post("/auth/verify-email", { email, otp });
    return data.data;
  },

  async resendVerification() {
    const { data } = await API.post("/auth/resend-verification");
    return data.data;
  },

  async deleteAccount() {
    const { data } = await API.delete("/auth/me");
    return data.data;
  },

  current() {
    return getStoredUser();
  },

  getGoogleAuthUrl() {
    // Same origin the axios client talks to, so the OAuth callback always
    // returns to a backend that shares this app's JWT secret.
    return `${API_BASE_URL}/auth/google`;
  },
};