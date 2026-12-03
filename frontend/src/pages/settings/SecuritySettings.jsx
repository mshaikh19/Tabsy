import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../services/auth.service";

export default function SecuritySettings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const submitPasswordChange = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    setBusy("password");
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setShowPasswordForm(false);
      setMessage("Your password has been changed.");
    } catch (err) {
      setError(err?.response?.data?.message || "Could not change your password.");
    } finally {
      setBusy("");
    }
  };

  const resendVerification = async () => {
    setBusy("verify");
    setError("");
    setMessage("");
    try {
      await authService.resendVerification();
      setMessage("A new verification code was sent.");
    } catch (err) {
      setError(err?.response?.data?.message || "Could not resend verification.");
    } finally {
      setBusy("");
    }
  };

  const signOut = async () => {
    setBusy("logout");
    setError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Could not sign out.");
      setBusy("");
    }
  };

  const deleteAccount = async () => {
    setBusy("delete");
    setError("");
    try {
      await authService.deleteAccount();
      await logout();
      navigate("/signup", { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Could not delete account.");
      setBusy("");
    }
  };

  return (
    <AppLayout>
      <main className="min-h-screen bg-[#FAF8F5] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-5 flex items-center gap-2 text-xs text-on-surface-variant">
            <Link to="/account-settings" className="hover:text-primary">Account Settings</Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-semibold text-on-surface">Security</span>
          </nav>

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary-fixed bg-primary-fixed/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-on-primary-fixed-variant">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Security Console
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl">Security Settings</h1>
              <p className="mt-1 text-sm text-on-surface-variant">Review and protect access to your Tabsy account.</p>
            </div>
          </div>

          {message && (
            <div role="status" className="mb-4 rounded-2xl border border-matcha-200 bg-matcha-50 px-4 py-3 text-sm text-matcha-800">
              {message}
            </div>
          )}
          {error && (
            <div role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <aside className="lg:col-span-4">
              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-fixed text-primary">
                    <span className="material-symbols-outlined text-[24px]">verified_user</span>
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-on-surface">Account protection</h2>
                    <p className="text-xs text-on-surface-variant">{user?.email || ""}</p>
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-surface-container pt-4">
                  {[
                    { icon: "password", title: "Password", detail: "Recovery enabled", active: true },
                    { icon: "mark_email_read", title: "Email", detail: user?.emailVerified ? "Verified" : "Verification needed", active: Boolean(user?.emailVerified) },
                  ].map((item) => (
                    <div key={item.title} className="flex items-center gap-3 rounded-2xl bg-surface-container-low p-3">
                      <span className="material-symbols-outlined text-[18px] text-on-surface-variant">{item.icon}</span>
                      <div>
                        <p className="text-xs font-bold text-on-surface">{item.title}</p>
                        <p className={`mt-0.5 text-[11px] ${item.active ? "text-primary" : "text-buttercup-700"}`}>{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>

            <section className="space-y-5 lg:col-span-8">
              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-on-surface">Sign-in protection</h2>

                <div className="mt-5 space-y-3">
                  <div className="flex flex-col gap-3 rounded-2xl border border-surface-container bg-surface-container-low p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container-lowest text-primary">
                        <span className="material-symbols-outlined text-[20px]">lock_reset</span>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-on-surface">Change password</h3>
                        <p className="mt-0.5 text-[11px] text-on-surface-variant">Update it here or reset it by email</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPasswordForm((open) => !open);
                        setError("");
                        setMessage("");
                      }}
                      disabled={busy !== ""}
                      className="h-9 rounded-xl border border-surface-container bg-surface-container-lowest px-4 text-xs font-bold text-on-surface disabled:opacity-60"
                    >
                      {showPasswordForm ? "Cancel" : "Change password"}
                    </button>
                  </div>

                  {showPasswordForm && (
                    <form
                      onSubmit={submitPasswordChange}
                      className="grid gap-3 rounded-2xl border border-surface-container bg-surface-container-low p-4 sm:grid-cols-2"
                    >
                      <label className="text-xs font-semibold text-on-surface sm:col-span-2">
                        Current password (if already set)
                        <input
                          autoComplete="current-password"
                          type="password"
                          value={passwordForm.currentPassword}
                          onChange={(event) => setPasswordForm((form) => ({ ...form, currentPassword: event.target.value }))}
                          className="mt-1 h-10 w-full rounded-xl border border-outline-variant bg-white px-3 text-sm font-normal"
                        />
                      </label>
                      <label className="text-xs font-semibold text-on-surface">
                        New password
                        <input
                          required
                          minLength={8}
                          autoComplete="new-password"
                          type="password"
                          value={passwordForm.newPassword}
                          onChange={(event) => setPasswordForm((form) => ({ ...form, newPassword: event.target.value }))}
                          className="mt-1 h-10 w-full rounded-xl border border-outline-variant bg-white px-3 text-sm font-normal"
                        />
                      </label>
                      <label className="text-xs font-semibold text-on-surface">
                        Confirm new password
                        <input
                          required
                          minLength={8}
                          autoComplete="new-password"
                          type="password"
                          value={passwordForm.confirmPassword}
                          onChange={(event) => setPasswordForm((form) => ({ ...form, confirmPassword: event.target.value }))}
                          className="mt-1 h-10 w-full rounded-xl border border-outline-variant bg-white px-3 text-sm font-normal"
                        />
                      </label>
                      <div className="flex items-center justify-between gap-3 sm:col-span-2">
                        <p className="text-xs text-on-surface-variant">Use at least 8 characters. Leave current password blank if you sign in with Google.</p>
                        <button
                          type="submit"
                          disabled={busy !== ""}
                          className="h-9 rounded-xl bg-primary px-4 text-xs font-bold text-on-primary disabled:opacity-60"
                        >
                          {busy === "password" ? "Updating..." : "Update password"}
                        </button>
                      </div>
                    </form>
                  )}

                  <p className="px-1 text-xs text-on-surface-variant">
                    Forgot your current password?{" "}
                    <Link to="/forgot-password" className="font-semibold text-primary hover:underline">
                      Send a reset link to your email
                    </Link>
                  </p>

                  <div className="flex flex-col gap-3 rounded-2xl border border-surface-container bg-surface-container-low p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container-lowest text-secondary">
                        <span className="material-symbols-outlined text-[20px]">mark_email_unread</span>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-on-surface">Email verification</h3>
                        <p className="mt-0.5 text-[11px] text-on-surface-variant">
                          {user?.emailVerified ? "This account email is verified" : "A verification code can be resent"}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={resendVerification}
                      disabled={busy !== "" || Boolean(user?.emailVerified)}
                      className="h-9 rounded-xl bg-primary px-4 text-xs font-bold text-on-primary disabled:opacity-60"
                    >
                      {busy === "verify" ? "Sending..." : user?.emailVerified ? "Verified" : "Send code"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-on-surface">Active session</h2>
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-surface-container bg-surface-container-low p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-matcha-50 text-primary">
                      <span className="material-symbols-outlined text-[20px]">desktop_windows</span>
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-on-surface">This device</h3>
                      <p className="mt-0.5 text-[11px] text-on-surface-variant">Current authenticated session</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={signOut}
                    disabled={busy !== ""}
                    className="h-9 rounded-xl border border-surface-container bg-surface-container-lowest px-4 text-xs font-bold text-on-surface disabled:opacity-60"
                  >
                    {busy === "logout" ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-red-200 bg-red-50/40 p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-red-800">Account removal</h2>
                {!confirmDelete ? (
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-on-surface">Delete this account</h3>
                      <p className="mt-0.5 text-[11px] text-on-surface-variant">Permanently remove account data.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="h-9 rounded-xl border border-red-200 bg-white px-4 text-xs font-bold text-red-700"
                    >
                      Delete account
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl border border-red-200 bg-white p-4">
                    <p className="text-xs font-bold text-red-800">Confirm permanent deletion</p>
                    <p className="mt-1 text-xs text-on-surface-variant">This removes your profile and associated account data.</p>
                    <div className="mt-3 flex justify-end gap-2">
                      <button type="button" onClick={() => setConfirmDelete(false)} className="h-9 rounded-xl px-4 text-xs font-bold text-on-surface-variant">Cancel</button>
                      <button
                        type="button"
                        onClick={deleteAccount}
                        disabled={busy !== ""}
                        className="h-9 rounded-xl bg-red-700 px-4 text-xs font-bold text-white disabled:opacity-60"
                      >
                        {busy === "delete" ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
