import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import FriendPageHeader from "../../components/friends/FriendPageHeader";
import { friendService, userService } from "../../services";
import Icon from "../../components/ui/Icon";

const formatMoney = (minorUnits, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: /^[A-Z]{3}$/.test(currency || "") ? currency : "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((Number(minorUnits) || 0) / 100);

function getInitials(name) {
  return (name || "?")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getAvatarClass(name) {
  let hash = 0;
  for (let i = 0; i < (name || "").length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const colors = [
    "bg-primary-fixed text-on-primary-fixed-variant",
    "bg-secondary-fixed text-on-secondary-fixed-variant",
    "bg-tertiary-fixed text-on-tertiary-fixed-variant",
    "bg-surface-container-high text-on-surface",
  ];
  return colors[Math.abs(hash) % colors.length];
}

const PLACEHOLDER = "—";

export default function FriendProfile() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [friend, setFriend] = useState(null);
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState([]);
  const [activity, setActivity] = useState([]);
  const [mutuals, setMutuals] = useState([]);
  const [stats, setStats] = useState(null);
  const [balance, setBalance] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  function showToast(message, icon = "check_circle") {
    setToast({ message, icon });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    friendService
      .getFriend(id)
      .then((f) => {
        if (!mounted) return;
        setFriend(f);
      })
      .catch(() => {
        if (mounted) setFriend(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    friendService
      .requests()
      .then((data) => {
        if (!mounted) return;
        const list = Array.isArray(data) ? data : data?.requests || [];
        const mutual = list
          .filter((r) => r.status === "accepted")
          .map((r) => r.friend || r)
          .slice(0, 4);
        setMutuals(mutual);
      })
      .catch(() => {
        setMutuals([]);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <AppLayout>
        <div className="bg-[#f7f6fd] font-body-md text-body-md text-on-surface antialiased min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Icon name="hourglass_empty" className="animate-pulse text-[40px] text-outline-variant" />
            <span className="text-xs text-on-surface-variant">Loading profile…</span>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!friend) {
    return (
      <AppLayout>
        <div className="bg-[#f7f6fd] font-body-md text-body-md text-on-surface antialiased min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Icon name="person_off" className="text-[40px] text-outline-variant" />
            <h3 className="font-title-md text-on-surface font-semibold">Profile not found</h3>
            <p className="text-sm text-on-surface-variant">The friend profile you requested could not be loaded.</p>
            <button type="button" className="mt-6 px-6 py-2.5 rounded-2xl bg-primary text-on-primary font-bold text-sm shadow-sm hover:bg-primary-container transition-colors" onClick={() => navigate("/friends")}>
              <Icon name="arrow_back" className="text-[18px] mr-2" /> Back to Friends
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const balancesByCurrency = Array.isArray(friend.balancesByCurrency)
    ? friend.balancesByCurrency
    : [];
  const totalSplitByCurrency = Array.isArray(friend.totalSplitByCurrency)
    ? friend.totalSplitByCurrency
    : [];
  const hasSettleRate = friend.settleRate !== null && friend.settleRate !== undefined;

  const handleOpenChat = () => showToast(`Opened chat with ${friend.name}`, "chat");
  const handleGroupInvite = () => showToast("Opened group invite", "group_add");

  return (
    <AppLayout>
      <div className="bg-[#f7f6fd] font-body-md text-body-md text-on-surface antialiased min-h-screen">
        <main className="w-full pb-12">
          <FriendPageHeader
            friendshipId={id}
            friend={friend}
            activeTab="profile"
            onMessage={handleOpenChat}
            onGroupInvite={handleGroupInvite}
          />

          {/* 2-COLUMN CONTENT */}
          <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

              {/* LEFT */}
              <div className="lg:col-span-7 flex flex-col gap-5">
                {/* About */}
                <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Icon name="info" className="text-primary text-[22px]" />
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">About {friend.name}</h3>
                  </div>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    {friend.bio || `${friend.name} is a Tabsy user you’re connected with.`}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                    <div className="bg-surface-container-low rounded-2xl p-3.5">
                      <span className="font-label-caps text-[11px] uppercase text-outline">Member Since</span>
                      <p className="font-title-md text-title-md text-on-surface font-semibold mt-0.5">{friend.memberSince || PLACEHOLDER}</p>
                    </div>
                    <div className="bg-surface-container-low rounded-2xl p-3.5">
                      <span className="font-label-caps text-[11px] uppercase text-outline">Preferred Pay</span>
                      <p className="font-title-md text-title-md text-on-surface font-semibold mt-0.5">{friend.preferredPay || PLACEHOLDER}</p>
                    </div>
                    <div className="bg-surface-container-low rounded-2xl p-3.5">
                      <span className="font-label-caps text-[11px] uppercase text-outline">Response Time</span>
                      <p className="font-title-md text-title-md text-on-surface font-semibold mt-0.5">{friend.responseTime || PLACEHOLDER}</p>
                    </div>
                    <div className="bg-surface-container-low rounded-2xl p-3.5">
                      <span className="font-label-caps text-[11px] uppercase text-outline">Languages</span>
                      <p className="font-title-md text-title-md text-on-surface font-semibold mt-0.5">{friend.languages || PLACEHOLDER}</p>
                    </div>
                  </div>
                </div>

                {/* Shared groups */}
                <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Icon name="groups" className="text-primary text-[22px]" />
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">Shared Groups</h3>
                    </div>
                    <span className="font-label-caps text-label-caps text-outline uppercase">{groups.length} Circles</span>
                  </div>
                  {groups.length === 0 ? (
                    <div className="text-center py-8 text-on-surface-variant">
                      <Icon name="group_off" className="text-[32px] text-outline-variant mb-2 block" />
                      <p className="text-sm">No shared groups yet.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      {groups.map((g) => (
                        <button key={g.id || g.name} type="button" onClick={() => showToast(`Opened ${g.name}`, "chevron_right")} className="flex items-center justify-between p-3.5 rounded-2xl bg-surface-container-low hover:bg-surface-container transition-colors gap-3 text-left w-full">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${g.iconCls || "bg-primary/10 text-primary"}`}>
                              <Icon name={g.icon || "groups"} className="text-[20px]" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-body-md text-body-md font-semibold text-on-surface truncate">{g.name}</p>
                              <p className="text-xs text-on-surface-variant truncate">{g.role || "Member"} • {g.members || PLACEHOLDER} • {g.since || PLACEHOLDER}</p>
                            </div>
                          </div>
                          <Icon name="chevron_right" className="text-outline shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent activity timeline */}
                <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Icon name="history" className="text-primary text-[22px]" />
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">Recent Activity</h3>
                    </div>
                    <Link to={`/friend-activity/${friend.id}`} className="text-xs font-semibold text-primary hover:underline">View all</Link>
                  </div>
                  {activity.length === 0 ? (
                    <div className="text-center py-8 text-on-surface-variant">
                      <Icon name="history" className="text-[32px] text-outline-variant mb-2 block" />
                      <p className="text-sm">No recent activity.</p>
                    </div>
                  ) : (
                    <div className="relative flex flex-col gap-4">
                      <div className="absolute left-[17px] top-2 bottom-2 w-0.5 bg-surface-container" />
                      {activity.map((a, i) => (
                        <div key={i} className="flex items-start gap-3 relative">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 z-10 ring-4 ring-surface-container-lowest ${a.iconCls || "bg-surface-container-low"}`}>
                            <Icon name={a.icon || "history"} className="text-[18px]" />
                          </div>
                          <div className="flex-1 min-w-0 pt-0.5">
                            <p className="font-body-md text-body-md font-semibold text-on-surface truncate">{a.title}</p>
                            <p className="text-xs text-on-surface-variant truncate">{a.sub} • {a.time}</p>
                          </div>
                          <span className={`font-numeric-balance-md text-numeric-balance-md font-bold shrink-0 whitespace-nowrap pt-0.5 ${a.amountCls || "text-outline"}`}>{a.amount || PLACEHOLDER}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT */}
              <div className="lg:col-span-5 flex flex-col gap-5">
                {/* Trust gauge */}
                <div className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <span className="font-title-md text-title-md text-on-surface">Trust &amp; Reliability</span>
                    <span className={`font-label-caps text-label-caps ${friend.trustTier && friend.trustTier !== "N/A" ? "bg-primary-fixed text-on-primary-fixed" : "bg-outline-variant text-on-surface-variant"} px-2 py-0.5 rounded-full font-bold uppercase shrink-0`}>
                      {friend.trustTier || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 my-2">
                    <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path className="text-surface-container" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3.5" />
                        <path className="text-primary stroke-current" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" strokeDasharray={`${hasSettleRate ? friend.settleRate : 0}, 100`} strokeLinecap="round" strokeWidth="3.5" />
                      </svg>
                      <span className="absolute font-headline-sm text-[15px] font-extrabold text-on-surface">{hasSettleRate ? `${friend.settleRate}%` : "N/A"}</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-body-md text-body-md font-semibold text-on-surface">{friend.trustLabel || "No settlement history"}</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{friend.disputeInfo || PLACEHOLDER}</span>
                      <span className="font-label-caps text-label-caps text-primary mt-1 uppercase font-bold">Avg settle: {friend.avgSettle || PLACEHOLDER}</span>
                    </div>
                  </div>
                </div>

                {/* Quick stats */}
                <div className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Icon name="insights" className="text-primary text-[20px]" />
                    <span className="font-title-md text-title-md text-on-surface">Quick Stats</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-surface-container-low rounded-2xl p-3.5">
                      <span className="font-label-caps text-[11px] uppercase text-outline">Tabs Settled</span>
                      <p className={`font-numeric-balance-md text-[22px] font-bold tracking-tight text-on-surface`}>{friend.tabsSettled ?? 0}</p>
                    </div>
                    <div className="bg-surface-container-low rounded-2xl p-3.5">
                      <span className="font-label-caps text-[11px] uppercase text-outline">On-Time</span>
                      <p className="font-numeric-balance-md text-[22px] font-bold tracking-tight text-primary">
                        {hasSettleRate ? `${friend.onTimePct}%` : "N/A"}
                      </p>
                    </div>
                    <div className="bg-surface-container-low rounded-2xl p-3.5">
                      <span className="font-label-caps text-[11px] uppercase text-outline">Disputes</span>
                      <p className={`font-numeric-balance-md text-[22px] font-bold tracking-tight text-on-surface`}>{friend.disputes ?? 0}</p>
                    </div>
                    <div className="bg-surface-container-low rounded-2xl p-3.5">
                      <span className="font-label-caps text-[11px] uppercase text-outline">Total Split</span>
                      <p className="font-numeric-balance-md text-[17px] leading-5 font-bold tracking-tight text-secondary break-words">
                        {totalSplitByCurrency.length
                          ? totalSplitByCurrency
                              .map(({ amount, currency }) => `${currency} ${formatMoney(amount, currency)}`)
                              .join(" · ")
                          : formatMoney(0)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Current balance */}
                <Link to={`/friend-balances/${friend.id}`} className="bg-tertiary-fixed rounded-3xl p-5 shadow-sm relative overflow-hidden block hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2 gap-2">
                    <span className="font-label-caps text-label-caps text-on-tertiary-fixed-variant uppercase tracking-wider">Current Balance</span>
                    <Icon name="open_in_new" className="text-tertiary text-[18px]" />
                  </div>
                  <div className="font-numeric-balance-lg text-numeric-balance-lg text-tertiary tracking-tight leading-none flex flex-col gap-1">
                    {balancesByCurrency.length
                      ? balancesByCurrency.map((item) => (
                          <span key={item.currency}>
                            {item.net > 0 ? "+" : item.net < 0 ? "-" : ""}
                            {formatMoney(Math.abs(item.net), item.currency)}
                            <span className="ml-1 text-xs font-semibold">{item.currency}</span>
                          </span>
                        ))
                      : formatMoney(0)}
                  </div>
                  <p className="font-body-sm text-body-sm text-on-tertiary-fixed mt-1">
                    {balancesByCurrency.length
                      ? balancesByCurrency
                          .map((item) => {
                            const note = item.net > 0
                              ? "Friend owes you"
                              : item.net < 0
                                ? "You owe friend"
                                : "All settled";
                            return `${item.currency}: ${note}`;
                          })
                          .join(" · ")
                      : "No shared balance yet"}
                  </p>
                </Link>

                {/* Mutual friends */}
                <div className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-title-md text-title-md text-on-surface">Mutual Friends</span>
                    <span className="font-label-caps text-label-caps text-outline uppercase">{mutuals.length} Shared</span>
                  </div>
                  {mutuals.length === 0 ? (
                    <div className="text-center py-6 text-on-surface-variant">
                      <Icon name="person_off" className="text-[24px] text-outline-variant mb-2 block" />
                      <p className="text-sm">No mutual friends yet.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      {mutuals.map((m) => (
                        <div key={m.id || m.name} className="p-3 rounded-2xl bg-surface-container-low flex items-center gap-2.5">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${getAvatarClass(m.name)}`}>
                            {m.avatarUrl && String(m.avatarUrl).startsWith("http") ? (
                              <img src={m.avatarUrl} alt={`${m.name} avatar`} className="w-full h-full object-cover" />
                            ) : (
                              m.avatarUrl ? <span className="font-bold text-sm">{m.avatarUrl}</span> : getInitials(m.name)
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-body-sm text-body-sm font-semibold text-on-surface truncate">{m.name}</p>
                            <p className="font-label-caps text-[10px] text-outline truncate">{m.sub || PLACEHOLDER}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>
        </main>

        {toast && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-inverse-surface text-inverse-on-surface px-5 py-3 rounded-2xl shadow-2xl">
            <Icon name={toast.icon} className="text-primary-fixed" />
            <span className="font-body-md text-body-md font-medium">{toast.message}</span>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
