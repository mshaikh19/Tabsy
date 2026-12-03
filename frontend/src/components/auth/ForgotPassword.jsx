import { useState } from "react";
import { Link } from "react-router-dom";
import { authService } from "../../services/auth.service";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await authService.forgotPassword(email.trim());
      setSent(true);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.error?.message ||
          requestError?.response?.data?.message ||
          "We could not send the password reset email. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 py-10 text-[#131b2e]">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <Link to="/login" className="mb-8 inline-flex items-center gap-2 font-bold">
          <img src="/assets/logo.svg" alt="" className="h-9 w-9 rounded-xl" />
          <span>Tabsy</span>
        </Link>

        {sent ? (
          <div role="status">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <span className="material-symbols-outlined">mark_email_read</span>
            </div>
            <h1 className="text-2xl font-extrabold">Check your inbox</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              If an account exists for <strong>{email}</strong>, we sent a password
              reset link. Check your spam folder too. The link expires in 30 minutes.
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
            <h1 className="text-2xl font-extrabold">Reset your password</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Enter the email address associated with your Tabsy account. We’ll
              send you a secure link to choose a new password.
            </p>

            {error && (
              <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form className="mt-6 space-y-4" onSubmit={submit}>
              <div>
                <label htmlFor="recovery-email" className="mb-1.5 block text-sm font-semibold">
                  Email address
                </label>
                <input
                  autoComplete="email"
                  className="h-12 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                  id="recovery-email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </div>
              <button
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={busy}
                type="submit"
              >
                {busy ? "Sending reset link..." : "Send reset link"}
              </button>
            </form>

            <Link to="/login" className="mt-5 block text-center text-sm font-semibold text-emerald-800 hover:underline">
              Back to sign in
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
