import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { loadBalanceSnapshot } from "../pages/balances/balanceData";

const getId = (value) =>
  String(typeof value === "object" ? value?._id || value?.id || "" : value || "");

export function usePendingSettlementCount() {
  const { user } = useAuth();
  const userId = String(user?._id || user?.id || "");
  const [count, setCount] = useState(0);

  useEffect(() => {
    let mounted = true;
    if (!userId) {
      setCount(0);
      return undefined;
    }
    loadBalanceSnapshot()
      .then((snapshot) => {
        if (!mounted) return;
        let open = 0;
        snapshot.settlements.forEach((entry) => {
          (entry.records || []).forEach((record) => {
            if (record.status === "paid") return;
            const fromId = getId(record.fromUser);
            const toId = getId(record.toUser);
            if (fromId === userId || toId === userId) open += 1;
          });
        });
        setCount(open);
      })
      .catch(() => {
        if (mounted) setCount(0);
      });
    return () => {
      mounted = false;
    };
  }, [userId]);

  return count;
}