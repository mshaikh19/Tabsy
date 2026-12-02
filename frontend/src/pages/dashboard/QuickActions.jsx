import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import Icon from "../../components/ui/Icon";
import { useAuth } from "../../context/AuthContext";
import {
  activityService,
  categoryService,
  expenseService,
  friendService,
  groupService,
} from "../../services";

const GROUP_CATEGORIES = [
  { icon: "🏖️", name: "Trips & Vacation" },
  { icon: "🏠", name: "Roommates" },
  { icon: "💼", name: "Project" },
  { icon: "🎪", name: "Event" },
  { icon: "🍷", name: "Dining" },
];
const CURRENCIES = ["INR", "EUR", "GBP", "JPY", "USD"];
const PASTEL_STYLES = [
  ["bg-pastel-sky", "text-secondary"],
  ["bg-pastel-peach", "text-tertiary"],
  ["bg-pastel-buttercup", "text-on-surface"],
  ["bg-pastel-lavender", "text-secondary-container"],
  ["bg-pastel-mint", "text-primary"],
];
const DEFAULT_TAB_DRAFT = {
  name: "",
  icon: "🍋",
  category: "Trips & Vacation",
  currency: "INR",
  splitModel: "equal",
  invitees: [],
  budget: "",
};

const readActiveFlow = () => {
  try {
    return localStorage.getItem("quickActionsFlow") || "expense";
  } catch (error) {
    console.error("Could not read the saved Quick Actions tab.", error);
    return "expense";
  }
};

const readTabDraft = () => {
  try {
    const saved = localStorage.getItem("quickActionsTabDraft");
    if (!saved) return DEFAULT_TAB_DRAFT;
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object") return DEFAULT_TAB_DRAFT;
    return {
      ...DEFAULT_TAB_DRAFT,
      ...parsed,
      invitees: Array.isArray(parsed.invitees) ? parsed.invitees : [],
    };
  } catch (error) {
    console.error("Could not read the saved Quick Actions draft.", error);
    return DEFAULT_TAB_DRAFT;
  }
};
const currencySymbol = (currency = "INR") => {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value || currency;
  } catch {
    return currency;
  }
};

const getId = (value) => String(value?._id || value?.id || value || "");
const getInitials = (name = "") =>
  name.split(/\s+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "?";
const formatMoney = (amountMinor = 0, currency = "INR") => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format((Number(amountMinor) || 0) / 100);
  } catch {
    return `${currency} ${((Number(amountMinor) || 0) / 100).toFixed(2)}`;
  }
};
const formatSince = (date) => {
  const timestamp = new Date(date).getTime();
  if (!Number.isFinite(timestamp)) return "Recently";
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
};
const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

async function fetchQuickActionsData() {
  const [groups, categories, friends, activity] = await Promise.all([
    groupService.list(),
    categoryService.list(),
    friendService.list(),
    activityService.overview(),
  ]);
  const plans = await Promise.all(
    groups.map(async (group) => {
      const [transfers, settlements] = await Promise.all([
        groupService.settlementPlan(group._id),
        groupService.settlements(group._id),
      ]);
      return { groupId: group._id, transfers, settlements };
    }),
  );
  return {
    groups,
    categories,
    friends: friends.map((record) => record.friend || record),
    activityItems: activity.items || [],
    plans,
  };
}

export default function QuickActions() {
  const { user } = useAuth();
  const [activeFlow, setActiveFlow] = useState(readActiveFlow);
  const [dashboardData, setDashboardData] = useState({
    groups: [],
    categories: [],
    friends: [],
    activityItems: [],
    plans: [],
  });
  const [categorySettings, setCategorySettings] = useState({ splitRules: [] });
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [memberRecords, setMemberRecords] = useState([]);
  const [membersGroupId, setMembersGroupId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseMerchant, setExpenseMerchant] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("");
  const [expenseSplitMode, setExpenseSplitMode] = useState("equal");
  const [expenseSplitModeTouched, setExpenseSplitModeTouched] = useState(false);
  const [selectedParticipants, setSelectedParticipants] = useState([]);
  const [participantWeights, setParticipantWeights] = useState({});
  const [tabDraft, setTabDraft] = useState(readTabDraft);
  const [friendSearch, setFriendSearch] = useState("");
  const [lastCreatedInviteCode, setLastCreatedInviteCode] = useState("");
  const [tipSubtotal, setTipSubtotal] = useState("0");
  const [tipRate, setTipRate] = useState(0);
  const [tipMembers, setTipMembers] = useState(4);

  const handleFlowChange = (flow) => {
    setActiveFlow(flow);
    try {
      localStorage.setItem("quickActionsFlow", flow);
    } catch (error) {
      notify(`Could not save the selected tab: ${getErrorMessage(error)}`, true);
    }
  };

  useEffect(() => {
    let active = true;
    fetchQuickActionsData()
      .then((data) => {
        if (!active) return;
        setDashboardData(data);
        setSelectedGroupId((current) =>
          data.groups.some((group) => group._id === current)
            ? current
            : data.groups[0]?._id || "",
        );
        setExpenseCategory((current) =>
          data.categories.some((category) => category.name === current)
            ? current
            : data.categories[0]?.name || "",
        );
      })
      .catch((error) => {
        if (active) setToast({ message: getErrorMessage(error), error: true });
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedGroupId) {
      return undefined;
    }
    let active = true;
    groupService
      .members(selectedGroupId)
      .then((result) => {
        if (!active) return;
        setMemberRecords(result);
        setMembersGroupId(selectedGroupId);
        setSelectedParticipants(result.map((member) => getId(member.id || member.userId || member._id)));
        setParticipantWeights(
          Object.fromEntries(
            result.map((member) => [getId(member.id || member.userId || member._id), 1]),
          ),
        );
      })
      .catch((error) => {
        if (active) setToast({ message: getErrorMessage(error), error: true });
      });
    return () => {
      active = false;
    };
  }, [selectedGroupId]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const groups = dashboardData.groups;
  const categories = dashboardData.categories;
  const members = membersGroupId === selectedGroupId ? memberRecords : [];
  const selectedGroup = groups.find((group) => group._id === selectedGroupId);
  const currency = selectedGroup?.currency || "INR";
  useEffect(() => {
    if (!selectedGroupId) return undefined;
    let active = true;
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    categoryService
      .settings({ month, currency })
      .then((settings) => {
        if (active) setCategorySettings({ splitRules: settings.splitRules || [] });
      })
      .catch((error) => {
        if (active) setToast({ message: getErrorMessage(error), error: true });
      });
    return () => {
      active = false;
    };
  }, [selectedGroupId, currency]);
  const selectedCategoryRecord = categories.find((category) => category.name === expenseCategory);
  const categorySplitRule = categorySettings.splitRules.find(
    (rule) =>
      String(rule.categoryId?._id || rule.categoryId) === String(selectedCategoryRecord?._id),
  );
  const allowOptOut = categorySplitRule?.allowOptOut ?? true;
  const selectedPlan =
    dashboardData.plans.find((plan) => plan.groupId === selectedGroupId) || {
      transfers: [],
      settlements: [],
    };
  const currentUserId = getId(user?._id || user?.id);
  const debts = selectedPlan.transfers.filter((transfer) => getId(transfer.from) === currentUserId);
  const receivables = selectedPlan.transfers.filter((transfer) => getId(transfer.to) === currentUserId);
  const youOwe = debts.reduce((sum, transfer) => sum + transfer.amount, 0);
  const owedToYou = receivables.reduce((sum, transfer) => sum + transfer.amount, 0);
  const settlementRows = [...debts, ...receivables];
  const expenseAmountMinor = Math.round((Number(expenseAmount) || 0) * 100);
  const includedMembers = members.filter((member) =>
    !allowOptOut || selectedParticipants.includes(getId(member.id || member.userId || member._id)),
  );
  const expenseShares = useMemo(() => {
    if (!expenseAmountMinor || includedMembers.length === 0) return {};
    if (expenseSplitMode === "weighted") {
      const totalWeight = includedMembers.reduce(
        (sum, member) => sum + (Number(participantWeights[getId(member.id || member.userId || member._id)]) || 0),
        0,
      );
      if (!totalWeight) return {};
      const rawShares = includedMembers.map(
        (member) =>
          (expenseAmountMinor *
            (Number(participantWeights[getId(member.id || member.userId || member._id)]) || 0)) /
          totalWeight,
      );
      const amounts = rawShares.map(Math.floor);
      const remainders = rawShares
        .map((share, index) => ({ index, fraction: share - amounts[index] }))
        .sort((a, b) => b.fraction - a.fraction);
      for (let index = 0; index < expenseAmountMinor - amounts.reduce((sum, amount) => sum + amount, 0); index += 1) {
        amounts[remainders[index % remainders.length].index] += 1;
      }
      return Object.fromEntries(
        includedMembers.map((member, index) => [getId(member.id || member.userId || member._id), amounts[index]]),
      );
    }
    const base = Math.floor(expenseAmountMinor / includedMembers.length);
    let remainder = expenseAmountMinor - base * includedMembers.length;
    return Object.fromEntries(
      includedMembers.map((member) => {
        const id = getId(member.id || member.userId || member._id);
        const share = base + (remainder > 0 ? 1 : 0);
        remainder = Math.max(0, remainder - 1);
        return [id, share];
      }),
    );
  }, [expenseAmountMinor, expenseSplitMode, includedMembers, participantWeights]);
  const matchingFriends = useMemo(() => {
    const query = friendSearch.trim().toLowerCase();
    return dashboardData.friends
      .filter((friend) => !tabDraft.invitees.includes(getId(friend)))
      .filter((friend) => Boolean(friend.email))
      .filter((friend) =>
        !query ||
        [friend.name, friend.email, friend.handle].some((value) =>
          String(value || "").toLowerCase().includes(query),
        ),
      )
      .slice(0, 4);
  }, [dashboardData.friends, friendSearch, tabDraft.invitees]);
  const tabBudget = Number(tabDraft.budget) || 0;
  const estimatedPerMember = tabBudget / (tabDraft.invitees.length + 1);
  const tipTotal = (Number(tipSubtotal) || 0) * (1 + tipRate / 100);
  const tipShare = tipTotal / Math.max(1, tipMembers);

  const notify = (message, error = false) => setToast({ message, error });

  const refreshData = async () => {
    const data = await fetchQuickActionsData();
    setDashboardData(data);
  };

  const handleGroupSelect = (groupId) => {
    setSelectedGroupId(groupId);
    setExpenseSplitModeTouched(false);
    setExpenseSplitMode(groups.find((group) => group._id === groupId)?.splitModel === "weighted" ? "weighted" : "equal");
  };

  const handleExpenseCategorySelect = (categoryName) => {
    setExpenseCategory(categoryName);
    const category = categories.find((record) => record.name === categoryName);
    const rule = categorySettings.splitRules.find(
      (record) => String(record.categoryId?._id || record.categoryId) === String(category?._id),
    );
    if (!expenseSplitModeTouched && ["equal", "weighted"].includes(rule?.splitMode)) {
      setExpenseSplitMode(rule.splitMode);
    }
  };

  const handleExpenseSubmit = async () => {
    if (!selectedGroupId) return notify("Create a group before recording an expense.", true);
    if (!Number.isFinite(expenseAmountMinor) || expenseAmountMinor <= 0) {
      return notify("Enter an expense amount greater than zero.", true);
    }
    if (!expenseMerchant.trim()) return notify("Enter a merchant or description.", true);
    if (!expenseCategory) return notify("Create or select an expense category first.", true);
    if (!includedMembers.length) return notify("Select at least one participant.", true);
    if (expenseSplitMode === "weighted" && includedMembers.some((member) => {
      const weight = Number(participantWeights[getId(member.id || member.userId || member._id)]);
      return !Number.isFinite(weight) || weight <= 0;
    })) {
      return notify("Each participant needs a weight greater than zero.", true);
    }

    setIsSubmitting(true);
    try {
      await expenseService.create(selectedGroupId, {
        title: expenseMerchant.trim(),
        merchant: expenseMerchant.trim(),
        amount: expenseAmountMinor,
        currency,
        category: expenseCategory,
        paidBy: currentUserId,
        splitMode: expenseSplitMode,
        participants: includedMembers.map((member) => {
          const id = getId(member.id || member.userId || member._id);
          return {
            userId: id,
            ...(expenseSplitMode === "weighted"
              ? { weight: Number(participantWeights[id]) || 1 }
              : {}),
          };
        }),
      });
      setExpenseAmount("");
      setExpenseMerchant("");
      await refreshData();
      notify("Expense recorded and split with the selected group.");
    } catch (error) {
      notify(getErrorMessage(error), true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!tabDraft.name.trim()) return notify("Enter a name for the shared tab.", true);
    setIsSubmitting(true);
    try {
      const group = await groupService.create({
        name: tabDraft.name.trim(),
        icon: tabDraft.icon,
        category: tabDraft.category,
        currency: tabDraft.currency,
        splitModel: tabDraft.splitModel,
        budgetCap: tabDraft.budget === "" ? null : tabBudget,
        members: dashboardData.friends
          .filter((friend) => tabDraft.invitees.includes(getId(friend)))
          .filter((friend) => friend.email)
          .map((friend) => ({ email: friend.email })),
      });
      let draftClearWarning = "";
      try {
        localStorage.removeItem("quickActionsTabDraft");
      } catch (error) {
        console.error("The shared tab was created, but its saved draft could not be cleared.", error);
        draftClearWarning = " The saved local draft could not be cleared.";
      }
      setLastCreatedInviteCode(group.inviteCode || "");
      setTabDraft(DEFAULT_TAB_DRAFT);
      setSelectedGroupId(group._id);
      await refreshData();
      notify(`Shared tab created.${draftClearWarning}`);
    } catch (error) {
      notify(getErrorMessage(error), true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem("quickActionsTabDraft", JSON.stringify(tabDraft));
      notify("Draft saved in this browser.");
    } catch (error) {
      notify(getErrorMessage(error), true);
    }
  };

  const handleCopyInviteCode = async () => {
    if (!lastCreatedInviteCode) return notify("Create the shared tab before copying its invite code.", true);
    try {
      await navigator.clipboard.writeText(lastCreatedInviteCode);
      notify("Invite code copied.");
    } catch (error) {
      notify(`Clipboard unavailable: ${getErrorMessage(error)}`, true);
    }
  };

  const recordSettlement = async (transfer) => {
    if (!selectedGroup || !currentUserId) return;
    const pendingSettlement = matchingSettlementRequest(transfer);
    if (pendingSettlement?._id) {
      await groupService.updateSettlement(selectedGroupId, pendingSettlement._id, {
        status: "paid",
        method: "manual",
        note: "Recorded as paid from Quick Actions",
      });
      return;
    }
    await groupService.settle(selectedGroupId, {
      fromUser: getId(transfer.from),
      toUser: getId(transfer.to),
      amount: Math.round(transfer.amount),
      currency,
      method: "manual",
      note: "Recorded as paid from Quick Actions",
    });
  };

  const handleRecordSettlement = async (transfer) => {
    setIsSubmitting(true);
    try {
      await recordSettlement(transfer);
      await refreshData();
      notify("Payment recorded. The group balance has been updated.");
    } catch (error) {
      notify(getErrorMessage(error), true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestPayment = async (transfer) => {
    if (!selectedGroup) return;
    setIsSubmitting(true);
    try {
      await groupService.createSettlement(selectedGroupId, {
        fromUser: getId(transfer.from),
        toUser: getId(transfer.to),
        amount: Math.round(transfer.amount),
        currency,
        method: "manual",
        status: "requested",
        note: "Payment requested from Quick Actions",
      });
      await refreshData();
      notify("Payment request recorded.");
    } catch (error) {
      notify(getErrorMessage(error), true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecordAllDebts = async () => {
    if (!debts.length || !selectedGroup) return;
    const confirmed = window.confirm(
      "This records the listed transfers as paid in Tabsy; it does not send money. Continue only if they have already been paid.",
    );
    if (!confirmed) return;
    setIsSubmitting(true);
    try {
      const results = await Promise.allSettled(debts.map(recordSettlement));
      await refreshData();
      const failures = results.filter((result) => result.status === "rejected");
      if (failures.length) {
        notify(`${debts.length - failures.length} payment(s) recorded; ${failures.length} failed.`, true);
      } else {
        notify("All selected payments were recorded.");
      }
    } catch (error) {
      notify(getErrorMessage(error), true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateTabDraft = (key, value) =>
    setTabDraft((current) => ({ ...current, [key]: value }));

  const toggleInvitee = (friendId) =>
    setTabDraft((current) => ({
      ...current,
      invitees: current.invitees.includes(friendId)
        ? current.invitees.filter((id) => id !== friendId)
        : [...current.invitees, friendId],
    }));

  const matchingSettlementRequest = (transfer) =>
    selectedPlan.settlements.find(
      (settlement) =>
        ["requested", "pending"].includes(settlement.status) &&
        getId(settlement.fromUser) === getId(transfer.from) &&
        getId(settlement.toUser) === getId(transfer.to),
    );

  return (
    <AppLayout>
      <main className="w-full pt-4 bg-[#FAF8F5]">
        <div className="max-w-[1536px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-primary-container/20 text-on-primary-container font-label-caps text-label-caps font-bold">
                  MODULAR STUDIO
                </span>
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                  Dual Flow Fast Engine
                </span>
              </div>
              <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-surface">
                Quick Actions Studio
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Record shared expenses, request payments, and keep group balances up to date.
              </p>
            </div>
            <div className="flex items-center gap-3 bg-surface-container-low px-4 py-2 rounded-full self-start md:self-auto border border-surface-container-high/60">
              <span className="flex h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Live Hub: <strong className="text-on-surface font-semibold">{isLoading ? "Loading groups…" : `${groups.length} active groups`}</strong>
              </span>
              <span className="text-outline-variant">•</span>
              <span className="font-label-caps text-label-caps text-primary font-bold uppercase">{isLoading ? "Syncing" : "Ready"}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <section className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-surface-container-lowest p-2 rounded-2xl shadow-sm border border-surface-container flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleFlowChange("expense")}
                  className={`action-tab-btn flex-1 py-3 px-3.5 rounded-xl font-title-md text-body-md flex items-center justify-center gap-2 transition-all ${
                    activeFlow === "expense"
                      ? "font-semibold bg-pastel-mint text-on-primary-container border border-pastel-mint-border shadow-xs"
                      : "font-medium text-on-surface-variant hover:text-on-surface hover:bg-pastel-sky/60"
                  }`}
                >
                  <span className="w-6 h-6 rounded-lg bg-primary-container flex items-center justify-center text-on-primary font-bold text-sm">
                    +
                  </span>
                  <span>Add Expense</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleFlowChange("tab")}
                  className={`action-tab-btn flex-1 py-3 px-3.5 rounded-xl font-title-md text-body-md flex items-center justify-center gap-2 transition-all ${
                    activeFlow === "tab"
                      ? "font-semibold bg-pastel-sky text-on-secondary-fixed border border-pastel-sky-border shadow-xs"
                      : "font-medium text-on-surface-variant hover:text-on-surface hover:bg-pastel-sky/60"
                  }`}
                >
                  <span className="text-base">🌴</span>
                  <span>Create Tab</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleFlowChange("settle")}
                  className={`action-tab-btn flex-1 py-3 px-3.5 rounded-xl font-title-md text-body-md flex items-center justify-center gap-2 transition-all ${
                    activeFlow === "settle"
                      ? "font-semibold bg-pastel-buttercup text-on-surface border border-pastel-buttercup-border shadow-xs"
                      : "font-medium text-on-surface-variant hover:text-on-surface hover:bg-pastel-buttercup/60"
                  }`}
                >
                  <span className="text-base">⚡</span>
                  <span>Instant Settle</span>
                </button>
              </div>

              {activeFlow === "expense" && (
              <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-7 shadow-sm border border-surface-container flex flex-col gap-6">
                <div className="bg-pastel-mint/40 border border-pastel-mint-border/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="font-label-caps text-label-caps uppercase text-on-primary-fixed-variant font-bold tracking-wider mb-1">
                      Expense Amount
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-headline-lg text-headline-lg font-bold text-primary">{currencySymbol(currency)}</span>
                      <input
                        className="font-headline-lg text-headline-lg font-bold text-on-surface bg-transparent border-0 focus:outline-none w-48 sm:w-56 tracking-tight p-0"
                        step="0.01"
                        type="number"
                        min="0"
                        value={expenseAmount}
                        onChange={(event) => setExpenseAmount(event.target.value)}
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <div className="relative bg-surface-container-lowest rounded-xl px-3 py-2 shadow-xs border border-surface-container-high">
                      <select className="bg-transparent font-title-md text-body-md text-on-surface pr-6 focus:outline-none appearance-none cursor-not-allowed" value={currency} disabled>
                        {!CURRENCIES.includes(currency) && <option value={currency}>{currency}</option>}
                        {CURRENCIES.map((code) => <option key={code} value={code}>{code}</option>)}
                      </select>
                      <span className="material-symbols-outlined text-on-surface-variant absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[18px]">
                        expand_more
                      </span>
                    </div>
                    <span className="px-2.5 py-1.5 bg-surface-container-lowest text-on-surface-variant font-body-sm text-body-sm rounded-xl border border-surface-container-high">
                      Today
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold">
                      Merchant / Description
                    </label>
                    <div className="flex items-center bg-surface-container-low px-3.5 py-2.5 rounded-xl border border-transparent focus-within:border-primary-container transition-all">
                      <input
                        className="bg-transparent w-full text-on-surface font-title-md text-body-md focus:outline-none placeholder:text-on-surface-variant/50"
                        placeholder="e.g. Tapas &amp; Sangria"
                        type="text"
                        value={expenseMerchant}
                        onChange={(event) => setExpenseMerchant(event.target.value)}
                      />
                      <span className="text-xl ml-2">🍷</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold">
                      Category Tag
                    </label>
                    <div className="flex min-w-0 items-center gap-1.5 flex-wrap">
                      {categories.map((category) => (
                        <button
                          key={category._id || category.name}
                          className={`max-w-full min-w-0 px-3 py-2 rounded-xl text-body-sm font-semibold border flex items-center gap-1.5 ${
                            expenseCategory === category.name
                              ? "bg-pastel-peach text-on-surface border-pastel-peach-border"
                              : "text-on-surface-variant bg-surface-container-low hover:bg-surface-container border-transparent"
                          }`}
                          type="button"
                          onClick={() => handleExpenseCategorySelect(category.name)}
                        >
                          <Icon name={String(category.icon || "sell").toLowerCase()} size={16} className="shrink-0" />
                          <span className="truncate">{category.name}</span>
                        </button>
                      ))}
                      {!categories.length && <span className="text-body-sm text-on-surface-variant">No categories available</span>}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold">
                      Destination Shared Tab
                    </label>
                    <span className="font-body-sm text-body-sm text-primary font-semibold">{groups.length} active groups</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {groups.map((group) => (
                      <button
                        key={group._id}
                        className={`p-3 rounded-2xl border flex items-center gap-3 text-left transition-all ${
                          selectedGroupId === group._id
                            ? "border-2 border-primary bg-pastel-mint/30"
                            : "border-surface-container bg-surface-container-low hover:bg-surface-container"
                        }`}
                        type="button"
                        onClick={() => handleGroupSelect(group._id)}
                      >
                        <span className="w-10 h-10 rounded-xl bg-surface-container-lowest flex items-center justify-center text-xl shadow-xs">{group.icon || "🧾"}</span>
                        <div className="flex flex-col overflow-hidden">
                          <span className="font-title-md text-body-md text-on-surface font-semibold truncate">{group.name}</span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{group.memberCount || group.membersCount || group.members?.length || 1} members</span>
                        </div>
                      </button>
                    ))}
                    {!groups.length && (
                      <Link className="p-3 rounded-2xl border border-surface-container bg-surface-container-low text-primary font-semibold" to="/create-group">
                        Create a group to get started
                      </Link>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold">
                        Interactive Split Matrix
                      </label>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {selectedGroup ? `Split ${selectedGroup.name} expenses among its members.` : "Select a group to split an expense."}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-xl">
                      <button className={`px-2.5 py-1 rounded-lg font-body-sm text-body-sm font-semibold ${expenseSplitMode === "equal" ? "bg-surface-container-lowest text-on-surface shadow-xs" : "text-on-surface-variant"}`} type="button" onClick={() => { setExpenseSplitMode("equal"); setExpenseSplitModeTouched(true); }}>
                        Equal
                      </button>
                      <button className={`px-2.5 py-1 rounded-lg font-body-sm text-body-sm font-semibold ${expenseSplitMode === "weighted" ? "bg-surface-container-lowest text-on-surface shadow-xs" : "text-on-surface-variant"}`} type="button" onClick={() => { setExpenseSplitMode("weighted"); setExpenseSplitModeTouched(true); }}>
                        Weighted
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {members.map((member, index) => {
                      const memberId = getId(member.id || member.userId || member._id);
                      const palette = PASTEL_STYLES[index % PASTEL_STYLES.length];
                      const isSelected = !allowOptOut || selectedParticipants.includes(memberId);
                      return (
                      <div key={memberId} className="member-row flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-surface-container-low rounded-2xl transition-all">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={!allowOptOut}
                            onChange={() => setSelectedParticipants((current) =>
                              isSelected ? current.filter((id) => id !== memberId) : [...current, memberId],
                            )}
                            className="member-check w-4 h-4 rounded text-primary focus:ring-primary-container border-outline-variant cursor-pointer"
                          />
                          <div className={`w-8 h-8 rounded-full ${palette[0]} ${palette[1]} font-label-caps text-label-caps font-bold flex items-center justify-center`}>
                            {member.avatarEmoji || getInitials(member.name)}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-title-md text-body-md text-on-surface font-semibold">{member.name}{memberId === currentUserId ? " (you)" : ""}</span>
                            <span className="font-body-sm text-body-sm text-on-surface-variant">{member.role || "Group member"}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                          <input
                            type="range"
                            min="1"
                            max="10"
                            value={participantWeights[memberId] || 1}
                            onChange={(event) => setParticipantWeights((current) => ({ ...current, [memberId]: Number(event.target.value) }))}
                            disabled={!isSelected || expenseSplitMode !== "weighted"}
                            className="weight-slider w-28 sm:w-32 h-1.5 bg-surface-container-highest rounded-lg appearance-none cursor-pointer disabled:opacity-40"
                          />
                          <span className={`member-pill px-3 py-1 rounded-xl ${palette[0]} ${palette[1]} font-numeric-balance-md text-body-md font-bold min-w-[70px] text-right`}>
                            {formatMoney(isSelected ? expenseShares[memberId] || 0 : 0, currency)}
                          </span>
                        </div>
                      </div>
                    )})}
                    {!members.length && (
                      <p className="p-4 rounded-2xl bg-surface-container-low text-body-sm text-on-surface-variant">
                        {selectedGroup ? "This group has no members available." : "Select a group to see its members."}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-2 border-dashed border-pastel-mint-border bg-pastel-mint/20 rounded-2xl p-5 text-center flex flex-col items-center justify-center gap-2">
                  <div className="w-12 h-12 rounded-2xl bg-surface-container-lowest border border-pastel-mint-border flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-primary text-[26px]">photo_camera</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-title-md text-body-md text-on-surface font-semibold">
                      Receipt scanning
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Receipt OCR is not connected yet. Enter the total and description above.
                    </span>
                  </div>
                  <span className="px-2.5 py-1 bg-surface-container-lowest text-primary font-label-caps text-label-caps rounded-full font-bold uppercase tracking-wider shadow-xs">
                    Manual entry
                  </span>
                </div>

                <button className="w-full py-4 px-5 rounded-2xl bg-primary hover:bg-on-primary-container disabled:opacity-60 text-on-primary font-title-md text-title-md font-semibold shadow-sm transition-all flex items-center justify-center gap-2" type="button" onClick={handleExpenseSubmit} disabled={isSubmitting || isLoading}>
                  <span>Record &amp; Split Expense</span>
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </button>
              </div>
              )}
              {activeFlow === "tab" && (
                <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-7 shadow-sm border border-surface-container flex flex-col gap-6">
                  <div className="bg-pastel-sky/40 border border-pastel-sky-border/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 flex-1">
                      <div className="relative group">
                        <div className="w-14 h-14 rounded-2xl bg-surface-container-lowest border border-pastel-sky-border flex items-center justify-center text-3xl shadow-xs">
                          {tabDraft.icon}
                        </div>
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-secondary text-on-secondary flex items-center justify-center text-label-caps font-bold shadow-xs">
                          ✎
                        </span>
                      </div>
                      <div className="flex flex-col flex-1">
                        <span className="font-label-caps text-label-caps uppercase text-secondary font-bold tracking-wider mb-1">
                          Group Tab Name
                        </span>
                        <input
                          className="font-headline-md text-headline-md font-bold text-on-surface bg-transparent border-0 focus:outline-none w-full tracking-tight p-0 placeholder:text-on-surface-variant/40"
                          placeholder="e.g. Amalfi Coast Summer"
                          type="text"
                          value={tabDraft.name}
                          onChange={(event) => updateTabDraft("name", event.target.value)}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 self-start sm:self-auto bg-surface-container-lowest px-2.5 py-1.5 rounded-xl border border-surface-container-high">
                      {["🍋", "✈️", "🍕", "🏠", "🎉"].map((e) => (
                        <button
                          key={e}
                          type="button"
                          className={`hover:scale-125 transition-transform text-lg ${tabDraft.icon === e ? "scale-125" : "opacity-60"}`}
                          onClick={() => updateTabDraft("icon", e)}
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold">
                      Category &amp; Theme
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      {[
                        ...GROUP_CATEGORIES,
                      ].map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => updateTabDraft("category", c.name)}
                          className={`px-3 py-2 rounded-xl text-body-sm font-medium border transition-all flex items-center gap-1.5 ${
                            tabDraft.category === c.name
                              ? "text-secondary bg-pastel-sky border-pastel-sky-border"
                              : "text-on-surface-variant bg-surface-container-low hover:bg-surface-container border-transparent"
                          }`}
                        >
                          <span>{c.icon}</span>
                          <span>{c.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold">
                        Base Tab Currency
                      </label>
                      <div className="relative bg-surface-container-low rounded-xl px-3.5 py-2.5 border border-transparent focus-within:border-secondary transition-all">
                        <select className="bg-transparent w-full text-on-surface font-title-md text-body-md focus:outline-none appearance-none cursor-pointer pr-6" value={tabDraft.currency} onChange={(event) => updateTabDraft("currency", event.target.value)}>
                          {CURRENCIES.map((code) => <option key={code} value={code}>{code}</option>)}
                        </select>
                        <span className="material-symbols-outlined text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[18px]">
                          expand_more
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold">
                        Default Split Logic
                      </label>
                      <div className="relative bg-surface-container-low rounded-xl px-3.5 py-2.5 border border-transparent focus-within:border-secondary transition-all">
                        <select className="bg-transparent w-full text-on-surface font-title-md text-body-md focus:outline-none appearance-none cursor-pointer pr-6" value={tabDraft.splitModel} onChange={(event) => updateTabDraft("splitModel", event.target.value)}>
                          <option value="equal">Equal 1/N Share (Default)</option>
                          <option value="percentage">Custom Percentage Split</option>
                          <option value="weighted">Weighted Points &amp; Shares</option>
                          <option value="itemized">Exact Amount Breakdown</option>
                        </select>
                        <span className="material-symbols-outlined text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[18px]">
                          expand_more
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <label className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold">
                        Invite Initial Members
                      </label>
                      <button type="button" className="font-body-sm text-body-sm text-secondary font-semibold hover:underline disabled:opacity-50" onClick={handleCopyInviteCode} disabled={!lastCreatedInviteCode}>
                        + Copy Invite Code
                      </button>
                    </div>
                    <div className="bg-surface-container-low p-4 rounded-2xl flex flex-wrap items-center gap-3 border border-transparent focus-within:border-secondary transition-all">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pastel-mint text-on-primary-container text-body-sm font-semibold border border-pastel-mint-border">
                        You (Organizer)
                      </span>
                      {dashboardData.friends.filter((friend) => tabDraft.invitees.includes(getId(friend))).map((friend) => (
                        <span
                          key={getId(friend)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pastel-sky text-secondary text-body-sm font-semibold border border-pastel-sky-border"
                        >
                          {friend.handle ? `@${friend.handle.replace(/^@/, "")}` : friend.name}
                          <button type="button" className="hover:text-on-surface" onClick={() => toggleInvitee(getId(friend))} aria-label={`Remove ${friend.name}`}>
                            ×
                          </button>
                        </span>
                      ))}
                      <input
                        className="bg-transparent flex-1 min-w-[130px] text-body-sm text-on-surface focus:outline-none placeholder:text-on-surface-variant/50 px-2 py-1"
                        placeholder="Search friends by name or email..."
                        type="text"
                        value={friendSearch}
                        onChange={(event) => setFriendSearch(event.target.value)}
                      />
                    </div>
                    <div className="flex items-center justify-between text-body-sm text-on-surface-variant px-1">
                      <span>
                        Quick add friends:{" "}
                        {matchingFriends.length ? matchingFriends.map((friend, index) => (
                          <span key={getId(friend)}>
                            {index > 0 ? ", " : ""}
                            <button type="button" className="text-secondary font-semibold hover:underline" onClick={() => toggleInvitee(getId(friend))}>
                              + {friend.name}
                            </button>
                          </span>
                        )) : "No matching friends"}
                      </span>
                      <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                        {tabDraft.invitees.length + 1} selected
                      </span>
                    </div>
                  </div>

                  <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-container flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">🎯</span>
                        <span className="font-title-md text-body-md text-on-surface font-semibold">
                          Target Budget &amp; Initial Pool
                        </span>
                      </div>
                      <span className="font-label-caps text-label-caps text-secondary font-bold uppercase bg-pastel-sky px-2.5 py-0.5 rounded-full">
                        Optional
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <div className="bg-surface-container-lowest p-3 rounded-xl border border-surface-container flex flex-col">
                        <span className="font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                          Target Total Budget
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="font-numeric-balance-md text-numeric-balance-md text-on-surface font-bold">
                              {currencySymbol(tabDraft.currency)}
                          </span>
                          <input
                            className="font-numeric-balance-md text-numeric-balance-md font-bold text-on-surface bg-transparent focus:outline-none w-full"
                            type="number"
                            min="0"
                            value={tabDraft.budget}
                            onChange={(event) => updateTabDraft("budget", event.target.value)}
                          />
                        </div>
                      </div>
                      <div className="bg-pastel-sky/60 p-3 rounded-xl border border-pastel-sky-border flex flex-col">
                        <span className="font-label-caps text-label-caps text-secondary uppercase mb-1">
                          Estimated Per Member
                        </span>
                        <span className="font-numeric-balance-md text-numeric-balance-md text-secondary font-bold">
                          {formatMoney(Math.round(estimatedPerMember * 100), tabDraft.currency)} / person
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                    <button className="w-full sm:flex-1 py-4 px-5 rounded-2xl bg-secondary hover:bg-on-secondary-fixed-variant disabled:opacity-60 text-on-secondary font-title-md text-title-md font-semibold shadow-sm transition-all flex items-center justify-center gap-2" type="button" onClick={handleCreateGroup} disabled={isSubmitting}>
                      <span>Launch Shared Tab</span>
                      <span className="text-lg">🚀</span>
                    </button>
                    <button className="w-full sm:w-auto py-4 px-6 rounded-2xl bg-surface-container-low hover:bg-surface-container text-on-surface font-title-md text-title-md font-medium transition-colors" type="button" onClick={handleSaveDraft}>
                      Save Draft
                    </button>
                  </div>
                </div>
              )}
              {activeFlow === "settle" && (
                <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-7 shadow-sm border border-surface-container flex flex-col gap-6">
                  <div className="bg-pastel-buttercup/50 border border-pastel-buttercup-border/90 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-col">
                      <span className="font-label-caps text-label-caps uppercase text-on-surface font-bold tracking-wider mb-1">
                        Net Settlement Pool
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-numeric-balance-lg text-numeric-balance-lg font-bold text-tertiary">
                          {formatMoney(owedToYou - youOwe, currency)}
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant font-medium">
                          (Net balance to clear today)
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col text-right">
                        <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                          You Owe
                        </span>
                        <span className="font-numeric-balance-md text-numeric-balance-md font-bold text-tertiary">
                          {formatMoney(youOwe, currency)}
                        </span>
                      </div>
                      <div className="h-8 w-px bg-surface-container-highest" />
                      <div className="flex flex-col text-right">
                        <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                          You Are Owed
                        </span>
                        <span className="font-numeric-balance-md text-numeric-balance-md font-bold text-primary">
                          {formatMoney(owedToYou, currency)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-pastel-mint/30 border border-pastel-mint-border rounded-2xl p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-surface-container-lowest border border-pastel-mint-border flex items-center justify-center text-primary text-base shadow-xs">
                        <span className="material-symbols-outlined text-[20px]">alt_route</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-title-md text-body-md text-on-surface font-semibold">
                          Settlement plan for {selectedGroup?.name || "your selected group"}
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          {selectedPlan.transfers.length} direct transfer{selectedPlan.transfers.length === 1 ? "" : "s"} calculated from current group balances.
                        </span>
                      </div>
                    </div>
                    <span className="px-3 py-1.5 rounded-full bg-pastel-mint text-on-primary-container font-label-caps text-label-caps font-bold uppercase shrink-0">
                      Live plan
                    </span>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <label className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold">
                        1-Tap Clearance Items
                      </label>
                      <select className="bg-transparent font-body-sm text-body-sm text-primary font-semibold focus:outline-none" value={selectedGroupId} onChange={(event) => handleGroupSelect(event.target.value)} aria-label="Settlement group">
                        {groups.map((group) => <option key={group._id} value={group._id}>{group.icon || "🧾"} {group.name}</option>)}
                      </select>
                    </div>
                    <div className="flex flex-col gap-3">
                      {settlementRows.map((transfer, index) => {
                        const owes = getId(transfer.from) === currentUserId;
                        const person = owes ? transfer.to : transfer.from;
                        const palette = PASTEL_STYLES[index % PASTEL_STYLES.length];
                        const hasRequest = matchingSettlementRequest(transfer);
                        return (
                        <div key={`${getId(transfer.from)}-${getId(transfer.to)}`} className="bg-surface-container-low rounded-2xl p-4 border border-surface-container flex flex-col gap-3 transition-all">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-full ${palette[0]} ${palette[1]} font-label-caps text-label-caps font-bold flex items-center justify-center text-sm shadow-xs`}>
                                {person?.avatarEmoji || getInitials(person?.name)}
                              </div>
                              <div className="flex flex-col">
                                <div className="flex items-center gap-2">
                                  <span className="font-title-md text-body-md text-on-surface font-semibold">{person?.name || "Group member"}</span>
                                  <span className={`px-2 py-0.5 rounded-full ${owes ? "bg-pastel-peach text-tertiary" : "bg-pastel-mint text-on-primary-container"} font-label-caps text-label-caps font-bold uppercase`}>
                                    {owes ? "To Pay" : "To Collect"}
                                  </span>
                                </div>
                                <span className="font-body-sm text-body-sm text-on-surface-variant">{selectedGroup?.name || "Selected group"}{hasRequest ? " • Request sent" : ""}</span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end">
                              <span className={`font-numeric-balance-md text-numeric-balance-md font-bold ${owes ? "text-tertiary" : "text-primary"}`}>
                                {formatMoney(transfer.amount, currency)}
                              </span>
                              <span className="font-body-sm text-body-sm text-on-surface-variant">{owes ? "You owe" : "Owes you"}</span>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-surface-container-high/60">
                            {owes ? (
                              <button className="py-2.5 px-3 rounded-xl bg-surface-container-lowest hover:bg-pastel-mint border border-surface-container text-on-surface font-body-sm text-body-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs disabled:opacity-50" type="button" onClick={() => handleRecordSettlement(transfer)} disabled={isSubmitting}>
                                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                                <span>Record paid</span>
                              </button>
                            ) : (
                              <Link className="py-2.5 px-3 rounded-xl bg-surface-container-lowest hover:bg-pastel-mint border border-surface-container text-on-surface font-body-sm text-body-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs" to="/group-balances" state={{ groupId: selectedGroupId }}>
                                <span className="material-symbols-outlined text-[18px]">groups</span>
                                <span>View balances</span>
                              </Link>
                            )}
                            {owes ? (
                              <Link className="py-2.5 px-3 rounded-xl bg-surface-container-lowest hover:bg-pastel-sky border border-surface-container text-on-surface font-body-sm text-body-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs" to="/group-details" state={{ groupId: selectedGroupId }}>
                                <span className="material-symbols-outlined text-[18px]">groups</span>
                                <span>Open group</span>
                              </Link>
                            ) : (
                              <button className="py-2.5 px-3 rounded-xl bg-surface-container-lowest hover:bg-pastel-sky border border-surface-container text-on-surface font-body-sm text-body-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs disabled:opacity-50" type="button" onClick={() => handleRequestPayment(transfer)} disabled={Boolean(hasRequest) || isSubmitting}>
                                <span className="material-symbols-outlined text-[18px]">send</span>
                                <span>{hasRequest ? "Requested" : "Request payment"}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )})}
                      {!settlementRows.length && (
                        <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-container text-body-sm text-on-surface-variant">
                          {groups.length ? "No unsettled balances in this group." : "Create or join a group to view settlement balances."}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                    <button className="w-full sm:flex-1 py-4 px-5 rounded-2xl bg-tertiary hover:bg-on-tertiary-container disabled:opacity-60 text-on-tertiary font-title-md text-title-md font-semibold shadow-sm transition-all flex items-center justify-center gap-2" type="button" onClick={handleRecordAllDebts} disabled={isSubmitting || !debts.length}>
                      <span>Mark All Paid ({formatMoney(youOwe, currency)})</span>
                      <span className="text-lg">⚡</span>
                    </button>
                    <Link className="w-full sm:w-auto py-4 px-6 rounded-2xl bg-surface-container-low hover:bg-surface-container text-on-surface font-title-md text-body-md font-semibold transition-colors flex items-center justify-center" to="/group-balances" state={{ groupId: selectedGroupId }} aria-label="Open group balances">
                      <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                    </Link>
                  </div>
                </div>
              )}
            </section>

            <aside className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-pastel-peach/50 border border-pastel-peach-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-2xl bg-surface-container-lowest flex items-center justify-center text-xl shadow-xs">💳</span>
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface tracking-tight">Smart Settle Queue</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{debts.length} balances to pay in {selectedGroup?.name || "the selected group"}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-tertiary-container/30 text-on-tertiary-container font-label-caps text-label-caps font-bold uppercase">
                    {debts.length ? "To Pay" : "Clear"}
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {debts.slice(0, 3).map((transfer, index) => {
                    const person = transfer.to;
                    const palette = PASTEL_STYLES[index % PASTEL_STYLES.length];
                    return (
                      <div key={`${getId(transfer.from)}-${getId(transfer.to)}`} className="bg-surface-container-lowest rounded-2xl p-4 shadow-xs flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-9 h-9 rounded-full ${palette[0]} ${palette[1]} font-label-caps text-label-caps font-bold flex items-center justify-center`}>
                              {person?.avatarEmoji || getInitials(person?.name)}
                            </div>
                            <div>
                              <span className="font-title-md text-body-md text-on-surface font-semibold block">{person?.name || "Group member"}</span>
                              <span className="font-body-sm text-body-sm text-on-surface-variant">{selectedGroup?.name || "Selected group"}</span>
                            </div>
                          </div>
                          <span className="font-numeric-balance-md text-numeric-balance-md text-tertiary font-bold">{formatMoney(transfer.amount, currency)}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-surface-container-low">
                          <button className="py-2 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-body-sm text-body-sm font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50" type="button" onClick={() => handleRecordSettlement(transfer)} disabled={isSubmitting}>
                            <span className="material-symbols-outlined text-[16px]">check_circle</span>
                            <span>Record paid</span>
                          </button>
                          <Link className="py-2 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-body-sm text-body-sm font-semibold flex items-center justify-center gap-1.5 transition-colors" to="/group-balances" state={{ groupId: selectedGroupId }}>
                            <span className="material-symbols-outlined text-[16px]">groups</span>
                            <span>View group</span>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                  {!debts.length && (
                    <p className="bg-surface-container-lowest rounded-2xl p-4 text-body-sm text-on-surface-variant">
                      {groups.length ? "You have nothing to pay in this group." : "Create or join a group to see balances."}
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-pastel-sky/50 border border-pastel-sky-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-2xl bg-surface-container-lowest flex items-center justify-center text-xl shadow-xs">🔔</span>
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface tracking-tight">Fast Nudge Dispatcher</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Members with balances owed to you</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-caps text-label-caps font-bold uppercase">
                    {receivables.length} incoming
                  </span>
                </div>
                <div className="flex flex-col gap-2.5">
                  {receivables.slice(0, 3).map((transfer, index) => {
                    const person = transfer.from;
                    const palette = PASTEL_STYLES[index % PASTEL_STYLES.length];
                    const hasRequest = matchingSettlementRequest(transfer);
                    return (
                    <div key={`${getId(transfer.from)}-${getId(transfer.to)}`} className="bg-surface-container-lowest p-3.5 rounded-2xl flex items-center justify-between shadow-xs">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full ${palette[0]} ${palette[1]} font-label-caps text-label-caps font-bold flex items-center justify-center`}>
                          {person?.avatarEmoji || getInitials(person?.name)}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-title-md text-body-md text-on-surface font-semibold">{person?.name || "Group member"}</span>
                          <span className="font-body-sm text-body-sm text-primary font-bold">
                            Owes you {formatMoney(transfer.amount, currency)}
                          </span>
                        </div>
                      </div>
                      <button className="px-3 py-1.5 rounded-xl bg-pastel-sky text-secondary font-body-sm text-body-sm font-semibold hover:bg-pastel-sky/80 transition-colors flex items-center gap-1 shadow-xs disabled:opacity-50" type="button" onClick={() => handleRequestPayment(transfer)} disabled={isSubmitting || Boolean(hasRequest)}>
                        <span className="material-symbols-outlined text-body-md">send</span>
                        <span>{hasRequest ? "Sent" : "Request"}</span>
                      </button>
                    </div>
                  )})}
                  {!receivables.length && (
                    <p className="bg-surface-container-lowest p-3.5 rounded-2xl text-body-sm text-on-surface-variant">
                      {groups.length ? "No one currently owes you in this group." : "Your group balances will appear here."}
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-pastel-buttercup/50 border border-pastel-buttercup-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-2xl bg-surface-container-lowest flex items-center justify-center text-xl shadow-xs">⏱️</span>
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface tracking-tight">Recent Quick Logs</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Latest activity across your groups</p>
                    </div>
                  </div>
                  <span className="font-label-caps text-label-caps text-on-surface-variant font-bold uppercase">Realtime</span>
                </div>
                <div className="flex flex-col gap-2.5">
                  {dashboardData.activityItems.slice(0, 3).map((activity, index) => {
                    const palette = PASTEL_STYLES[index % PASTEL_STYLES.length];
                    const groupId = getId(activity.groupId);
                    const title = activity.title || activity.description || "Activity update";
                    const groupName = activity.groupId?.name || "Group activity";
                    const icon = activity.type?.includes("settlement") ? "⚡" : activity.type === "expense_added" ? "🧾" : activity.type === "group_created" ? "🌴" : "•";
                    return (
                    <div key={activity._id || `${title}-${activity.createdAt}`} className="bg-surface-container-lowest p-3.5 rounded-2xl flex items-center justify-between shadow-xs">
                      <div className="flex items-center gap-2.5">
                        <span className={`text-base p-1.5 rounded-lg ${palette[0]}`}>{icon}</span>
                        <div className="flex flex-col">
                          <span className="font-title-md text-body-md text-on-surface font-semibold">{title}</span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{formatSince(activity.createdAt)} • {groupName}</span>
                        </div>
                      </div>
                      {groupId && <Link className="px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface-variant font-body-sm text-body-sm font-semibold transition-colors flex items-center gap-1" to="/group-details" state={{ groupId }}>
                        <span className="material-symbols-outlined text-body-md">open_in_new</span>
                        <span>View</span>
                      </Link>}
                    </div>
                  )})}
                  {!dashboardData.activityItems.length && (
                    <p className="bg-surface-container-lowest p-3.5 rounded-2xl text-body-sm text-on-surface-variant">
                      No recent activity yet. Record an expense or create a tab to get started.
                    </p>
                  )}
                </div>
              </div>
            </aside>
          </div>

          <section className="w-full bg-surface-container-lowest rounded-3xl p-6 lg:p-7 shadow-sm border border-surface-container">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-center gap-4 max-w-sm">
                <div className="w-12 h-12 rounded-2xl bg-pastel-buttercup border border-pastel-buttercup-border flex items-center justify-center text-2xl shadow-xs">
                  🧮
                </div>
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface tracking-tight">Mental Math Quick Split</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Optional tip estimate and split calculator.
                  </p>
                </div>
              </div>
              <div className="flex-1 w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col justify-center border border-transparent focus-within:border-primary-container">
                  <span className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold mb-1">
                    Subtotal
                  </span>
                  <div className="flex items-center">
                    <span className="font-numeric-balance-md text-numeric-balance-md text-on-surface font-bold mr-1">{currencySymbol(currency)}</span>
                    <input
                      className="w-full bg-transparent font-numeric-balance-md text-numeric-balance-md text-on-surface font-bold focus:outline-none"
                      type="number"
                      min="0"
                      value={tipSubtotal}
                      onChange={(event) => setTipSubtotal(event.target.value)}
                    />
                  </div>
                </div>
                <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col justify-center">
                  <span className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold mb-1">
                    Tip Rate (optional)
                  </span>
                  <div className="flex items-center justify-between gap-1">
                    <button className={`tip-rate-btn px-2.5 py-1 rounded-lg font-label-caps text-label-caps font-bold ${tipRate === 0 ? "bg-surface-container-lowest text-on-surface shadow-xs" : "text-on-surface-variant hover:text-on-surface"} transition-all`} type="button" onClick={() => setTipRate(0)}>
                      0%
                    </button>
                    <button className={`tip-rate-btn px-2.5 py-1 rounded-lg font-label-caps text-label-caps font-bold ${tipRate === 5 ? "bg-surface-container-lowest text-on-surface shadow-xs" : "text-on-surface-variant hover:text-on-surface"} transition-all`} type="button" onClick={() => setTipRate(5)}>
                      5%
                    </button>
                    <button className={`tip-rate-btn px-2.5 py-1 rounded-lg font-label-caps text-label-caps font-bold ${tipRate === 10 ? "bg-surface-container-lowest text-on-surface shadow-xs" : "text-on-surface-variant hover:text-on-surface"} transition-all`} type="button" onClick={() => setTipRate(10)}>
                      10%
                    </button>
                  </div>
                </div>
                <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col justify-center">
                  <span className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold mb-1">
                    Split Between
                  </span>
                  <div className="flex items-center justify-between">
                    <button className="w-7 h-7 rounded-lg bg-surface-container-lowest flex items-center justify-center text-on-surface hover:bg-surface-container font-bold shadow-xs transition-colors disabled:opacity-40" type="button" onClick={() => setTipMembers((count) => Math.max(1, count - 1))} disabled={tipMembers <= 1}>
                      -
                    </button>
                    <span className="font-numeric-balance-md text-numeric-balance-md text-on-surface font-bold">{tipMembers}</span>
                    <button className="w-7 h-7 rounded-lg bg-surface-container-lowest flex items-center justify-center text-on-surface hover:bg-surface-container font-bold shadow-xs transition-colors" type="button" onClick={() => setTipMembers((count) => count + 1)}>
                      +
                    </button>
                  </div>
                </div>
                <div className="bg-pastel-mint border border-pastel-mint-border p-3.5 rounded-2xl flex flex-col justify-center">
                  <span className="font-label-caps text-label-caps uppercase text-on-primary-fixed-variant font-bold mb-0.5">
                    Each Pays
                  </span>
                  <div className="flex items-baseline">
                    <span className="font-numeric-balance-lg text-numeric-balance-lg text-primary font-bold tracking-tight">
                      {formatMoney(Math.round(tipShare * 100), currency)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {toast && (
            <div role={toast.error ? "alert" : "status"} className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl ${toast.error ? "bg-error-container text-on-error-container" : "bg-inverse-surface text-inverse-on-surface"}`}>
              <span className="material-symbols-outlined text-[20px]">{toast.error ? "error" : "check_circle"}</span>
              <span className="font-body-md text-body-md font-medium">{toast.message}</span>
            </div>
          )}
        </div>
      </main>

      <footer className="w-full bg-surface-container-low mt-16 border-t border-surface-container">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-body-md">receipt_long</span>
            </div>
            <span className="font-title-md text-title-md text-on-surface">Tabsy</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant ml-2">
              © 2025 All tabs settled effortlessly.
            </span>
          </div>
          <div className="flex items-center gap-6">
            <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" to="/dashboard">
              Overview
            </Link>
            <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" to="/balances">
              Balances
            </Link>
            <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" to="/profile-setup/preferences">
              Settings
            </Link>
          </div>
        </div>
      </footer>
    </AppLayout>
  );
}

