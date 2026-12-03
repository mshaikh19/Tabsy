import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../services/auth.service";

import SettingsSidebar from "./SettingsSidebar";
import AdminLayout from "../../admin/AdminLayout";
import ProfileEditor from "./ProfileEditor";
import Settings from "../../admin/pages/Settings";

export default function AccountSettings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "admin";
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [view, setView] = useState("account");

  const resendVerification = async () => {
    setBusy("verify");
    setError("");
    setMessage("");
    try {
      await authService.resendVerification();
      setMessage("Verification email sent.");
    } catch (err) {
      setError(err?.response?.data?.message || "Could not resend verification.");
    } finally {
      setBusy("");
    }
  };

  const sendPasswordReset = async () => {
    setBusy("password");
    setError("");
    setMessage("");
    try {
      await authService.forgotPassword(user?.email);
      navigate("/forgot-password");
    } catch (err) {
      setError(err?.response?.data?.message || "Could not start password recovery.");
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

  const content = (
      <main className="min-h-screen bg-[#FAF8F5] py-6 pl-2 pr-4 sm:pl-3 sm:pr-6 lg:pl-4 lg:pr-8">
        <div className="max-w-6xl">
          <nav className="mb-5 flex items-center gap-2 text-xs text-on-surface-variant">
            <Link to={isAdmin ? "/admin" : "/dashboard"} className="hover:text-primary">Dashboard</Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-semibold text-on-surface">{isAdmin ? "Admin Console" : "Account Settings"}</span>
          </nav>

          <div className="mb-5">
            <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary-fixed bg-primary-fixed/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-on-primary-fixed-variant">
              <span className="h-2 w-2 rounded-full bg-primary" />
              {isAdmin ? "Admin Studio" : "Account Studio"}
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl">{isAdmin ? "Admin Settings" : "Account Settings"}</h1>
            <p className="mt-1 text-sm text-on-surface-variant">{isAdmin ? "Manage admin access, security and platform settings." : "Manage login, verification and account security."}</p>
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
            <aside className="lg:col-span-4 lg:sticky lg:top-6 lg:self-start">
              <SettingsSidebar
                user={user}
                isAdmin={isAdmin}
                onEditProfile={isAdmin ? () => setView(view === "profile" ? "account" : "profile") : undefined}
                onSystemSettings={isAdmin ? () => setView(view === "system" ? "account" : "system") : undefined}
              />
            </aside>

            <section className="space-y-5 lg:col-span-8">
              {isAdmin && view === "profile" ? (
                <ProfileEditor onDone={() => setView("account")} />
              ) : isAdmin && view === "system" ? (
                <Settings embedded />
              ) : (
                <>
              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-on-surface">Login and verification</h2>
                    <p className="mt-1 text-xs text-on-surface-variant">{isAdmin ? "Protect admin access to the Tabsy console." : "Protect access to your shared tabs and ledger."}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${user?.emailVerified ? "bg-matcha-100 text-matcha-800" : "bg-buttercup-100 text-buttercup-700"}`}>
                    {user?.emailVerified ? "Verified" : "Unverified"}
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex flex-col gap-3 rounded-2xl border border-surface-container bg-surface-container-low p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container-lowest text-primary">
                        <span className="material-symbols-outlined text-[20px]">lock_reset</span>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-on-surface">Password</h3>
                        <p className="mt-0.5 text-[11px] text-on-surface-variant">Start secure password recovery</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={sendPasswordReset}
                      disabled={busy !== ""}
                      className="h-9 rounded-xl border border-surface-container bg-surface-container-lowest px-4 text-xs font-bold text-on-surface disabled:opacity-60"
                    >
                      {busy === "password" ? "Starting..." : "Change password"}
                    </button>
                  </div>

                  {!user?.emailVerified && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-buttercup-200 bg-buttercup-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container-lowest text-buttercup-700">
                          <span className="material-symbols-outlined text-[20px]">mark_email_unread</span>
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-on-surface">Email verification</h3>
                          <p className="mt-0.5 text-[11px] text-on-surface-variant">Send a new verification code</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={resendVerification}
                        disabled={busy !== ""}
                        className="h-9 rounded-xl bg-primary px-4 text-xs font-bold text-on-primary disabled:opacity-60"
                      >
                        {busy === "verify" ? "Sending..." : "Resend code"}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-on-surface">Session</h2>
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-surface-container bg-surface-container-low p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-on-surface">Sign out</h3>
                    <p className="mt-0.5 text-[11px] text-on-surface-variant">End this device session</p>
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
                <h2 className="text-sm font-bold text-red-800">Danger zone</h2>
                {!deleteConfirm ? (
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-on-surface">Delete account</h3>
                      <p className="mt-0.5 text-[11px] text-on-surface-variant">Permanently remove your Tabsy account and data.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirm(true)}
                      className="h-9 rounded-xl border border-red-200 bg-white px-4 text-xs font-bold text-red-700"
                    >
                      Delete account
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl border border-red-200 bg-white p-4">
                    <p className="text-xs font-bold text-red-800">This cannot be undone.</p>
                    <p className="mt-1 text-xs text-on-surface-variant">Your account, transactions, budgets and memberships will be deleted.</p>
                    <div className="mt-3 flex justify-end gap-2">
                      <button type="button" onClick={() => setDeleteConfirm(false)} className="h-9 rounded-xl px-4 text-xs font-bold text-on-surface-variant">
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={deleteAccount}
                        disabled={busy !== ""}
                        className="h-9 rounded-xl bg-red-700 px-4 text-xs font-bold text-white disabled:opacity-60"
                      >
                        {busy === "delete" ? "Deleting..." : "Yes, delete"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
              )}
            </section>
          </div>
        </div>
      </main>
  );

  return isAdmin ? (
    <AdminLayout>{content}</AdminLayout>
  ) : (
    <AppLayout>{content}</AppLayout>
  );
}
