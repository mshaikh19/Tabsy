import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import { categoryService, expenseService } from "../../services";

const DONUT_R = 75;
const DONUT_C = 2 * Math.PI * DONUT_R;
const CATEGORY_PALETTE = [
  { color: "#5fd3a6", chip: "bg-[#ecfdf5] text-[#065f46] hover:bg-[#d1fae5]", dot: "bg-[#5fd3a6]", barBg: "bg-[#ecfdf5]", text: "text-[#065f46]" },
  { color: "#f9a26c", chip: "bg-[#fff7ed] text-[#9a3412] hover:bg-[#ffedd5]", dot: "bg-[#f9a26c]", barBg: "bg-[#fff7ed]", text: "text-[#9a3412]" },
  { color: "#f6cf5c", chip: "bg-[#fefce8] text-[#854d0e] hover:bg-[#fef9c3]", dot: "bg-[#f6cf5c]", barBg: "bg-[#fefce8]", text: "text-[#854d0e]" },
  { color: "#c9a2f5", chip: "bg-[#faf5ff] text-[#6b21a8] hover:bg-[#f3e8ff]", dot: "bg-[#c9a2f5]", barBg: "bg-[#faf5ff]", text: "text-[#6b21a8]" },
  { color: "#6cc4ee", chip: "bg-[#f0f9ff] text-[#075985] hover:bg-[#e0f2fe]", dot: "bg-[#6cc4ee]", barBg: "bg-[#f0f9ff]", text: "text-[#075985]" },
];
const CATEGORY_COLOR_OPTIONS = [
  { name: "Mint", value: "#B8EBD6" },
  { name: "Sky", value: "#BFE6F7" },
  { name: "Lavender", value: "#D7C8F5" },
  { name: "Rose", value: "#F6C9D8" },
  { name: "Peach", value: "#FFD9B8" },
  { name: "Butter", value: "#F6E7A8" },
  { name: "Aqua", value: "#B8E7E1" },
  { name: "Periwinkle", value: "#C8D2F5" },
  { name: "Sage", value: "#CFDFB8" },
  { name: "Coral", value: "#F7C3B4" },
];
const CATEGORY_ICON_OPTIONS = [
  { icon: "sell", name: "Tag", description: "General category" },
  { icon: "restaurant", name: "Dining", description: "Food and drinks" },
  { icon: "local_grocery_store", name: "Groceries", description: "Everyday shopping" },
  { icon: "home", name: "Home", description: "Housing and rent" },
  { icon: "bolt", name: "Utilities", description: "Bills and services" },
  { icon: "directions_car", name: "Transport", description: "Travel and commute" },
  { icon: "flight", name: "Travel", description: "Trips and holidays" },
  { icon: "shopping_bag", name: "Shopping", description: "Personal purchases" },
  { icon: "pets", name: "Pets", description: "Pet care" },
  { icon: "favorite", name: "Health", description: "Health and wellness" },
  { icon: "movie", name: "Entertainment", description: "Movies and events" },
  { icon: "sports_esports", name: "Games", description: "Games and hobbies" },
  { icon: "school", name: "Education", description: "Learning and classes" },
  { icon: "local_cafe", name: "Coffee", description: "Cafes and snacks" },
  { icon: "fitness_center", name: "Fitness", description: "Sports and exercise" },
  { icon: "savings", name: "Savings", description: "Savings and goals" },
  { icon: "medical_services", name: "Medical", description: "Care and appointments" },
  { icon: "build", name: "Repairs", description: "Maintenance and tools" },
  { icon: "directions_bus", name: "Bus", description: "Public transport" },
  { icon: "train", name: "Train", description: "Rail travel" },
  { icon: "directions_subway", name: "Subway", description: "Metro and subway" },
  { icon: "directions_bike", name: "Bicycle", description: "Cycling and rentals" },
  { icon: "two_wheeler", name: "Motorbike", description: "Two-wheel transport" },
  { icon: "local_gas_station", name: "Fuel", description: "Fuel and charging" },
  { icon: "local_parking", name: "Parking", description: "Parking and tolls" },
  { icon: "chair", name: "Furniture", description: "Furniture and homewares" },
  { icon: "cleaning_services", name: "Cleaning", description: "Cleaning supplies" },
  { icon: "local_laundry_service", name: "Laundry", description: "Laundry and dry cleaning" },
  { icon: "yard", name: "Garden", description: "Garden and outdoor care" },
  { icon: "water_drop", name: "Water", description: "Water and related bills" },
  { icon: "wifi", name: "Internet", description: "Internet and connectivity" },
  { icon: "smartphone", name: "Phone", description: "Phone and mobile plans" },
  { icon: "computer", name: "Technology", description: "Devices and accessories" },
  { icon: "subscriptions", name: "Subscriptions", description: "Recurring services" },
  { icon: "account_balance", name: "Bank", description: "Banking and fees" },
  { icon: "account_balance_wallet", name: "Wallet", description: "Wallet and cash" },
  { icon: "credit_card", name: "Card", description: "Card payments" },
  { icon: "payments", name: "Payments", description: "Payments and transfers" },
  { icon: "receipt_long", name: "Receipts", description: "Bills and receipts" },
  { icon: "child_care", name: "Childcare", description: "Childcare and family" },
  { icon: "redeem", name: "Gifts", description: "Gifts and presents" },
  { icon: "celebration", name: "Celebrations", description: "Parties and occasions" },
  { icon: "spa", name: "Self care", description: "Beauty and self care" },
  { icon: "medication", name: "Medication", description: "Prescriptions and medicine" },
  { icon: "local_pharmacy", name: "Pharmacy", description: "Pharmacy purchases" },
  { icon: "work", name: "Work", description: "Work-related spending" },
  { icon: "music_note", name: "Music", description: "Music and concerts" },
  { icon: "camera_alt", name: "Photography", description: "Photos and equipment" },
  { icon: "sports_soccer", name: "Sports", description: "Sports and activities" },
  { icon: "hiking", name: "Outdoors", description: "Outdoor activities" },
  { icon: "beach_access", name: "Beach", description: "Beach and summer trips" },
  { icon: "bakery_dining", name: "Bakery", description: "Bakery and bread" },
  { icon: "lunch_dining", name: "Meals", description: "Meals and takeout" },
  { icon: "local_pizza", name: "Pizza", description: "Pizza and casual dining" },
  { icon: "icecream", name: "Desserts", description: "Desserts and treats" },
  { icon: "cake", name: "Cake", description: "Cakes and celebrations" },
  { icon: "liquor", name: "Drinks", description: "Drinks and beverages" },
  { icon: "local_library", name: "Library", description: "Books and libraries" },
  { icon: "theater_comedy", name: "Theatre", description: "Theatre and performances" },
  { icon: "volunteer_activism", name: "Donations", description: "Donations and giving" },
  { icon: "handyman", name: "Home repairs", description: "Repairs and maintenance" },
];
const MODAL_CONTROL_CLASS =
  "w-full bg-surface-container-low/70 border border-slate-200 px-3.5 py-3 rounded-2xl text-sm text-on-surface placeholder:text-outline transition focus:outline-none focus:border-primary/50 focus:bg-white focus:ring-4 focus:ring-primary/10 disabled:opacity-60";
const SPLIT_MODE_LABELS = {
  equal: "Equal",
  weighted: "Weighted",
  itemized: "Itemized",
  percentage: "Percentage",
};
const currentMonth = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};
const currentTimestamp = () => new Date().toISOString();
const getReferenceId = (value) => String(value?._id || value || "");
const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Category data could not be loaded.";

export default function Categories() {
  const [categoryRecords, setCategoryRecords] = useState([]);
  const [expenseRecords, setExpenseRecords] = useState([]);
  const [budgetRecords, setBudgetRecords] = useState([]);
  const [splitRuleRecords, setSplitRuleRecords] = useState([]);
  const [merchantRuleRecords, setMerchantRuleRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [center, setCenter] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [modalCat, setModalCat] = useState(null);
  const [modalType, setModalType] = useState("splitRule");
  const [categoryName, setCategoryName] = useState("");
  const [categoryColor, setCategoryColor] = useState(CATEGORY_COLOR_OPTIONS[0].value);
  const [categoryIcon, setCategoryIcon] = useState(CATEGORY_ICON_OPTIONS[0].icon);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [categoryIconSearch, setCategoryIconSearch] = useState("");
  const [budgetLimit, setBudgetLimit] = useState("");
  const [ruleCategoryId, setRuleCategoryId] = useState("");
  const [splitMode, setSplitMode] = useState("equal");
  const [allowOptOut, setAllowOptOut] = useState(true);
  const [merchantKeyword, setMerchantKeyword] = useState("");
  const [merchantCategoryId, setMerchantCategoryId] = useState("");
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [merchantQuery, setMerchantQuery] = useState("");
  const [matchResult, setMatchResult] = useState({ label: "Enter a merchant to search recorded expenses", detail: "No search performed", icon: "search", color: "#64748b", bg: "bg-surface-container-low" });
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const centerTimer = useRef(null);
  const iconPickerRef = useRef(null);
  const iconPickerButtonRef = useRef(null);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [categories, expenses] = await Promise.all([
          categoryService.list(),
          expenseService.listAll(),
        ]);
        if (!active) return;
        setCategoryRecords(Array.isArray(categories) ? categories : []);
        setExpenseRecords(Array.isArray(expenses) ? expenses : []);
        const settingsCurrency = expenses.some((expense) => expense.currency === "INR")
          ? "INR"
          : expenses.find((expense) => expense.currency)?.currency || "INR";
        const settings = await categoryService.settings({
          month: currentMonth(),
          currency: settingsCurrency,
        });
        if (!active) return;
        setBudgetRecords(settings.budgets || []);
        setSplitRuleRecords(settings.splitRules || []);
        setMerchantRuleRecords(settings.merchantRules || []);
        setLoadError("");
      } catch (error) {
        if (!active) return;
        setLoadError(getErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (centerTimer.current) clearTimeout(centerTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!iconPickerOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (!iconPickerRef.current?.contains(event.target)) setIconPickerOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [iconPickerOpen]);

  const currency = useMemo(() => {
    if (expenseRecords.some((expense) => expense.currency === "INR")) return "INR";
    return expenseRecords.find((expense) => expense.currency)?.currency || "INR";
  }, [expenseRecords]);

  const formatAmount = (minorUnits, digits = 2) => {
    const amount = (Number(minorUnits) || 0) / 100;
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(amount);
    } catch {
      return `${currency} ${amount.toFixed(digits)}`;
    }
  };

  const CATEGORIES = useMemo(() => {
    const byName = new Map();
    categoryRecords.forEach((category) => {
      const name = String(category.name || "").trim();
      if (name) byName.set(name.toLowerCase(), { record: category, name });
    });
    expenseRecords.forEach((expense) => {
      const name = String(expense.category || "Other").trim();
      if (name && !byName.has(name.toLowerCase())) byName.set(name.toLowerCase(), { record: null, name });
    });

    const totals = new Map();
    expenseRecords
      .filter((expense) => (expense.currency || "INR") === currency)
      .forEach((expense) => {
        const key = String(expense.category || "Other").trim().toLowerCase();
        const current = totals.get(key) || { amount: 0, monthAmount: 0, count: 0, monthCount: 0, splitModes: {} };
        const amount = Number(expense.amount) || 0;
        current.amount += amount;
        current.count += 1;
        const expenseDate = new Date(expense.expenseDate || expense.createdAt);
        const thisMonth = currentMonth();
        if (
          !Number.isNaN(expenseDate.getTime()) &&
          `${expenseDate.getFullYear()}-${String(expenseDate.getMonth() + 1).padStart(2, "0")}` === thisMonth
        ) {
          current.monthAmount += amount;
          current.monthCount += 1;
        }
        const mode = expense.splitMode || "equal";
        current.splitModes[mode] = (current.splitModes[mode] || 0) + 1;
        totals.set(key, current);
      });
    const total = [...totals.values()].reduce((sum, item) => sum + item.amount, 0);

    return [...byName.entries()].map(([key, { record, name }], index) => {
      const stats = totals.get(key) || { amount: 0, monthAmount: 0, count: 0, monthCount: 0, splitModes: {} };
      const palette = CATEGORY_PALETTE[index % CATEGORY_PALETTE.length];
      const recordColor = /^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(record?.color || "") ? record.color : palette.color;
      const pct = total ? (stats.amount / total) * 100 : 0;
      return {
        id: record?._id || key || `category-${index}`,
        persisted: Boolean(record?._id),
        label: name,
        full: name,
        amount: stats.amount,
        monthAmount: stats.monthAmount,
        count: stats.count,
        monthCount: stats.monthCount,
        splitModes: stats.splitModes,
        pct,
        color: recordColor,
        chip: palette.chip,
        dot: palette.dot,
        barBg: palette.barBg,
        text: palette.text,
      };
    }).sort((a, b) => b.amount - a.amount || a.full.localeCompare(b.full));
  }, [categoryRecords, expenseRecords, currency]);

  const TOTAL = CATEGORIES.reduce((sum, category) => sum + category.amount, 0);
  const monthOutlay = CATEGORIES.reduce((sum, category) => sum + category.monthAmount, 0);
  const totalMonthlyBudget = budgetRecords.reduce((sum, budget) => sum + (Number(budget.limit) || 0), 0);
  const budgetedCategoryCount = budgetRecords.length;
  const expenseCount = expenseRecords.filter((expense) => (expense.currency || "INR") === currency).length;
  const categorizedCount = expenseRecords.filter((expense) =>
    (expense.currency || "INR") === currency &&
    String(expense.category || "").trim() &&
    String(expense.category).trim().toLowerCase() !== "other"
  ).length;
  const donutSegments = useMemo(() => {
    return CATEGORIES.map((category, index) => ({
      ...category,
      dash: (category.pct / 100) * DONUT_C,
      offset: -(CATEGORIES.slice(0, index).reduce((sum, item) => sum + item.pct, 0) / 100) * DONUT_C,
    }));
  }, [CATEGORIES]);

  const budgetsByCategory = useMemo(
    () => new Map(budgetRecords.map((budget) => [getReferenceId(budget.categoryId), budget])),
    [budgetRecords],
  );
  const splitRulesByCategory = useMemo(
    () => new Map(splitRuleRecords.map((rule) => [getReferenceId(rule.categoryId), rule])),
    [splitRuleRecords],
  );

  const SPLIT_ICONS = {
    equal: "balance",
    weighted: "equalizer",
    itemized: "receipt_long",
    percentage: "percent",
  };
  const STRATEGIES = CATEGORIES.map((category) => {
    const rule = splitRulesByCategory.get(category.id);
    const mode = rule?.splitMode || "equal";
    return {
      title: category.full,
      categoryId: category.id,
      category,
      mode,
      icon: SPLIT_ICONS[mode],
      iconCls: `${category.barBg} ${category.text}`,
      badgeCls: rule ? "bg-primary-fixed text-on-primary-fixed-variant" : "bg-surface-container text-on-surface-variant",
      badge: loading ? "Loading" : loadError ? "Unavailable" : rule ? SPLIT_MODE_LABELS[mode] : "Group default",
      desc: rule ? "Saved category split rule" : "No category override saved",
      rows: [
        { k: "Recorded expenses with method:", v: String(category.splitModes[mode] || 0), vCls: "text-on-surface" },
        { k: "Participant opt-outs:", v: rule ? (rule.allowOptOut ? "Allowed" : "Required") : "Group default", vCls: "text-on-surface" },
      ],
      footLeft: rule ? "Saved category rule" : "Uses group setting",
    };
  });
  const configurableCategories = CATEGORIES.filter((category) => category.persisted);

  const GUARDRAILS = CATEGORIES.map((category, index) => {
    const budget = budgetsByCategory.get(category.id);
    const spent = category.monthAmount;
    const cap = budget?.limit ?? null;
    const pct = cap ? (spent / cap) * 100 : 0;
    return {
    sub: `Category ${String(index + 1).padStart(2, "0")}`,
    title: category.full,
    categoryId: category.id,
    category,
    spent,
    cap,
    pct: Math.min(pct, 100),
    status: cap == null ? "No budget set" : pct >= 100 ? "Budget exceeded" : `${pct.toFixed(0)}% used`,
    statusCls: cap == null
      ? "bg-surface-container text-on-surface-variant"
      : pct >= 100
        ? "bg-[#fee2e2] text-[#991b1b]"
        : "bg-primary-fixed text-on-primary-fixed-variant",
    amountCls: "text-on-surface",
    barCls: pct >= 100 ? "bg-[#dc2626]" : "bg-primary",
    monthCount: category.monthCount,
    note: `${category.monthCount} expense${category.monthCount === 1 ? "" : "s"} this month`,
  };
  });

  const MERCHANTS = useMemo(() => {
    const merchants = new Map();
    expenseRecords
      .filter((expense) => (expense.currency || "INR") === currency && String(expense.merchant || "").trim())
      .forEach((expense) => {
        const name = String(expense.merchant).trim();
        const key = name.toLowerCase();
        const existing = merchants.get(key) || { name, categories: new Set(), count: 0 };
        existing.categories.add(String(expense.category || "Other"));
        existing.count += 1;
        merchants.set(key, existing);
      });
    return [...merchants.values()].map((merchant) => ({
      name: merchant.name,
      cat: [...merchant.categories].join(", "),
      kw: `${merchant.count} recorded expense${merchant.count === 1 ? "" : "s"}`,
      count: merchant.count,
      icon: "storefront",
      iconCls: "text-secondary",
      pill: "bg-surface-container-high text-on-surface-variant",
    }));
  }, [expenseRecords, currency]);

  function showToast(message, icon = "check_circle") {
    setToast({ message, icon });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  function openCreateCategory() {
    setModalType("category");
    setModalCat("Create Category");
    setCategoryName("");
    setCategoryColor(CATEGORY_COLOR_OPTIONS[0].value);
    setCategoryIcon(CATEGORY_ICON_OPTIONS[0].icon);
    setIconPickerOpen(false);
    setCategoryIconSearch("");
    setModalError("");
  }

  function openBudgetEditor(category) {
    if (!category.persisted) return;
    const budget = budgetsByCategory.get(category.id);
    setModalType("budget");
    setModalCat(category.full);
    setRuleCategoryId(category.id);
    setBudgetLimit(budget ? String(budget.limit / 100) : "");
    setModalError("");
  }

  function openSplitRuleEditor(category) {
    if (!category.persisted) return;
    const rule = splitRulesByCategory.get(category.id);
    setModalType("splitRule");
    setModalCat(category.full);
    setRuleCategoryId(category.id);
    setSplitMode(rule?.splitMode || "equal");
    setAllowOptOut(rule?.allowOptOut ?? true);
    setModalError("");
  }

  function openMerchantRuleEditor() {
    if (!configurableCategories.length) return;
    setModalType("merchantRule");
    setModalCat("Add Merchant Rule");
    setMerchantKeyword("");
    setMerchantCategoryId(configurableCategories[0]?.id || "");
    setModalError("");
  }

  async function saveModal() {
    setSaving(true);
    setModalError("");
    try {
      if (modalType === "category") {
        const name = categoryName.trim();
        if (!name) throw new Error("Enter a category name.");
        const category = await categoryService.create({ name, color: categoryColor, icon: categoryIcon });
        setCategoryRecords((current) => [...current, category]);
        showToast(`Created category: ${category.name}`, "check_circle");
      } else if (modalType === "budget") {
        const amount = Number(budgetLimit);
        const limit = Math.round(amount * 100);
        if (!Number.isFinite(amount) || limit <= 0) throw new Error("Enter a budget greater than zero.");
        const budget = await categoryService.saveBudget(ruleCategoryId, {
          month: currentMonth(),
          currency,
          limit,
        });
        setBudgetRecords((current) => [
          ...current.filter((entry) => getReferenceId(entry.categoryId) !== ruleCategoryId),
          budget,
        ]);
        showToast(`Saved ${currency} budget for ${modalCat}`, "check_circle");
      } else if (modalType === "splitRule") {
        const rule = await categoryService.saveSplitRule(ruleCategoryId, { splitMode, allowOptOut });
        setSplitRuleRecords((current) => [
          ...current.filter((entry) => getReferenceId(entry.categoryId) !== ruleCategoryId),
          rule,
        ]);
        showToast(`Saved split rule for ${modalCat}`, "check_circle");
      } else if (modalType === "merchantRule") {
        const keyword = merchantKeyword.trim();
        if (!keyword) throw new Error("Enter a merchant keyword.");
        const rule = await categoryService.createMerchantRule({ keyword, categoryId: merchantCategoryId });
        setMerchantRuleRecords((current) => [rule, ...current]);
        showToast(`Saved merchant rule for "${keyword}"`, "check_circle");
      }
      setModalCat(null);
    } catch (error) {
      const message = getErrorMessage(error);
      setModalError(message);
      showToast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function removeBudget(categoryId) {
    try {
      await categoryService.removeBudget(categoryId, { month: currentMonth(), currency });
      setBudgetRecords((current) =>
        current.filter((entry) => getReferenceId(entry.categoryId) !== categoryId),
      );
      showToast("Removed this month's category budget", "delete");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  }

  async function removeMerchantRule(ruleId) {
    try {
      await categoryService.removeMerchantRule(ruleId);
      setMerchantRuleRecords((current) => current.filter((rule) => rule._id !== ruleId));
      showToast("Removed merchant category rule", "delete");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  }

  function downloadFile(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  function exportCategoryOutlay() {
    if (loading || loadError || !expenseRecords.length) {
      showToast(loading ? "Expense data is still loading." : loadError || "There are no expenses to export.", "info");
      return;
    }
    const totals = new Map();
    expenseRecords.forEach((expense) => {
      const currencyCode = expense.currency || "INR";
      const categoryName = expense.category || "Other";
      const key = `${currencyCode}\t${categoryName}`;
      const current = totals.get(key) || { currency: currencyCode, category: categoryName, amount: 0, count: 0 };
      current.amount += Number(expense.amount) || 0;
      current.count += 1;
      totals.set(key, current);
    });
    const csvCell = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const lines = [
      ["Currency", "Category", "Expense count", "Total amount"].map(csvCell).join(","),
      ...[...totals.values()].map((item) =>
        [item.currency, item.category, item.count, (item.amount / 100).toFixed(2)].map(csvCell).join(","),
      ),
    ];
    downloadFile(`category-outlay-${currentMonth()}.csv`, lines.join("\r\n"), "text/csv;charset=utf-8");
    showToast("Downloaded category outlay from recorded expenses.", "download");
  }

  function exportRules() {
    if (loading || loadError) {
      showToast(loading ? "Category settings are still loading." : loadError, "info");
      return;
    }
    const content = JSON.stringify({
      exportedAt: currentTimestamp(),
      budgets: budgetRecords,
      splitRules: splitRuleRecords,
      merchantRules: merchantRuleRecords,
    }, null, 2);
    downloadFile(`category-rules-${currentMonth()}.json`, content, "application/json");
    showToast("Downloaded saved category rules.", "download");
  }

  function focusCategory(cat) {
    setActiveFilter(cat.id);
    setCenter(`${formatAmount(cat.amount)} (${cat.pct.toFixed(1)}%)`);
    showToast(`Focused Radial Matrix on: ${cat.full}`, "filter_alt");
    if (centerTimer.current) clearTimeout(centerTimer.current);
    centerTimer.current = setTimeout(() => {
      setCenter(null);
      setActiveFilter("all");
    }, 3200);
  }

  function runMatch() {
    const query = merchantQuery.trim().toLowerCase();
    if (!query) {
      setMatchResult({ label: "Enter a merchant to search recorded expenses", detail: "No search performed", icon: "search", color: "#64748b", bg: "bg-surface-container-low" });
      return;
    }
    const rule = merchantRuleRecords
      .filter((entry) => query.includes(entry.normalizedKeyword))
      .sort((a, b) => b.normalizedKeyword.length - a.normalizedKeyword.length)[0];
    const result = rule
      ? {
          label: rule.categoryId?.name || "Category",
          detail: `Matched keyword: ${rule.keyword}`,
          icon: "sell",
          color: "#065f46",
          bg: "bg-[#ecfdf5]",
        }
      : { label: "No matching rule", detail: "No merchant keyword matched", icon: "search_off", color: "#64748b", bg: "bg-surface-container-low" };
    setMatchResult(result);
    showToast(result.detail, result.icon);
  }

  const selectedCategoryIcon =
    CATEGORY_ICON_OPTIONS.find((option) => option.icon === categoryIcon) || CATEGORY_ICON_OPTIONS[0];
  const iconSearchTerm = categoryIconSearch.trim().toLowerCase();
  const filteredCategoryIcons = CATEGORY_ICON_OPTIONS.filter((option) =>
    `${option.name} ${option.description} ${option.icon}`.toLowerCase().includes(iconSearchTerm),
  );

  return (
    <AppLayout>
      <div className="bg-[#f7f6fd] font-body-md text-body-md text-on-surface antialiased">
        <main className="w-full min-h-screen pb-12">
          <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-6">
            {/* 1. Top Header & Control Deck */}
            <div className="bg-surface-container-lowest p-5 sm:p-6 rounded-3xl shadow-sm relative">
              {/* Top row: breadcrumb + status badges */}
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center flex-wrap gap-2 text-on-surface-variant font-label-caps text-[11px] uppercase tracking-wider">
                  <Link to="/expenses" className="hover:text-primary transition-colors">Expenses</Link>
                  <span className="material-symbols-outlined text-[13px] text-outline">chevron_right</span>
                  <span className="font-bold text-on-surface inline-flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-primary">sell</span>
                    Categories
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-caps text-[11px] uppercase font-bold inline-flex items-center gap-1.5 shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                    {loadError ? "Data unavailable" : loading ? "Loading Categories" : `${CATEGORIES.length} Categories`}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-caps text-[11px] uppercase font-bold inline-flex items-center gap-1.5 shadow-sm">
                    <span className={`w-1.5 h-1.5 rounded-full ${loadError ? "bg-[#dc2626]" : "bg-primary"}`} />
                    {loadError ? "Data Unavailable" : loading ? "Loading Data" : "Data Loaded"}
                  </span>
                </div>
              </div>

              {/* Title + subtitle */}
              <div className="mt-3 flex flex-col gap-1 max-w-3xl">
                <h1 className="font-headline-lg text-2xl lg:text-3xl text-on-surface tracking-tight">Category Spending &amp; Split Insights</h1>
                <p className="text-sm text-on-surface-variant">
                  Category spending and split methods calculated from your recorded expenses in {currency}.
                </p>
              </div>

              {/* Bottom action toolbar */}
              <div className="mt-5 pt-4 border-t border-surface-container flex items-center gap-2.5 flex-wrap">
                <button
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-sm font-semibold border border-slate-200 shadow-sm transition-colors active:scale-95"
                  type="button"
                  onClick={exportCategoryOutlay}
                >
                  <span className="material-symbols-outlined text-[18px] text-secondary">insights</span>
                  <span>Export Category Outlay</span>
                </button>
                <button
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-sm font-semibold border border-slate-200 shadow-sm transition-colors active:scale-95"
                  type="button"
                  onClick={exportRules}
                >
                  <span className="material-symbols-outlined text-[18px] text-secondary">policy</span>
                  <span>Audit Rules Log</span>
                </button>
                <button
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm font-bold shadow-md transition-colors active:scale-95"
                  type="button"
                  onClick={openCreateCategory}
                >
                  <span className="material-symbols-outlined text-[18px]">add_circle</span>
                  <span>Create Taxonomy</span>
                </button>
              </div>
            </div>

            {/* 2. Central Radial Visualizer + Health */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Radial Donut (7 cols) */}
              <div className="lg:col-span-7 bg-surface-container-lowest p-5 sm:p-6 rounded-3xl shadow-sm flex flex-col justify-between relative overflow-hidden">
                <div className="flex items-center justify-between pb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant">
                      <span className="material-symbols-outlined text-[20px]">pie_chart</span>
                    </div>
                    <div>
                      <h2 className="font-bold text-base text-on-surface leading-tight">Radial Spend Allocation Matrix</h2>
                      <p className="text-xs text-on-surface-variant">Recorded spending distribution for {currency}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label-caps text-[11px]">
                    <span className="material-symbols-outlined text-[16px] text-primary">{loadError ? "error" : "verified_user"}</span>
                    <span>{loadError ? "Data Unavailable" : loading ? "Loading" : "Expense Data"}</span>
                  </div>
                </div>

                <div className="py-4 flex flex-col md:flex-row items-center justify-around gap-6 relative">
                  <div className="relative w-64 h-64 md:w-72 md:h-72 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 200 200">
                      {donutSegments.map((s) => (
                        <circle
                          key={s.id}
                          cx="100"
                          cy="100"
                          fill="transparent"
                          r={DONUT_R}
                          stroke={s.color}
                          strokeDasharray={`${s.dash.toFixed(1)} ${DONUT_C.toFixed(1)}`}
                          strokeDashoffset={s.offset.toFixed(1)}
                          strokeWidth="24"
                          className="transition-all duration-300 hover:opacity-90 cursor-pointer"
                          style={{ opacity: activeFilter === "all" || activeFilter === s.id ? 1 : 0.35 }}
                          onClick={() => focusCategory(s)}
                        />
                      ))}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                      <span className="font-label-caps text-[11px] text-outline uppercase tracking-wider">Total Outlay</span>
                      <span className="font-numeric-balance-lg text-xl md:text-2xl text-on-surface font-extrabold tracking-tight mt-0.5">{center || (loading ? "Loading..." : loadError ? "Unavailable" : formatAmount(TOTAL))}</span>
                      <div className="flex items-center gap-1.5 mt-1">
                          <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-primary font-bold text-[11px]">{CATEGORIES.length} Categories</span>
                          <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-bold text-[11px]">{expenseCount} Expenses</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 w-full max-w-xs">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-on-surface">Category Velocity</span>
                      <span className="text-primary font-semibold">{expenseCount} recorded</span>
                    </div>
                    {loadError && <p className="text-xs text-[#991b1b]">{loadError}</p>}
                    {!loading && !loadError && CATEGORIES.length === 0 && <p className="text-xs text-on-surface-variant">No categories or expense data recorded yet.</p>}
                    {CATEGORIES.map((c) => (
                      <button
                        key={c.id}
                        className={`p-2.5 rounded-2xl ${c.barBg} flex items-center justify-between transition-all hover:shadow-sm ${activeFilter === c.id ? "ring-2 ring-primary" : ""}`}
                        type="button"
                        onClick={() => focusCategory(c)}
                      >
                        <div className="flex items-center gap-2">
                          <span className={`w-3 h-3 rounded-full ${c.dot}`} />
                          <span className={`font-semibold text-sm ${c.text}`}>
                            {c.full} ({c.pct.toFixed(1)}%)
                          </span>
                        </div>
                        <span className={`font-numeric-balance-md text-sm ${c.text} font-bold`}>{loadError ? "Unavailable" : formatAmount(c.amount, 0)}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-on-surface-variant bg-surface-container-low/60 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 p-4 px-5 sm:px-6 rounded-b-3xl">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-primary">data_thresholding</span>
                    <span>Expense records analyzed: <strong className="text-on-surface">{expenseCount}</strong></span>
                  </div>
                  <span className="font-mono text-[12px] bg-surface-container-lowest px-2 py-0.5 rounded-md text-outline">Showing {currency} expenses only</span>
                </div>
              </div>

              {/* Health & Legend (5 cols) */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="bg-surface-container-lowest p-4 rounded-3xl shadow-sm flex items-center gap-4 relative overflow-hidden">
                  <div className="w-14 h-14 rounded-2xl bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant shrink-0">
                    <span className="material-symbols-outlined text-[32px]">task_alt</span>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-base text-on-surface">Categorized Expenses</span>
                      <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-caps text-[11px] uppercase">{categorizedCount} / {expenseCount}</span>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-0.5">Expenses assigned to a category other than the default “Other” category.</p>
                  </div>
                </div>

                <div className="bg-surface-container-lowest p-5 rounded-3xl shadow-sm flex flex-col justify-between gap-4 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-base text-on-surface">Monthly Category Budgets</h3>
                      <p className="text-xs text-on-surface-variant">Current-month outlay: {loadError ? "Unavailable" : formatAmount(monthOutlay, 0)} • {budgetedCategoryCount} budgeted categories</p>
                    </div>
                    <div className="flex items-center gap-1 bg-surface-container-low px-2 py-1 rounded-full text-on-surface-variant font-label-caps text-[11px]">
                      <span className="w-2 h-2 rounded-full bg-primary" />
                      <span>{budgetedCategoryCount ? "Active" : "No budgets"}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="w-full h-4 bg-surface-container-low rounded-full overflow-hidden flex p-0.5 shadow-inner">
                      <div
                        className={`h-full rounded-full ${totalMonthlyBudget && monthOutlay > totalMonthlyBudget ? "bg-[#dc2626]" : "bg-primary"}`}
                        style={{ width: `${totalMonthlyBudget ? Math.min((monthOutlay / totalMonthlyBudget) * 100, 100) : 0}%` }}
                        title="Current-month expenses against category budget limits"
                      />
                    </div>
                    <div className="flex justify-between items-center text-xs text-on-surface-variant px-1">
                      <span>Spent: {loadError ? "Unavailable" : formatAmount(monthOutlay, 0)}</span>
                      <span className="font-semibold text-primary">Budget: {totalMonthlyBudget ? formatAmount(totalMonthlyBudget, 0) : "Not set"}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="font-label-caps text-[11px] text-outline uppercase tracking-wider">Interactive Taxonomy Filter</span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        className={`px-3 py-1.5 rounded-full font-medium text-sm flex items-center gap-1.5 shadow-sm ${activeFilter === "all" ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"}`}
                        type="button"
                        onClick={() => {
                          setCenter(null);
                          setActiveFilter("all");
                        }}
                      >
                        <span>All ({CATEGORIES.length})</span>
                      </button>
                      {CATEGORIES.map((c) => (
                        <button
                          key={c.id}
                          className={`px-3 py-1.5 rounded-full font-medium text-sm flex items-center gap-1 transition-colors ${c.chip} ${activeFilter === c.id ? "ring-2 ring-primary" : ""}`}
                          type="button"
                          onClick={() => focusCategory(c)}
                        >
                          <span>{c.label}</span>
                          <span className="font-bold text-[11px]">{c.pct.toFixed(1)}%</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <button className="p-3.5 rounded-2xl bg-surface-container-low flex items-center justify-between text-left hover:bg-surface-container transition-colors disabled:opacity-50" type="button" disabled={!configurableCategories.length || loading || Boolean(loadError)} onClick={() => configurableCategories[0] && openSplitRuleEditor(configurableCategories[0])}>
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[24px] text-secondary">tune</span>
                      <div>
                        <span className="font-semibold text-sm text-on-surface">Auto-Allocation Quorum</span>
                        <p className="text-xs text-on-surface-variant">Set the default split behavior for a category.</p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-outline">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Bottom 3 Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Column A: Default Split Strategy */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-6 rounded-full bg-primary" />
                    <div>
                      <h3 className="font-bold text-base text-on-surface">Recorded Split Methods</h3>
                      <p className="text-xs text-on-surface-variant">Counts by split mode in recorded expenses</p>
                    </div>
                  </div>
                  <span className="font-label-caps text-[11px] bg-surface-container-high px-2 py-0.5 rounded-md text-on-surface-variant">Col A</span>
                </div>
                {STRATEGIES.map((s) => (
                  <div key={s.title} className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-xl ${s.iconCls} flex items-center justify-center shrink-0`}>
                          <span className="material-symbols-outlined text-[20px] leading-none">{s.icon}</span>
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-semibold text-sm text-on-surface leading-tight">{s.title}</h4>
                          <p className="text-xs text-on-surface-variant">{s.desc}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-[11px] font-bold shrink-0 ${s.badgeCls}`}>{s.badge}</span>
                    </div>
                    {s.rows && (
                      <div className="p-2.5 rounded-xl bg-surface-container-low text-xs text-on-surface-variant flex flex-col gap-1">
                        {s.rows.map((r) => (
                          <div key={r.k} className="flex justify-between gap-2">
                            <span className="min-w-0">{r.k}</span>
                            <span className={`font-semibold shrink-0 ${r.vCls}`}>{r.v}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {s.checks && (
                      <div className="p-2.5 rounded-xl bg-surface-container-low text-xs text-on-surface-variant flex flex-col gap-1">
                        {s.checks.map((c) => (
                          <div key={c} className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[16px] text-primary">check</span>
                            <span>{c}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {s.para && <p className="text-xs text-on-surface-variant">{s.para}</p>}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-outline font-label-caps text-[11px] uppercase">{s.footLeft}</span>
                      <button className="text-primary hover:text-on-primary-fixed-variant font-semibold text-sm flex items-center gap-1 disabled:opacity-50" type="button" disabled={!s.category.persisted || loading || Boolean(loadError)} onClick={() => openSplitRuleEditor(s.category)}>
                        <span>Customize Split Rule</span>
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Column B: Budget Guardrails */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-6 rounded-full bg-[#f97316]" />
                    <div>
                      <h3 className="font-bold text-base text-on-surface">Budget Status</h3>
                      <p className="text-xs text-on-surface-variant">Monthly spending compared with saved category budgets</p>
                    </div>
                  </div>
                  <span className="font-label-caps text-[11px] bg-surface-container-high px-2 py-0.5 rounded-md text-on-surface-variant">Col B</span>
                </div>
                {GUARDRAILS.map((g) => (
                  <div key={g.sub} className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-label-caps text-[11px] text-outline uppercase tracking-wider">{g.sub}</span>
                        <h4 className="font-semibold text-sm text-on-surface font-bold">{g.title}</h4>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 shrink-0 ${g.statusCls}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${g.dot || "bg-primary-container"}`} />
                        {g.lock && <span className="material-symbols-outlined text-[14px]">lock</span>}
                        {g.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className={`font-numeric-balance-lg text-xl ${g.amountCls} font-bold`}>{loadError ? "—" : formatAmount(g.spent, 0)}</span>
                      <span className="text-xs text-on-surface-variant">
                        Budget: <strong>{loadError || g.cap == null ? "Unavailable" : formatAmount(g.cap, 0)}</strong>
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-container-low rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${g.barCls}`} style={{ width: `${g.pct}%` }} />
                    </div>
                    <div className="text-xs text-on-surface-variant flex items-center justify-between gap-2">
                      <span className="min-w-0">{g.note}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          className="text-primary font-semibold hover:underline disabled:opacity-50"
                          type="button"
                          disabled={loading || Boolean(loadError) || !g.category.persisted}
                          onClick={() => openBudgetEditor(g.category)}
                        >
                          {g.cap == null ? "Set budget" : "Edit budget"}
                        </button>
                        {g.cap != null && (
                          <button
                            className="text-on-surface-variant font-semibold hover:underline disabled:opacity-50"
                            type="button"
                            disabled={loading || Boolean(loadError) || !g.category.persisted}
                            onClick={() => removeBudget(g.categoryId)}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <div className="bg-secondary-fixed/50 p-4 rounded-2xl flex flex-col gap-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#25d366] text-white flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">chat</span>
                      </div>
                      <span className="font-semibold text-sm text-on-surface font-bold">Notification Thresholds</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[11px] font-bold">Unavailable</span>
                  </div>
                  <p className="text-xs text-on-surface-variant">No notification channel or category threshold settings are available.</p>
                </div>
              </div>

              {/* Column C: OCR Matcher & Registry */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-6 rounded-full bg-secondary" />
                    <div>
                      <h3 className="font-bold text-base text-on-surface">Merchant Rules &amp; Records</h3>
                      <p className="text-xs text-on-surface-variant">Saved keyword mappings and recorded merchants</p>
                    </div>
                  </div>
                  <span className="font-label-caps text-[11px] bg-surface-container-high px-2 py-0.5 rounded-md text-on-surface-variant">Col C</span>
                </div>
                <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm flex flex-col gap-3">
                  <span className="font-label-caps text-[11px] text-outline uppercase tracking-wider">Recorded Merchants</span>
                  {!loading && loadError && <p className="text-xs text-[#991b1b]">{loadError}</p>}
                  {!loading && !loadError && MERCHANTS.length === 0 && <p className="text-xs text-on-surface-variant">No merchant names are recorded in expenses.</p>}
                  {MERCHANTS.map((m) => (
                    <div key={m.name} className="p-2.5 rounded-xl bg-surface-container-low flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`material-symbols-outlined text-[18px] ${m.iconCls} shrink-0`}>{m.icon}</span>
                        <div className="min-w-0">
                          <span className="font-mono text-[13px] font-semibold text-on-surface block truncate">{m.name}</span>
                          <span className="text-[11px] text-outline block truncate">{m.kw}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="material-symbols-outlined text-[14px] text-outline">arrow_forward</span>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${m.pill}`}>{m.cat}</span>
                      </div>
                    </div>
                  ))}
                  <span className="font-label-caps text-[11px] text-outline uppercase tracking-wider">Saved Keyword Rules</span>
                  {!loading && !loadError && merchantRuleRecords.length === 0 && (
                    <p className="text-xs text-on-surface-variant">No merchant category rules saved.</p>
                  )}
                  {merchantRuleRecords.map((rule) => {
                    const categoryId = getReferenceId(rule.categoryId);
                    const ruleCategory = rule.categoryId?.name || categoryRecords.find((category) => category._id === categoryId)?.name || "Category unavailable";
                    return (
                      <div key={rule._id} className="p-2.5 rounded-xl bg-surface-container-low flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-mono text-[13px] font-semibold text-on-surface block truncate">{rule.keyword}</span>
                          <span className="text-[11px] text-outline block truncate">Assign to {ruleCategory}</span>
                        </div>
                        <button
                          className="material-symbols-outlined text-[18px] text-on-surface-variant hover:text-[#dc2626]"
                          type="button"
                          aria-label={`Remove rule for ${rule.keyword}`}
                          onClick={() => removeMerchantRule(rule._id)}
                        >
                          delete
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-on-surface font-bold">Test Merchant Rule</span>
                    <span className="material-symbols-outlined text-secondary text-[20px]">smart_toy</span>
                  </div>
                  <div className="relative">
                    <input
                      className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl text-on-surface placeholder:text-outline text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-20"
                      placeholder="Enter a merchant name to test saved rules"
                      type="text"
                      value={merchantQuery}
                      onChange={(e) => setMerchantQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && runMatch()}
                    />
                    <button className="absolute right-1.5 top-1.5 bottom-1.5 px-3 rounded-lg bg-surface-container-lowest text-primary font-bold text-[12px] shadow-sm hover:bg-surface-container" type="button" onClick={runMatch}>
                      Search
                    </button>
                  </div>
                  <div className={`p-3 rounded-xl flex items-center justify-between gap-2 ${matchResult.bg}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="material-symbols-outlined text-[18px] shrink-0" style={{ color: matchResult.color }}>
                        {matchResult.icon}
                      </span>
                      <span className="text-sm font-semibold truncate" style={{ color: matchResult.color }}>
                        Category: {matchResult.label}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] bg-surface-container-lowest px-2 py-0.5 rounded font-bold shrink-0" style={{ color: matchResult.color }}>
                      {matchResult.detail}
                    </span>
                  </div>
                  <button
                    className="w-full py-2.5 rounded-xl border border-dashed border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary font-semibold text-sm transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                    type="button"
                    disabled={!configurableCategories.length || loading || Boolean(loadError)}
                    onClick={openMerchantRuleEditor}
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                    <span>Add Merchant Rule</span>
                  </button>
                </div>
                <div className="p-3.5 rounded-2xl bg-surface-container-low/70 flex items-center justify-between text-xs text-on-surface-variant">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-primary">security</span>
                    <span>Rule audit data:</span>
                  </div>
                  <span className="font-mono text-[11px] text-outline">Not available</span>
                </div>
              </div>
            </div>

            {/* 4. Venue Footprint */}
            <div className="bg-surface-container-lowest p-5 sm:p-6 rounded-3xl shadow-sm flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="flex flex-col gap-2 max-w-xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-caps text-[11px] uppercase font-bold">Spatial Footprint</span>
                  <span className="text-on-surface-variant text-sm">Location records unavailable</span>
                </div>
                <h3 className="font-bold text-base text-on-surface">Category Venue Distribution</h3>
                <p className="text-sm text-on-surface-variant">Expense records do not include location data for venue distribution.</p>
              </div>
              <div className="w-full lg:w-96 h-36 rounded-2xl overflow-hidden shadow-inner relative group bg-gradient-to-br from-[#cfe9ff] via-[#e6f4ff] to-[#eafff5] shrink-0">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[56px] text-[#0284c7]/60">landscape</span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-transparent to-transparent flex items-end p-3">
                  <div className="flex items-center justify-between w-full text-inverse-on-surface">
                    <span className="font-semibold text-sm font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[18px] text-primary-fixed">pin_drop</span>
                      No location records
                    </span>
                    <span className="font-label-caps text-[11px] uppercase bg-primary/80 px-2 py-0.5 rounded">0 geotags</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Category Settings Modal */}
        {modalCat && (
          <div className="fixed inset-0 z-50 bg-on-background/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && setModalCat(null)}>
            <div
              className="bg-surface-container-lowest rounded-[28px] max-w-lg w-full p-6 sm:p-7 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto border border-white/80"
              role="dialog"
              aria-modal="true"
              aria-labelledby="category-settings-title"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px]">{modalType === "category" ? "category" : "tune"}</span>
                  </div>
                  <div>
                    <h3 id="category-settings-title" className="font-bold text-base text-on-surface">
                      {modalType === "category" ? "Create Category" : modalType === "budget" ? `Budget: ${modalCat}` : modalType === "merchantRule" ? "Add Merchant Rule" : `Split Rule: ${modalCat}`}
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      {modalType === "budget"
                        ? `Monthly limit for ${currentMonth()} in ${currency}.`
                        : modalType === "category"
                          ? "Give it a name, an icon, and a soft accent color."
                          : "Changes are saved to your account."}
                    </p>
                  </div>
                </div>
                <button className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors" type="button" aria-label="Close dialog" onClick={() => setModalCat(null)}>
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
              <div className="flex flex-col gap-5">
                {modalType === "category" && (
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-semibold text-on-surface" htmlFor="category-name">Category name</label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline" aria-hidden="true">sell</span>
                        <input
                          id="category-name"
                          className="w-full bg-surface-container-low/70 border border-slate-200 px-11 py-3 rounded-2xl text-sm text-on-surface placeholder:text-outline transition focus:outline-none focus:border-primary/50 focus:bg-white focus:ring-4 focus:ring-primary/10"
                          maxLength={50}
                          value={categoryName}
                          onChange={(event) => setCategoryName(event.target.value)}
                          onFocus={() => setIconPickerOpen(false)}
                          placeholder="e.g. Pet care"
                          autoFocus
                          required
                          disabled={saving}
                          aria-describedby="category-name-help"
                        />
                      </div>
                      <p id="category-name-help" className="text-xs text-on-surface-variant">Use a short name that is easy to recognize.</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-semibold text-on-surface" htmlFor="category-icon-picker">Category icon</label>
                      <div className="relative" ref={iconPickerRef}>
                        <button
                          id="category-icon-picker"
                          ref={iconPickerButtonRef}
                          type="button"
                          aria-haspopup="listbox"
                          aria-expanded={iconPickerOpen}
                          aria-controls="category-icon-options"
                          disabled={saving}
                          onClick={() => {
                            setCategoryIconSearch("");
                            setIconPickerOpen((open) => !open);
                          }}
                          onKeyDown={(event) => {
                            if (event.key === "Escape") setIconPickerOpen(false);
                          }}
                          className="w-full flex items-center justify-between gap-3 bg-surface-container-low/70 border border-slate-200 px-3 py-2.5 rounded-2xl text-left transition hover:bg-white hover:border-slate-300 focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 disabled:opacity-60"
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 shrink-0" style={{ backgroundColor: categoryColor }}>
                              <span className="material-symbols-outlined text-[21px]">{selectedCategoryIcon.icon}</span>
                            </span>
                            <span className="min-w-0">
                              <span className="block text-sm font-semibold text-on-surface">{selectedCategoryIcon.name}</span>
                              <span className="block text-xs text-on-surface-variant truncate">{selectedCategoryIcon.description}</span>
                            </span>
                          </span>
                          <span className={`material-symbols-outlined text-[20px] text-outline transition-transform ${iconPickerOpen ? "rotate-180" : ""}`}>
                            expand_more
                          </span>
                        </button>
                        {iconPickerOpen && (
                          <div
                            onKeyDown={(event) => {
                              if (event.key === "Escape") {
                                setIconPickerOpen(false);
                                iconPickerButtonRef.current?.focus();
                              }
                            }}
                            className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                          >
                            <div className="border-b border-slate-100 bg-white p-2">
                              <div className="relative">
                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-outline" aria-hidden="true">search</span>
                                <input
                                  type="search"
                                  aria-label="Search category icons"
                                  placeholder="Search icons"
                                  value={categoryIconSearch}
                                  onChange={(event) => setCategoryIconSearch(event.target.value)}
                                  className="w-full rounded-xl bg-surface-container-low/70 py-2 pl-9 pr-3 text-xs text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                              </div>
                            </div>
                            <div
                              id="category-icon-options"
                              role="listbox"
                              aria-label="Choose a category icon"
                              className="grid max-h-56 grid-cols-2 gap-1 overflow-y-auto p-2"
                            >
                              {filteredCategoryIcons.map((option) => {
                                const selected = categoryIcon === option.icon;
                                return (
                                  <button
                                    key={option.icon}
                                    type="button"
                                    role="option"
                                    aria-selected={selected}
                                    onClick={() => {
                                      setCategoryIcon(option.icon);
                                      setIconPickerOpen(false);
                                      setCategoryIconSearch("");
                                      iconPickerButtonRef.current?.focus();
                                    }}
                                    className={`flex min-w-0 items-center gap-2 rounded-xl p-2 text-left transition-colors ${selected ? "bg-primary-fixed/40 ring-1 ring-primary/20" : "hover:bg-surface-container-low"}`}
                                  >
                                    <span className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-700 shrink-0" style={{ backgroundColor: categoryColor }}>
                                      <span className="material-symbols-outlined text-[19px]">{option.icon}</span>
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="block truncate text-xs font-semibold text-on-surface">{option.name}</span>
                                      <span className="block truncate text-[10px] text-on-surface-variant">{option.description}</span>
                                    </span>
                                    {selected && <span className="material-symbols-outlined text-[16px] text-primary">check</span>}
                                  </button>
                                );
                              })}
                            </div>
                            {!filteredCategoryIcons.length && (
                              <p className="px-4 pb-4 text-center text-xs text-on-surface-variant" role="status">
                                No icons match "{categoryIconSearch}".
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-on-surface-variant">Pick an icon that makes the category easy to spot.</p>
                    </div>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-on-surface">Pastel color</p>
                          <p className="text-xs text-on-surface-variant">Choose a soft color for this category.</p>
                        </div>
                        <div className="flex items-center gap-2 rounded-full bg-surface-container-low px-2.5 py-1.5">
                          <span className="w-3 h-3 rounded-full ring-1 ring-black/10" style={{ backgroundColor: categoryColor }} />
                          <span className="text-xs font-medium text-on-surface-variant">
                            {CATEGORY_COLOR_OPTIONS.find((option) => option.value === categoryColor)?.name || "Pastel"}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-5 sm:grid-cols-10 gap-3 justify-items-center rounded-2xl bg-surface-container-low/60 p-4">
                        {CATEGORY_COLOR_OPTIONS.map((option) => {
                          const selected = categoryColor === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              aria-label={`Select ${option.name} pastel`}
                              aria-pressed={selected}
                              title={option.name}
                              onClick={() => setCategoryColor(option.value)}
                              className={`w-9 h-9 rounded-full border-2 border-white shadow-sm transition duration-150 hover:scale-110 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${selected ? "ring-2 ring-primary ring-offset-2 scale-105" : "ring-1 ring-slate-200"}`}
                              style={{ backgroundColor: option.value }}
                            >
                              {selected && <span className="material-symbols-outlined text-[18px] leading-none text-slate-700">check</span>}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-700" style={{ backgroundColor: categoryColor }}>
                          <span className="material-symbols-outlined text-[20px]">{selectedCategoryIcon.icon}</span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-wide text-outline">Preview · {selectedCategoryIcon.name}</p>
                          <p className="text-sm font-semibold text-on-surface truncate">{categoryName.trim() || "Your category"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {modalType === "budget" && (
                  <>
                    <label className="text-sm font-semibold text-on-surface" htmlFor="monthly-budget">Monthly budget ({currency})</label>
                    <input id="monthly-budget" className={MODAL_CONTROL_CLASS} type="number" min="0.01" step="0.01" value={budgetLimit} onChange={(event) => setBudgetLimit(event.target.value)} placeholder="0.00" autoFocus disabled={saving} />
                  </>
                )}
                {modalType === "splitRule" && (
                  <>
                    <label className="text-sm font-semibold text-on-surface" htmlFor="split-category">Category</label>
                    <select
                      id="split-category"
                      className={`${MODAL_CONTROL_CLASS} pr-10`}
                      value={ruleCategoryId}
                      disabled={saving}
                      onChange={(event) => {
                        const selected = CATEGORIES.find((category) => category.id === event.target.value);
                        const rule = splitRulesByCategory.get(event.target.value);
                        setRuleCategoryId(event.target.value);
                        setModalCat(selected?.full || "Category");
                        setSplitMode(rule?.splitMode || "equal");
                        setAllowOptOut(rule?.allowOptOut ?? true);
                      }}
                    >
                      {configurableCategories.map((category) => <option key={category.id} value={category.id}>{category.full}</option>)}
                    </select>
                    <span className="text-sm font-semibold text-on-surface">Default split method</span>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "equal", icon: "balance" },
                        { id: "weighted", icon: "equalizer" },
                        { id: "itemized", icon: "receipt_long" },
                        { id: "percentage", icon: "percent" },
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          className={`py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${splitMode === mode.id ? "bg-primary text-on-primary shadow-sm" : "bg-surface-container-low text-on-surface hover:bg-surface-container"}`}
                          type="button"
                          onClick={() => setSplitMode(mode.id)}
                        >
                          <span className="material-symbols-outlined text-[18px]">{mode.icon}</span>
                          {SPLIT_MODE_LABELS[mode.id]}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low">
                      <span className="text-sm text-on-surface">Allow participant opt-outs</span>
                      <button
                        aria-label="Toggle participant opt-outs"
                        aria-pressed={allowOptOut}
                        className={`relative w-10 h-6 rounded-full transition-colors shrink-0 ${allowOptOut ? "bg-primary" : "bg-surface-container-highest"}`}
                        type="button"
                        onClick={() => setAllowOptOut((value) => !value)}
                      >
                        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${allowOptOut ? "translate-x-[18px]" : "translate-x-0.5"}`} />
                      </button>
                    </div>
                  </>
                )}
                {modalType === "merchantRule" && (
                  <>
                    <label className="text-sm font-semibold text-on-surface" htmlFor="merchant-keyword">Merchant keyword</label>
                    <input id="merchant-keyword" className={MODAL_CONTROL_CLASS} maxLength={100} value={merchantKeyword} onChange={(event) => setMerchantKeyword(event.target.value)} placeholder="e.g. whole foods" autoFocus disabled={saving} />
                    <label className="text-sm font-semibold text-on-surface" htmlFor="merchant-category">Assign category</label>
                    <select id="merchant-category" className={`${MODAL_CONTROL_CLASS} pr-10`} value={merchantCategoryId} onChange={(event) => setMerchantCategoryId(event.target.value)} disabled={saving}>
                      {configurableCategories.map((category) => <option key={category.id} value={category.id}>{category.full}</option>)}
                    </select>
                  </>
                )}
                {modalError && <p className="text-sm text-[#991b1b]" role="alert">{modalError}</p>}
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button className="px-4 py-2.5 rounded-xl bg-surface-container-low text-on-surface-variant font-semibold text-sm hover:bg-surface-container transition-colors disabled:opacity-60" type="button" disabled={saving} onClick={() => setModalCat(null)}>
                  Cancel
                </button>
                <button
                  className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:bg-primary-container shadow-md transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:opacity-60 disabled:hover:translate-y-0 inline-flex items-center gap-2"
                  type="button"
                  onClick={saveModal}
                  disabled={saving || (modalType === "category" && !categoryName.trim()) || (!configurableCategories.length && ["budget", "splitRule", "merchantRule"].includes(modalType))}
                >
                  <span className="material-symbols-outlined text-[18px]">{saving ? "progress_activity" : modalType === "category" ? "add" : "check"}</span>
                  {saving ? modalType === "category" ? "Creating..." : "Saving..." : modalType === "category" ? "Create Category" : modalType === "budget" ? "Save Budget" : modalType === "merchantRule" ? "Save Rule" : "Save Split Rule"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50">
            <div className="flex items-center gap-3 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl max-w-[90vw]">
              <span className="material-symbols-outlined text-primary-fixed text-[20px] shrink-0">{toast.icon}</span>
              <span className="font-medium text-[13px]">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}