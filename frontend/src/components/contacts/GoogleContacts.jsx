import { useState, useEffect } from "react";
import { contactsService } from "../../services/contactsService";
import ContactList from "./ContactList";

export default function GoogleContacts({ onContactsSelected, onClose }) {
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [error, setError] = useState(null);
  const [selectedContacts, setSelectedContacts] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const status = await contactsService.googleStatus();
      setConnected(status.connected);
      if (status.connected) {
        loadContacts();
      }
    } catch (err) {
      console.error("Failed to check Google connection:", err);
    }
  };

  const loadContacts = async () => {
    setLoading(true);
    setError(null);
    try {
      const googleContacts = await contactsService.googleList();
      const matched = await contactsService.matchContacts(googleContacts);
      setContacts(matched.results);
    } catch (err) {
      setError(err.message || "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      const authUrl = await contactsService.googleAuth();
      window.location.href = authUrl;
    } catch (err) {
      setError(err.message || "Failed to start Google authorization");
    }
  };

  const handleDisconnect = async () => {
    try {
      await contactsService.googleDisconnect();
      setConnected(false);
      setContacts([]);
      setSelectedContacts(new Set());
    } catch (err) {
      setError(err.message || "Failed to disconnect");
    }
  };

  const handleSelect = (contact, isSelected) => {
    const key = contact.resourceName || contact._id;
    setSelectedContacts((prev) => {
      const next = new Set(prev);
      if (isSelected) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const handleAddSelected = () => {
    const selected = contacts.filter((c) =>
      selectedContacts.has(c.contact?.resourceName || c.contact?._id)
    );
    onContactsSelected?.(selected);
    if (onClose) onClose();
  };

  const handleSelectAll = () => {
    if (selectedContacts.size === contacts.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(contacts.map((c) => c.contact?.resourceName || c.contact?._id)));
    }
  };

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 rounded-2xl bg-primary-fixed/30 flex items-center justify-center mb-4">
          <span className="material-symbols-outlined text-[32px] text-primary">cloud_sync</span>
        </div>
        <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-2">Connect Google Contacts</h3>
        <p className="text-outline text-sm mb-6 max-w-xs">
          Import your Google Contacts to find friends already on Tabsy and invite others.
        </p>
        <button
          className="px-6 py-3 rounded-xl bg-primary text-on-primary font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm flex items-center gap-2"
          onClick={handleConnect}
          disabled={loading}
        >
          <span className="material-symbols-outlined text-[20px]">g_translate</span>
          Connect Google Account
        </button>
        {error && <p className="mt-3 text-sm text-tertiary">{error}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-fixed/30 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[22px]">cloud_sync</span>
          </div>
          <div>
            <p className="font-title-md font-bold text-on-surface">Google Contacts Connected</p>
            <p className="text-sm text-outline">{contacts.length} contacts loaded</p>
          </div>
        </div>
        <button
          className="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-outline hover:text-tertiary hover:bg-tertiary-fixed/20 text-sm font-medium transition-colors"
          onClick={handleDisconnect}
        >
          Disconnect
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <ContactList
          contacts={contacts}
          onSelect={handleSelect}
          selectedContacts={selectedContacts}
          searchQuery={searchQuery}
          filter={filter}
          loading={loading}
          emptyMessage="No Google contacts found"
          showSelect={true}
        />
      </div>

      {selectedContacts.size > 0 && (
        <div className="p-3 rounded-xl bg-primary-fixed/20 border border-primary-container/30 flex items-center justify-between">
          <span className="font-body-sm text-primary font-medium">
            {selectedContacts.size} contact{selectedContacts.size !== 1 ? "s" : ""} selected
          </span>
          <button
            className="px-4 py-2 rounded-xl bg-primary text-on-primary font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors"
            onClick={handleAddSelected}
          >
            Add Selected Friends
          </button>
        </div>
      )}
    </div>
  );
}