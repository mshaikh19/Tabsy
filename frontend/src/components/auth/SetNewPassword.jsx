import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { authService } from "../../services/auth.service";

export default function SetNewPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("This reset link is invalid or incomplete. Request a new one.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await authService.resetPassword(token, newPassword);
      setSuccess(true);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.error?.message ||
          requestError?.response?.data?.message ||
          "We could not reset your password. Request a new link and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 py-10 text-[#131b2e]">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <Link to="/login" className="mb-8 inline-flex items-center gap-2 font-bold">
          <img src="/assets/logo.svg" alt="" className="h-9 w-9 rounded-xl" />
          <span>Tabsy</span>
        </Link>

        {success ? (
          <div role="status">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <span className="material-symbols-outlined">verified</span>
            </div>
            <h1 className="text-2xl font-extrabold">Password updated</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Your password was changed. Sign in with your new password to continue.
            </p>
            <Link
              to="/login"
              className="mt-7 inline-flex h-11 w-full items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-bold text-white hover:bg-slate-800"
            >
              Return to sign in
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-emerald-800">
              Account recovery
            </p>
            <h1 className="text-2xl font-extrabold">Choose a new password</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Use at least 8 characters. This reset link is valid for 30 minutes.
            </p>

            {error && (
              <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form className="mt-6 space-y-4" onSubmit={submit}>
              <div>
                <label htmlFor="new-password" className="mb-1.5 block text-sm font-semibold">
                  New password
                </label>
                <input
                  autoComplete="new-password"
                  className="h-12 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                  id="new-password"
                  minLength={8}
                  onChange={(event) => setNewPassword(event.target.value)}
                  required
                  type="password"
                  value={newPassword}
                />
              </div>
              <div>
                <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-semibold">
                  Confirm new password
                </label>
                <input
                  autoComplete="new-password"
                  className="h-12 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                  id="confirm-password"
                  minLength={8}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  type="password"
                  value={confirmPassword}
                />
              </div>
              <button
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={submitting || !token}
                type="submit"
              >
                {submitting ? "Updating password..." : "Update password"}
              </button>
            </form>

            {!token && (
              <p className="mt-4 text-center text-sm text-slate-600">
                <Link to="/forgot-password" className="font-semibold text-emerald-800 hover:underline">
                  Request a new reset link
                </Link>
              </p>
            )}
          </>
        )}
      </section>
    </main>
  );
}
