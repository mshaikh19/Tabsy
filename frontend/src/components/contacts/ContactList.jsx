import { useMemo, useState } from "react";
import ContactCard from "./ContactCard";

export default function ContactList({
  contacts,
  onSelect,
  selectedContacts,
  searchQuery = "",
  filter = "all",
  loading = false,
  emptyMessage = "No contacts found",
  compact = false,
  showSelect = true,
}) {
  const [sortBy, setSortBy] = useState("name");

  const filteredContacts = useMemo(() => {
    let list = contacts;

    if (filter === "registered") {
      list = list.filter((c) => c.status === "registered");
    } else if (filter === "not_registered") {
      list = list.filter((c) => c.status === "not_registered");
    } else if (filter === "with_email") {
      list = list.filter((c) => c.contact?.emails?.length > 0);
    } else if (filter === "with_phone") {
      list = list.filter((c) => c.contact?.phones?.length > 0);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter((c) => {
        const contact = c.contact || c;
        const name = contact.name?.toLowerCase() || "";
        const emails = contact.emails?.join(" ").toLowerCase() || "";
        const phones = contact.phones?.join(" ").toLowerCase() || "";
        return name.includes(q) || emails.includes(q) || phones.includes(q);
      });
    }

    list = [...list].sort((a, b) => {
      const contactA = a.contact || a;
      const contactB = b.contact || b;

      if (sortBy === "name") {
        return (contactA.name || "").localeCompare(contactB.name || "");
      }
      if (sortBy === "status") {
        if (a.status !== b.status) return a.status === "registered" ? -1 : 1;
        return (contactA.name || "").localeCompare(contactB.name || "");
      }
      return 0;
    });

    return list;
  }, [contacts, filter, searchQuery, sortBy]);

  const selectedCount = selectedContacts.size;

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="p-4 rounded-2xl bg-surface-container-low/60 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-high" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 bg-surface-container-high rounded" />
                <div className="h-3 w-1/2 bg-surface-container-high rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (filteredContacts.length === 0) {
    return (
      <div className="text-center py-8 text-outline">
        <span className="material-symbols-outlined text-[32px] block mb-2 text-outline-variant">contacts</span>
        <p>{emptyMessage}</p>
        {searchQuery && <p className="text-sm mt-1">Try adjusting your search or filter</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 mb-2">
        <div className="flex items-center gap-2">
          <span className="font-label-caps text-[11px] uppercase tracking-wider text-outline">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-2 py-1.5 rounded-lg bg-surface-container-low text-on-surface text-xs border border-surface-container-high focus:outline-none focus:border-primary"
          >
            <option value="name">Name (A-Z)</option>
            <option value="status">Status (Registered first)</option>
          </select>
        </div>
        <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl text-[11px]">
          {[
            { id: "all", label: "All" },
            { id: "registered", label: "On Tabsy" },
            { id: "not_registered", label: "Not on Tabsy" },
            { id: "with_email", label: "Has Email" },
            { id: "with_phone", label: "Has Phone" },
          ].map((f) => (
            <button
              key={f.id}
              className={`px-2.5 py-1 rounded-lg transition-colors ${filter === f.id ? "bg-surface-container-lowest text-on-surface font-semibold" : "text-outline hover:text-on-surface"}`}
              type="button"
              onClick={() => {
                // Filter logic would go here
              }}
            >
              {f.label} ({filteredContacts.filter((c) => {
                if (f.id === "all") return true;
                if (f.id === "registered") return c.status === "registered";
                if (f.id === "not_registered") return c.status === "not_registered";
                if (f.id === "with_email") return (c.contact || c).emails?.length > 0;
                if (f.id === "with_phone") return (c.contact || c).phones?.length > 0;
                return false;
              }).length})
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
        {filteredContacts.map((item, idx) => (
          <ContactCard
            key={item.contact?.resourceName || item.contact?._id || idx}
            contact={item.contact || item}
            status={item.status}
            matchedUser={item.matchedUser}
            isSelected={selectedContacts.has(item.contact?.resourceName || item.contact?._id || idx)}
            onSelect={onSelect}
            showSelect={showSelect}
            compact={compact}
          />
        ))}
      </div>

      {selectedCount > 0 && (
        <div className="pt-3 border-t border-surface-container flex items-center justify-between">
          <span className="font-body-sm text-body-sm text-outline">
            {selectedCount} contact{selectedCount !== 1 ? "s" : ""} selected
          </span>
        </div>
      )}
    </div>
  );
}