import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import { useAuth } from "../../context/AuthContext";
import { setStoredUser } from "../../services/api";
import { userService } from "../../services";
import SettingsSidebar from "./SettingsSidebar";
import AdminLayout from "../../admin/AdminLayout";

const CURRENCIES = [
  { code: "INR", label: "Indian Rupee", symbol: "₹" },
  { code: "USD", label: "US Dollar", symbol: "$" },
  { code: "EUR", label: "Euro", symbol: "€" },
  { code: "GBP", label: "British Pound", symbol: "£" },
  { code: "CAD", label: "Canadian Dollar", symbol: "C$" },
  { code: "JPY", label: "Japanese Yen", symbol: "¥" },
];

const AVATARS = [
  "https://api.dicebear.com/11.x/glyphs/svg?seed=alex&backgroundColor=b6e3f4,c0aede,d1d4f9",
  "https://api.dicebear.com/11.x/glyphs/svg?seed=sunny&backgroundColor=ffd5dc,ffdfbf",
  "https://api.dicebear.com/11.x/glyphs/svg?seed=maple&backgroundColor=c0aede,d1d4f9",
  "https://api.dicebear.com/11.x/glyphs/svg?seed=mint&backgroundColor=b6e3f4,ffd5dc",
];

export default function EditProfile() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";
  const fileInputRef = useRef(null);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarImage, setAvatarImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAdmin) navigate("/account-settings", { replace: true });
  }, [isAdmin, navigate]);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setHandle(user.handle || user.email?.split("@")[0] || "");
    setCurrency(user.currency || "INR");
    setAvatarUrl(user.avatarUrl || AVATARS[0]);
  }, [user]);

  const chooseAvatar = (url) => {
    setAvatarImage("");
    setAvatarUrl(url);
  };

  const uploadAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError("Choose an image smaller than 3 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarImage(String(reader.result));
      setAvatarUrl("");
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (!name.trim()) {
      setError("Display name is required.");
      return;
    }
    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(handle.trim())) {
      setError("Handle must be 3–40 characters: letters, numbers, dots, underscores or dashes.");
      return;
    }

    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const payload = {
        name: name.trim(),
        handle: handle.trim().toLowerCase(),
        currency,
        avatarUrl: avatarImage || avatarUrl || null,
      };
      const updated = await userService.updateProfile(payload);
      const merged = { ...user, ...updated };
      setStoredUser(merged);
      setUser(merged);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not save profile changes.");
    } finally {
      setSaving(false);
    }
  };

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

  const content = (
      <main className="min-h-screen bg-[#FAF8F5] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-5 flex items-center gap-2 text-xs text-on-surface-variant">
            <Link to="/dashboard" className="hover:text-primary">Dashboard</Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-semibold text-on-surface">Edit Profile</span>
          </nav>

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary-fixed bg-primary-fixed/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-on-primary-fixed-variant">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Profile Studio
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl">Edit Profile</h1>
              <p className="mt-1 text-sm text-on-surface-variant">Manage how you appear across shared tabs and settlements.</p>
            </div>
            <Link
              to="/account-settings"
              className="hidden items-center gap-2 rounded-xl border border-surface-container bg-surface-container-lowest px-4 py-2.5 text-xs font-bold text-on-surface sm:flex"
            >
              <span className="material-symbols-outlined text-[17px]">arrow_back</span>
              Back
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <aside className="lg:col-span-4 lg:sticky lg:top-6 lg:self-start">
              <SettingsSidebar user={user} isAdmin={isAdmin} />
            </aside>

            <form onSubmit={saveProfile} className="grid grid-cols-1 gap-5 lg:col-span-8 lg:grid-cols-12">
            <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm lg:col-span-4 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-on-surface">Profile photo</h2>
                <span className="rounded-full bg-surface-container px-2 py-1 text-[10px] font-bold uppercase text-on-surface-variant">Public</span>
              </div>

              <div className="mt-5 flex flex-col items-center">
                <div className="relative h-36 w-36 overflow-hidden rounded-[2.25rem] border-4 border-surface-container-lowest bg-primary-fixed shadow-lg ring-1 ring-surface-container">
                  {avatarImage ? (
                    <img src={avatarImage} alt="Selected profile" className="h-full w-full object-cover" />
                  ) : avatarUrl ? (
                    <img src={avatarUrl} alt="Selected profile" className="h-full w-full object-contain" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-3xl font-extrabold text-primary">{initials}</div>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-surface-container bg-surface-container-low px-4 py-2 text-xs font-bold text-on-surface"
                >
                  <span className="material-symbols-outlined text-[17px]">upload</span>
                  Upload image
                </button>
              </div>

              <div className="mt-5 grid grid-cols-4 gap-2">
                {AVATARS.map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => chooseAvatar(url)}
                    className={`aspect-square overflow-hidden rounded-xl border-2 bg-primary-fixed p-1 ${avatarUrl === url ? "border-primary" : "border-transparent"}`}
                    aria-label="Choose avatar"
                  >
                    <img src={url} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm lg:col-span-8 sm:p-6">
              <h2 className="text-sm font-bold text-on-surface">Profile details</h2>

              {error && (
                <div role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Display name
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={100}
                    className="h-12 rounded-2xl border border-surface-container bg-surface-container-low px-4 text-sm font-medium normal-case tracking-normal text-on-surface outline-none focus:border-primary"
                    placeholder="Your name"
                  />
                </label>

                <label className="flex flex-col gap-2 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Tabsy handle
                  <div className="flex h-12 items-center rounded-2xl border border-surface-container bg-surface-container-low px-4 focus-within:border-primary">
                    <span className="mr-1 text-sm font-bold text-on-surface-variant">@</span>
                    <input
                      value={handle}
                      onChange={(event) => setHandle(event.target.value.replace(/\s/g, "").toLowerCase())}
                      maxLength={40}
                      className="min-w-0 flex-1 bg-transparent text-sm font-medium normal-case tracking-normal text-on-surface outline-none"
                      placeholder="handle"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-2 text-xs font-bold uppercase tracking-wider text-on-surface-variant sm:col-span-2">
                  Default currency
                  <select
                    value={currency}
                    onChange={(event) => setCurrency(event.target.value)}
                    className="h-12 rounded-2xl border border-surface-container bg-surface-container-low px-4 text-sm font-medium normal-case tracking-normal text-on-surface outline-none focus:border-primary"
                  >
                    {CURRENCIES.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.symbol} {item.code} — {item.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-surface-container pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  to="/dashboard"
                  className="inline-flex h-11 items-center justify-center rounded-xl px-4 text-xs font-bold text-on-surface-variant hover:bg-surface-container-low"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={saving}
                  className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold shadow-sm transition-all ${
                    saved ? "bg-primary-container text-on-primary-container" : "bg-primary text-on-primary hover:bg-primary-container"
                  } disabled:opacity-60`}
                >
                  <span className="material-symbols-outlined text-[18px]">{saved ? "check_circle" : saving ? "progress_activity" : "save"}</span>
                  {saved ? "Profile saved" : saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </section>
          </form>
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
