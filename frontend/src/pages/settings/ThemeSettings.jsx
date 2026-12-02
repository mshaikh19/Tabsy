import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";

export default function ThemeSettings() {
  const [theme, setTheme] = useState("warm");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setTheme(localStorage.getItem("tabsy_theme") || "warm");
  }, []);

  const save = () => {
    localStorage.setItem("tabsy_theme", theme);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const themes = [
    { id: "warm", title: "Warm Pastel", sub: "Default Tabsy porcelain palette", icon: "palette", preview: "bg-[#FAF8F5] border-surface-container" },
    { id: "mint", title: "Mint Ledger", sub: "Cool mint surfaces and green accents", icon: "eco", preview: "bg-[#effaf4] border-[#b8dec9]" },
    { id: "night", title: "Night Studio", sub: "Dark sidebar preview style", icon: "dark_mode", preview: "bg-zinc-900 border-zinc-700" },
  ];

  return (
    <AppLayout>
      <main className="min-h-screen bg-[#FAF8F5] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-5 flex items-center gap-2 text-xs text-on-surface-variant">
            <Link to="/account-settings" className="hover:text-primary">Account Settings</Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-semibold text-on-surface">Theme</span>
          </nav>

          <div className="mb-5">
            <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary-fixed bg-primary-fixed/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-on-primary-fixed-variant">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Appearance Studio
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl">Theme Settings</h1>
            <p className="mt-1 text-sm text-on-surface-variant">Choose a visual direction for this device.</p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <aside className="lg:col-span-4">
              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-fixed text-primary">
                  <span className="material-symbols-outlined text-[24px]">palette</span>
                </div>
                <h2 className="mt-4 text-sm font-bold text-on-surface">Appearance preview</h2>
                <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                  Theme selection is saved on this browser. Full dark-mode styling can be applied globally in a later pass.
                </p>
              </div>
            </aside>

            <section className="lg:col-span-8">
              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-on-surface">Choose theme</h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {themes.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTheme(item.id)}
                      className={`rounded-2xl border p-3 text-left ${
                        theme === item.id ? "border-primary ring-2 ring-primary/20" : "border-surface-container"
                      }`}
                    >
                      <div className={`h-24 rounded-xl border p-2 ${item.preview}`}>
                        <div className="h-3 w-3/5 rounded-full bg-white/90 shadow-sm" />
                        <div className="mt-2 h-2 w-2/5 rounded-full bg-white/70" />
                        <div className="mt-3 grid grid-cols-2 gap-1">
                          <div className="h-8 rounded-lg bg-white/80" />
                          <div className="h-8 rounded-lg bg-white/60" />
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px] text-primary">{item.icon}</span>
                        <div>
                          <h3 className="text-xs font-bold text-on-surface">{item.title}</h3>
                          <p className="mt-0.5 text-[10px] text-on-surface-variant">{item.sub}</p>
                        </div>
                      </div>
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
                    {saved ? "Saved" : "Save theme"}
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
