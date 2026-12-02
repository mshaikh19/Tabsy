import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import { useAuth } from "../../context/AuthContext";
import { setStoredUser } from "../../services/api";
import { userService } from "../../services";

const CURRENCIES = [
  { code: "INR", name: "Indian Rupee", symbol: "₹", locale: "en-IN" },
  { code: "USD", name: "US Dollar", symbol: "$", locale: "en-US" },
  { code: "EUR", name: "Euro", symbol: "€", locale: "en-IE" },
  { code: "GBP", name: "British Pound", symbol: "£", locale: "en-GB" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$", locale: "en-CA" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", locale: "ja-JP" },
];

export default function CurrencySettings() {
  const { user, setUser } = useAuth();
  const [currency, setCurrency] = useState("INR");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setCurrency(user?.currency || "INR");
  }, [user]);

  const save = async () => {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const updated = await userService.updateProfile({ currency });
      const merged = { ...user, ...updated };
      setStoredUser(merged);
      setUser(merged);
      setMessage("Default currency saved.");
    } catch (err) {
      setError(err?.response?.data?.message || "Could not save currency.");
    } finally {
      setSaving(false);
    }
  };

  const selected = CURRENCIES.find((item) => item.code === currency) || CURRENCIES[0];

  return (
    <AppLayout>
      <main className="min-h-screen bg-[#FAF8F5] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-5 flex items-center gap-2 text-xs text-on-surface-variant">
            <Link to="/account-settings" className="hover:text-primary">Account Settings</Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-semibold text-on-surface">Currency</span>
          </nav>

          <div className="mb-5">
            <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary-fixed bg-primary-fixed/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-on-primary-fixed-variant">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Currency Studio
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl">Currency Settings</h1>
            <p className="mt-1 text-sm text-on-surface-variant">Set the default currency used for new groups and balances.</p>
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
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-fixed text-xl font-extrabold text-primary">
                    {selected.symbol}
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-on-surface">{selected.code}</h2>
                    <p className="text-xs text-on-surface-variant">{selected.name}</p>
                  </div>
                </div>
                <p className="mt-5 border-t border-surface-container pt-4 text-xs leading-relaxed text-on-surface-variant">
                  Existing group currencies remain unchanged. This setting applies to new default balances and group setup.
                </p>
              </div>
            </aside>

            <section className="lg:col-span-8">
              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-on-surface">Default currency</h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {CURRENCIES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setCurrency(item.code)}
                      className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                        currency === item.code
                          ? "border-primary bg-primary-fixed/30"
                          : "border-surface-container bg-surface-container-low hover:border-primary/40"
                      }`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container-lowest text-lg font-extrabold text-primary">
                        {item.symbol}
                      </span>
                      <div>
                        <h3 className="text-xs font-bold text-on-surface">{item.name}</h3>
                        <p className="mt-0.5 text-[11px] text-on-surface-variant">{item.code}</p>
                      </div>
                      {currency === item.code && (
                        <span className="material-symbols-outlined ml-auto text-[18px] text-primary">check_circle</span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="mt-6 flex justify-end border-t border-surface-container pt-5">
                  <button
                    type="button"
                    onClick={save}
                    disabled={saving || currency === (user?.currency || "INR")}
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-on-primary shadow-sm disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[18px]">{saving ? "progress_activity" : "save"}</span>
                    {saving ? "Saving..." : "Save currency"}
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
