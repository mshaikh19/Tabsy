import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";

const LANGUAGES = [
  { code: "en", name: "English", region: "United States" },
  { code: "hi", name: "हिन्दी", region: "India" },
  { code: "en-IN", name: "English", region: "India" },
  { code: "en-GB", name: "English", region: "United Kingdom" },
];

export default function LanguageSettings() {
  const [language, setLanguage] = useState("en");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setLanguage(localStorage.getItem("tabsy_language") || "en");
  }, []);

  const save = () => {
    localStorage.setItem("tabsy_language", language);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <AppLayout>
      <main className="min-h-screen bg-[#FAF8F5] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-5 flex items-center gap-2 text-xs text-on-surface-variant">
            <Link to="/account-settings" className="hover:text-primary">Account Settings</Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-semibold text-on-surface">Language</span>
          </nav>

          <div className="mb-5">
            <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary-fixed bg-primary-fixed/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-on-primary-fixed-variant">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Display Studio
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl">Language Settings</h1>
            <p className="mt-1 text-sm text-on-surface-variant">Choose the preferred language label for this device.</p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <aside className="lg:col-span-4">
              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-fixed text-primary">
                  <span className="material-symbols-outlined text-[24px]">language</span>
                </div>
                <h2 className="mt-4 text-sm font-bold text-on-surface">Device language</h2>
                <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                  This preference is stored locally for now. Full translation coverage can be added as the application grows.
                </p>
              </div>
            </aside>

            <section className="lg:col-span-8">
              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-on-surface">Preferred language</h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {LANGUAGES.map((item) => (
                    <button
                      key={`${item.code}-${item.region}`}
                      type="button"
                      onClick={() => setLanguage(item.code)}
                      className={`flex items-center justify-between rounded-2xl border p-4 text-left ${
                        language === item.code
                          ? "border-primary bg-primary-fixed/30"
                          : "border-surface-container bg-surface-container-low"
                      }`}
                    >
                      <div>
                        <h3 className="text-sm font-bold text-on-surface">{item.name}</h3>
                        <p className="mt-0.5 text-xs text-on-surface-variant">{item.region}</p>
                      </div>
                      {language === item.code && (
                        <span className="material-symbols-outlined text-[18px] text-primary">check_circle</span>
                      )}
                    </button>
                  ))}
                </div>
                <div className="mt-6 flex justify-end border-t border-surface-container pt-5">
                  <button
                    type="button"
                    onClick={save}
                    className={`inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-bold shadow-sm ${saved ? "bg-primary-container text-on-primary-container" : "bg-primary text-on-primary"}`}
                  >
                    <span className="material-symbols-outlined text-[18px]">{saved ? "check_circle" : "save"}</span>
                    {saved ? "Saved" : "Save language"}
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
