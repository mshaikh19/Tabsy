import { createContext, useContext, useEffect, useRef, useState } from "react";
import { authService } from "../services/auth.service";
import { getStoredUser, getToken, setToken, setStoredUser } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  // Always verify once on boot: either the access token in storage or, when it
  // is missing/expired, the httpOnly refresh cookie. This is what makes the
  // Google OAuth redirect land the user in the app even if the ?accessToken=
  // query param is lost.
  const [loading, setLoading] = useState(true);
  // Tells the login page why the user was signed out (expired/invalid session).
  const [sessionNotice, setSessionNotice] = useState("");
  // Guards against React StrictMode re-running the mount effect: the OAuth
  // query param is consumed on the first run, and a second run must not reset
  // loading while the original /auth/me verification is still in flight.
  const verifyingRef = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const accessToken = params.get("accessToken");
    const fromOAuth = Boolean(accessToken);
    if (accessToken) {
      setToken(accessToken);
      params.delete("accessToken");
      const newUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}${window.location.hash}`;
      window.history.replaceState({}, "", newUrl);
    }
    // A verification from a previous effect run is still in flight — keep waiting.
    if (verifyingRef.current) return;

    const token = getToken();
    const hadSession = Boolean(token) || Boolean(getStoredUser());

    verifyingRef.current = true;

    // With an access token, verify it. Without one, fall back to the httpOnly
    // refresh cookie so a session survives the OAuth redirect even when the
    // ?accessToken= param is lost.
    const verification = token ? authService.me() : authService.refresh();

    verification
      .then((u) => setUser(u))
      .catch((err) => {
        // Only treat a real auth rejection as a dead session. A network blip or
        // a 5xx must not wipe a perfectly good token.
        const status = err?.response?.status;
        const sessionInvalid = status === 401 || status === 403 || status === 404;

        if (!sessionInvalid) {
          setUser(getStoredUser());
          return;
        }

        // The session is dead (expired access token + no usable refresh cookie,
        // revoked refresh token, deleted account, ...). Clear it so we stop
        // retrying with a token the server keeps rejecting.
        setToken(null);
        setStoredUser(null);
        setUser(null);

        const onAuthPage = /^\/(login|signup)/.test(window.location.pathname);
        if (!onAuthPage && hadSession) {
          // ProtectedRoute will send the user to /login, where this notice is shown.
          setSessionNotice(
            "Your session has expired or is no longer valid. Please log in again.",
          );
        } else if (onAuthPage && fromOAuth) {
          setSessionNotice(
            "We couldn't complete Google sign-in. Please try again or use your email and password.",
          );
        }
      })
      .finally(() => {
        verifyingRef.current = false;
        setLoading(false);
      });
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const u = await authService.login({ email, password });
      setSessionNotice("");
      setUser(u);
      return u;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const u = await authService.register({ name, email, password });
      setSessionNotice("");
      setUser(u);
      return u;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  };

  const value = { user, loading, login, register, logout, setUser, sessionNotice, setSessionNotice };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}