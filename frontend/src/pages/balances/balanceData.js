import { dashboardService, groupService } from "../../services";

export async function loadBalanceSnapshot() {
  const overview = await dashboardService.overview();
  const [groups, graphPlan] = await Promise.all([
    dashboardService.tabs(),
    dashboardService.graphPlan(),
  ]);
  const settlements = await Promise.all(
    groups.map(async (group) => {
      try {
        return { groupId: group.id, records: await groupService.settlements(group.id) };
      } catch {
        // One failing group must not blank the whole balances page.
        return { groupId: group.id, records: [] };
      }
    })
  );
  return { overview, groups, transfers: graphPlan.transfers || [], settlements };
}

export function getCurrentUserTransfers(transfers, userId) {
  const currentUserId = String(userId || "");
  return transfers.flatMap((transfer) => {
    const fromId = String(transfer.from?.id || "");
    const toId = String(transfer.to?.id || "");
    const isOutgoing = fromId === currentUserId;
    const isIncoming = toId === currentUserId;
    if (!isOutgoing && !isIncoming) return [];
    const peer = isOutgoing ? transfer.to : transfer.from;
    return [{
      id: `${transfer.groupId}:${peer.id}:${isOutgoing ? "owe" : "owed"}`,
      groupId: transfer.groupId,
      groupName: transfer.groupName || "Group",
      currency: transfer.currency || "INR",
      peerId: String(peer.id),
      name: peer.name || "Group member",
      avatarEmoji: peer.avatarEmoji || "",
      amount: Number(transfer.amount) || 0,
      dir: isOutgoing ? "owe" : "owed",
      fromUser: fromId,
      toUser: toId,
    }];
  });
}

export const formatBalanceMoney = (minorUnits, currency = "INR") =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((Number(minorUnits) || 0) / 100);

export const sumBalanceAmountsByCurrency = (items) => {
  const totals = new Map();
  items.forEach(({ amount, currency }) => {
    totals.set(currency || "INR", (totals.get(currency || "INR") || 0) + (Number(amount) || 0));
  });
  return [...totals.entries()]
    .map(([currency, amount]) => ({ currency, amount }))
    .sort((a, b) => a.currency.localeCompare(b.currency));
};

export const formatBalanceTotals = (totals) =>
  totals
    .filter((item) => item.amount > 0)
    .map((item) => `${item.currency} ${formatBalanceMoney(item.amount, item.currency)}`)
    .join(" · ") || formatBalanceMoney(0, "INR");

export const getBalanceInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase() || "?";
