import { useEffect, useMemo, useRef, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import { useNavigate } from "react-router-dom";
import { userService, friendService, contactsService } from "../../services";
import AddFriendsModal from "../../components/contacts/AddFriendsModal";
import { useAuth } from "../../context/AuthContext";
import { QRCodeSVG } from "qrcode.react";
import { avatarUrl } from "../../utils/avatar";

const METRICS = [
  { icon: "group", label: "Connected", value: "0 Peers", tint: "bg-primary-fixed text-on-primary-fixed-variant" },
  { icon: "mail", label: "Pending", value: "0 Invites", tint: "bg-secondary-fixed text-on-secondary-fixed-variant" },
  { icon: "contacts", label: "Matched", value: "0 Contacts", tint: "bg-surface-container-high text-on-surface-variant" },
  { icon: "bolt", label: "Velocity", value: "0%", tint: "bg-primary-fixed text-on-primary-fixed-variant", accent: true },
];


export default function AddFriend() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const PASS_LINK = `https://tabsy-coral.vercel.app/u/${user?.handle || user?.name?.toLowerCase().replace(/\s+/g, "") || "user"}`;
  const [liveResults, setLiveResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [liveError, setLiveError] = useState(null);
  const [sending, setSending] = useState({});

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [requested, setRequested] = useState({});
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const copyTimer = useRef(null);

  const [affinity, setAffinity] = useState([]);
  const [affinityLoading, setAffinityLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    const loadAffinity = async () => {
      if (!user) return;
      setAffinityLoading(true);
      try {
        const aff = await friendService.affinity();
        if (mounted) setAffinity(aff || []);
      } catch {
        if (mounted) setAffinity([]);
      } finally {
        if (mounted) setAffinityLoading(false);
      }
    };
    loadAffinity();
    return () => {
      mounted = false;
    };
  }, [user]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setLiveResults([]);
      return;
    }
    const t = setTimeout(async () => {
      setSearching(true);
      setLiveError(null);
      try {
        const users = await userService.search(q);
        setLiveResults(users || []);
      } catch (err) {
        setLiveError(err?.response?.data?.message || "Search failed");
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  function showToast(message, icon = "check_circle") {
    setToast({ message, icon });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return liveResults.filter((r) => {
      if (filter === "handles" && !r.handle) return false;
      if (filter === "mutuals" && !r.handle) return false;
      if (!q) return true;
      return `${r.name} ${r.handle || ""} ${r.email || ""}`.toLowerCase().includes(q);
    });
  }, [query, filter, liveResults]);

  async function requestResult(user) {
    if (requested[user.id] || sending[user.id]) return;
    setSending((p) => ({ ...p, [user.id]: true }));
    try {
      await friendService.send({ recipientId: user.id });
      setRequested((p) => ({ ...p, [user.id]: true }));
      showToast(`Friend request sent · ${user.name}`, "person_add");
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to send request", "error");
    } finally {
      setSending((p) => ({ ...p, [user.id]: false }));
    }
  }

  function copyPass() {
    if (navigator.clipboard) navigator.clipboard.writeText(`https://${PASS_LINK}`).catch(() => {});
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2000);
    showToast("Pass link copied to clipboard", "content_copy");
  }

  function getInitials(name) {
    return (name || "?")
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  function getAvatarClass(name) {
    const colors = [
      "bg-primary-fixed text-on-primary-fixed",
      "bg-secondary-fixed text-on-secondary-fixed",
      "bg-tertiary-fixed text-on-tertiary-fixed",
      "bg-surface-dim text-on-surface",
    ];
    let hash = 0;
    for (let i = 0; i < (name?.length || 0); i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  }

  function getUserTag(user) {
    if (user.handle) return { label: "Handle", cls: "bg-secondary-fixed text-on-secondary-fixed-variant" };
    return { label: "User", cls: "bg-surface-container-high text-on-surface-variant" };
  }

  function getSubText(user) {
    if (user.handle) return `Found via @${user.handle}`;
    if (user.email) return `Found via ${user.email}`;
    return "User found";
  }

  const handleFriendsAdded = (count) => {
    showToast(`${count} friend${count !== 1 ? "s" : ""} added successfully`, "check_circle");
    setModalOpen(false);
  };

  return (
    <AppLayout>
      <div className="bg-[#f7f6fd] font-body-md text-body-md text-on-surface antialiased">
        <main className="w-full min-h-screen pb-12">
          <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-6">
            {/* Header */}
            <div className="bg-surface-container-lowest p-5 sm:p-6 rounded-3xl shadow-sm relative">
              <div className="flex items-center flex-wrap gap-2 text-on-surface-variant font-label-caps text-[11px] uppercase tracking-wider">
                <button
                  type="button"
                  className="hover:text-primary transition-colors cursor-pointer inline-flex items-center gap-1 text-on-surface-variant"
                  onClick={() => navigate("/")}
                >
                  <span className="material-symbols-outlined text-[14px]">home</span> Home
                </button>
                <span className="text-outline-variant">/</span>
                <button
                  type="button"
                  className="hover:text-primary transition-colors cursor-pointer text-on-surface-variant"
                  onClick={() => navigate("/friends")}
                >
                  Friends Management
                </button>
                <span className="text-outline-variant">/</span>
                <span className="font-bold text-on-surface">Add & Connect Peers</span>
              </div>

              <div className="mt-3 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="flex flex-col gap-1 max-w-2xl">
                  <div className="flex items-center flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container text-primary font-label-caps text-[11px] uppercase tracking-wider font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse" />
                      Instant Bilateral Netting v2.4
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container-low text-secondary font-label-caps text-[11px] uppercase">
                      <span className="material-symbols-outlined text-[12px]">verified</span> Zero-Fee Clearing
                    </span>
                  </div>
                  <h1 className="font-headline-lg text-2xl lg:text-3xl text-on-surface tracking-tight">Add & Discover Friends</h1>
                  <p className="text-sm text-outline">
                    Discover peers by handle, email, contact sync, or share your personalized Tabsy Pass to instantly start splitting bills without awkward reminders.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 w-full lg:w-[26rem] lg:shrink-0">
                  {METRICS.map((m) => (
                    <div key={m.label} className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl border shadow-sm ${m.accent ? "bg-primary-fixed/30 border-primary-container/20" : "bg-surface-container-lowest border-surface-container"}`}>
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${m.tint}`}>
                        <span className="material-symbols-outlined text-[19px]">{m.icon}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-label-caps text-[10px] uppercase tracking-wider leading-tight text-outline">{m.label}</p>
                        <p className={`font-numeric-balance-md text-[15px] font-bold leading-tight whitespace-nowrap ${m.accent ? "text-primary" : "text-on-surface"}`}>{m.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Split rail */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                {/* Search omnibox */}
                <section className="bg-surface-container-lowest rounded-3xl p-4 sm:p-5 shadow-sm">
                  <div className="flex flex-col sm:flex-row items-stretch gap-3 mb-4">
                    <div className="relative flex-1 min-w-0">
                      <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none">search</span>
                      <input
                        className="w-full h-[48px] pl-10 pr-10 py-2.5 bg-surface-container-low text-on-surface rounded-xl font-body-md text-body-md border border-transparent focus:border-outline-variant focus:bg-surface-container-lowest focus:outline-none transition-all"
                        placeholder="Search by @handle, legal name, email, or phone..."
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                      {query && (
                        <button aria-label="Clear search" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface flex items-center justify-center" type="button" onClick={() => setQuery("")}>
                          <span className="material-symbols-outlined text-[16px]">cancel</span>
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl shrink-0 h-[48px]">
                      {[
                        { id: "all", label: "All Matches" },
                        { id: "handles", label: "Handles" },
                        { id: "mutuals", label: "Mutuals" },
                      ].map((f) => (
                        <button
                          key={f.id}
                          className={`px-3 py-1.5 rounded-lg text-[12px] transition-colors h-full flex items-center ${filter === f.id ? "bg-surface-container-lowest text-on-surface font-semibold shadow-sm" : "text-outline hover:text-on-surface font-medium"}`}
                          type="button"
                          onClick={() => setFilter(f.id)}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between px-1 mb-2">
                    <span className="font-label-caps text-[11px] uppercase tracking-wider text-outline">Search Results ({filtered.length} matches)</span>
                    <span className="font-label-caps text-[11px] text-primary font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-container" /> Live Directory Linked
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {searching && <p className="text-sm text-outline">Searching…</p>}
                    {liveError && <p className="text-sm text-tertiary">{liveError}</p>}
                    {!query.trim() && (
                      <div className="flex items-center justify-center gap-2 py-8 text-outline text-sm">
                        <span className="material-symbols-outlined text-[32px] text-outline-variant">search</span>
                        <span>Start typing a name, @handle, email, or phone number to find friends</span>
                      </div>
                    )}
                    {query.trim().length > 0 && query.trim().length < 2 && !searching && (
                      <div className="text-center py-8 text-outline text-sm">
                        Keep typing to search… (minimum 2 characters)
                      </div>
                    )}
                    {filtered.length === 0 && query.trim().length >= 2 && !searching && !liveError && (
                      <div className="text-center py-8 text-outline text-sm">
                        No users found matching "{query}". Try a different search term.
                      </div>
                    )}
                    {filtered.map((user) => {
                      const done = !!requested[user.id];
                      const initials = getInitials(user.name);
                      const avatarCls = getAvatarClass(user.name);
                      const tag = getUserTag(user);
                      const subText = getSubText(user);
                      return (
                        <div key={user.id} className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-surface-container-low/70 hover:bg-surface-container-low transition-all">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative shrink-0">
                              <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shadow-sm ${avatarCls}`}>{initials}</div>
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-title-md text-title-md font-bold text-on-surface truncate">{user.name}</p>
                                <span className="font-body-sm text-body-sm text-outline truncate">{user.handle ? `@${user.handle}` : user.email ? `@${user.email.split("@")[0]}` : ""}</span>
                                <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${tag.cls}`}>
                                  {tag.label}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 font-body-sm text-body-sm text-outline mt-0.5 flex-wrap">
                                <span className="flex items-center gap-0.5 min-w-0">
                                  <span className="material-symbols-outlined text-[14px] text-primary">search</span>
                                  <span className="truncate">{subText}</span>
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="shrink-0 pl-1">
                            <button
                              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-body-sm text-[13px] font-semibold transition-all shadow-sm ${
                                done
                                  ? "bg-surface-container-highest text-on-surface-variant"
                                  : "bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary"
                              }`}
                              type="button"
                              onClick={() => requestResult(user)}
                              disabled={done || !!sending[user.id]}
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                {done ? "check" : sending[user.id] ? "hourglass_empty" : "person_add"}
                              </span>
                              <span>{done ? "Requested" : sending[user.id] ? "Sending…" : "Add Friend"}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Import Contacts Button */}
                <section className="bg-surface-container-lowest rounded-3xl p-4 sm:p-5 shadow-sm">
                  <button
                    className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-primary-fixed/20 border border-primary-container/30 hover:bg-primary-fixed/30 transition-all"
                    onClick={() => setModalOpen(true)}
                  >
                    <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary-container flex items-center justify-center text-on-primary-container shrink-0">
                      <span className="material-symbols-outlined text-[28px] leading-none">person_add</span>
                    </div>
                    <div className="text-left">
                      <p className="font-title-md text-title-md font-bold text-on-surface">Import Contacts & Invite Friends</p>
                      <p className="text-sm text-outline mt-0.5">Sync from Google, phone, CSV, or add manually</p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[24px] text-primary">arrow_forward</span>
                  </button>
                </section>

                {/* People you may know */}
                <section className="bg-surface-container-lowest rounded-3xl p-4 sm:p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="font-label-caps text-[11px] text-outline uppercase tracking-wider">Algorithmic Affinity</span>
                      <h3 className="font-title-md text-title-md font-bold text-on-surface">People You May Know</h3>
                    </div>
                    <span className={`font-label-caps text-[11px] text-secondary font-bold`}>
                      {affinity.length} suggestions
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {affinityLoading ? (
                      <div className="h-10 rounded-xl bg-surface-container-low animate-pulse" />
                    ) : affinity.length === 0 ? (
                      <div className="flex items-center justify-center gap-2 py-8 text-outline text-sm">
                        <span className="material-symbols-outlined text-[24px] text-outline-variant shrink-0">person_off</span>
                        <span>No mutual-friend suggestions yet. Connect with friends to unlock algorithmic affinity.</span>
                      </div>
                    ) : (
                      affinity.map((item) => {
                        const f = item.friend;
                        const done = !!requested[f.id];
                        const initials = getInitials(f.name);
                        const avatarCls = getAvatarClass(f.name);
                        return (
                          <div key={f.id} className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-surface-container-low/50 hover:bg-surface-container-low transition-colors">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0 ${avatarCls}`}>{initials}</div>
                              <div className="min-w-0">
                                <p className="font-body-md text-body-md font-bold text-on-surface truncate">{f.name}</p>
                                <p className="font-body-sm text-body-sm text-outline truncate">
                                  {item.mutuals} mutual{item.mutuals !== 1 ? "s" : ""} · {f.handle ? `@${f.handle}` : f.email ? f.email.split("@")[0] : "Tabsy user"}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${item.mutuals >= 4 ? "bg-pastel-buttercup text-pastel-amber-deep" : "bg-surface-container-highest text-on-surface-variant"}`}>
                                {item.mutuals} Mutuals
                              </span>
                              <button
                                className={`px-3 py-1.5 rounded-lg font-body-sm text-[13px] font-bold transition-all shadow-sm shrink-0 ${done ? "bg-surface-container-highest text-on-surface-variant" : "bg-surface-container-lowest text-primary hover:bg-primary-container hover:text-on-primary-container"}`}
                                type="button"
                                onClick={() => requestResult(f)}
                                disabled={done || !!sending[f.id]}
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  {done ? "check" : sending[f.id] ? "hourglass_empty" : "person_add"}
                                </span>
                                <span>{done ? "Requested" : sending[f.id] ? "Sending…" : "Connect"}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>

                {/* Trust seal */}
                <div className="p-3.5 rounded-2xl bg-primary-fixed/20 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px]">verified_user</span>
                  </span>
                  <div>
                    <p className="font-body-sm text-body-sm font-bold text-on-surface">Zero-Awkwardness Guarantee</p>
                    <p className="font-body-sm text-body-sm text-outline">Friends don't need a Tabsy account to view or pay their initial shared tab.</p>
                  </div>
                </div>
              </div>

              {/* RIGHT */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                {/* Tabsy Pass studio */}
                <section className="bg-surface-container-lowest rounded-3xl p-4 sm:p-5 shadow-md relative overflow-hidden">
                  <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full bg-secondary-fixed/50 blur-xl pointer-events-none" />
                  <div className="flex items-center justify-between mb-4 relative">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center">
                        <span className="material-symbols-outlined text-[16px]">qr_code_2</span>
                      </span>
                      <div>
                        <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface leading-tight">My Tabsy Pass</h3>
                        <p className="font-body-sm text-body-sm text-outline">Permanent Peer Ingress Card</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed/40 text-on-primary-fixed-variant font-label-caps text-[11px] font-bold">LIVE</span>
                  </div>

                  <div className="w-full bg-gradient-to-br from-surface-container-low via-surface-container-lowest to-surface-container rounded-2xl p-5 shadow-sm relative">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shadow-sm overflow-hidden shrink-0"
                        >
                          {user?.avatarUrl ? (
                            <img
                              src={user.avatarUrl}
                              alt={`${user?.name || "You"} avatar`}
                              className="w-full h-full object-cover"
                            />
                          ) : user?.avatarEmoji ? (
                            <span className="font-bold text-sm text-lg">{user.avatarEmoji}</span>
                          ) : (
                            <img
                              src={avatarUrl(user?.email || user?.name || "tabsy")}
                              alt={`${user?.name || "You"} avatar`}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="font-title-md text-title-md font-bold text-on-surface">{user?.name || "You"}</p>
                            <span className="material-symbols-outlined text-primary text-[18px]">verified</span>
                          </div>
                          <p className="font-body-sm text-body-sm text-outline">{PASS_LINK}</p>
                        </div>
                      </div>
                      <span className="px-2 py-1 rounded-lg bg-surface-container-lowest text-primary font-bold text-[11px] shadow-sm">Zero Fees</span>
                    </div>

                    <div className="bg-surface-container-lowest rounded-3xl p-5 flex flex-col items-center justify-center shadow-sm border border-surface-container relative overflow-hidden">
                      <div className="relative z-10 w-48 h-48 rounded-2xl overflow-hidden bg-white border border-surface-container shadow-sm p-1 flex items-center justify-center transition-all duration-300 hover:shadow-md">
                        <QRCodeSVG value={`https://${PASS_LINK}`} size={150} level="H" includeMargin />
                      </div>
                      <p className="font-body-sm text-body-sm text-outline mt-3 font-medium">Scan with camera to open live split card</p>
                    </div>

                    <div className="mt-4 flex items-center justify-between bg-surface-container-lowest p-2 rounded-xl shadow-sm">
                      <div className="flex items-center gap-2 pl-2 min-w-0">
                        <span className="material-symbols-outlined text-outline text-[16px]">link</span>
                        <span className="font-numeric-balance-md text-[13px] text-on-surface font-semibold truncate">{PASS_LINK}</span>
                      </div>
                      <button className={`px-3 py-1.5 rounded-lg font-body-sm text-[13px] font-bold transition-all flex items-center gap-1 shrink-0 ${copied ? "bg-primary-fixed text-on-primary-fixed-variant" : "bg-surface-container-low text-primary hover:bg-surface-container"}`} type="button" onClick={copyPass}>
                        <span className="material-symbols-outlined text-[14px]">{copied ? "check" : "content_copy"}</span>
                        <span>{copied ? "Copied!" : "Copy"}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <button className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-[13px] font-semibold hover:bg-surface-container transition-all" type="button" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Join me on Tabsy: https://${PASS_LINK}`)}`, "_blank")}>
                      <span className="material-symbols-outlined text-[18px] text-primary">chat</span>
                      <span>WhatsApp Share</span>
                    </button>
                    <button className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-[13px] font-semibold hover:bg-surface-container transition-all" type="button" onClick={() => {
                      const svg = document.querySelector('svg');
                      if (!svg) return;
                      const clone = svg.cloneNode(true);
                      clone.setAttribute('width', '512');
                      clone.setAttribute('height', '512');
                      const svgData = new XMLSerializer().serializeToString(clone);
                      const img = new Image();
                      img.onload = () => {
                        const canvas = document.createElement('canvas');
                        canvas.width = 512;
                        canvas.height = 512;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, 512, 512);
                        const url = canvas.toDataURL('image/png');
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'tabsy-pass.png';
                        a.click();
                        URL.revokeObjectURL(url);
                      };
                      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
                    }}>
                      <span className="material-symbols-outlined text-[18px] text-secondary">wallet</span>
                      <span>Save Pass</span>
                    </button>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </main>

        {toast && (
          <div className="fixed bottom-6 right-6 z-50">
            <div className="flex items-center gap-3 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl max-w-[90vw]">
              <span className="material-symbols-outlined text-primary-fixed text-[20px] shrink-0">{toast.icon}</span>
              <span className="font-medium text-[13px]">{toast.message}</span>
            </div>
          </div>
        )}
      </div>

      <AddFriendsModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onFriendsAdded={handleFriendsAdded}
      />
    </AppLayout>
  );
}