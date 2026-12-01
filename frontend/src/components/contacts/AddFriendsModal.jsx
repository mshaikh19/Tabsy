import { useState, useRef, useEffect } from "react";
import { contactsService } from "../../services/contactsService";
import { friendService } from "../../services";
import ImportContacts from "./ImportContacts";
import ContactList from "./ContactList";

export default function AddFriendsModal({ isOpen, onClose, onFriendsAdded }) {
  const [step, setStep] = useState("import"); // import, review, confirm
  const [importedContacts, setImportedContacts] = useState([]);
  const [selectedForInvite, setSelectedForInvite] = useState(new Set());
  const [inviting, setInviting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const modalRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setStep("import");
      setImportedContacts([]);
      setSelectedForInvite(new Set());
      modalRef.current?.focus();
    }
  }, [isOpen]);

  const handleImportComplete = (contacts) => {
    const newContacts = contacts.filter(
      (c) => !importedContacts.some((existing) => existing.contact?.resourceName === c.contact?.resourceName)
    );
    setImportedContacts((prev) => [...prev, ...newContacts]);
    setStep("review");
  };

  const handleSelectForInvite = (contact, isSelected) => {
    const key = contact.contact?.resourceName || contact.contact?._id;
    setSelectedForInvite((prev) => {
      const next = new Set(prev);
      if (isSelected) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const handleSelectAllForInvite = () => {
    if (selectedForInvite.size === importedContacts.length) {
      setSelectedForInvite(new Set());
    } else {
      setSelectedForInvite(new Set(importedContacts.map((c) => c.contact?.resourceName || c.contact?._id)));
    }
  };

  const handleSendInvites = async () => {
    const toInvite = importedContacts.filter((c) =>
      selectedForInvite.has(c.contact?.resourceName || c.contact?._id)
    );

    if (toInvite.length === 0) return;

    setInviting(true);
    try {
      const contactIds = toInvite.map((c) => c.contact?.resourceName || c.contact?._id).filter(Boolean);
      await contactsService.inviteContacts(contactIds, "link");
      onFriendsAdded?.(toInvite.length);
      if (onClose) onClose();
    } catch (err) {
      console.error("Invite error:", err);
      alert("Failed to send some invitations");
    } finally {
      setInviting(false);
    }
  };

  const handleAddFriends = async () => {
    const toAdd = importedContacts.filter((c) =>
      c.status === "registered" && selectedForInvite.has(c.contact?.resourceName || c.contact?._id)
    );

    if (toAdd.length === 0) return;

    setInviting(true);
    try {
      for (const contact of toAdd) {
        try {
          await friendService.send({ recipientId: contact.matchedUser.id });
        } catch (err) {
          console.error("Failed to add friend:", contact.matchedUser.name, err);
        }
      }
      onFriendsAdded?.(toAdd.length);
      if (onClose) onClose();
    } catch (err) {
      console.error("Add friends error:", err);
    } finally {
      setInviting(false);
    }
  };

  const filteredContacts = importedContacts.filter((c) => {
    if (filter === "registered") return c.status === "registered";
    if (filter === "not_registered") return c.status === "not_registered";
    return true;
  }).filter((c) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const contact = c.contact || c;
    return (
      contact.name?.toLowerCase().includes(q) ||
      contact.emails?.some((e) => e.toLowerCase().includes(q)) ||
      contact.phones?.some((p) => p.includes(q))
    );
  });

  const registeredCount = importedContacts.filter((c) => c.status === "registered").length;
  const notRegisteredCount = importedContacts.filter((c) => c.status === "not_registered").length;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/30 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        ref={modalRef}
        className="bg-surface-container-lowest rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-xl border border-surface-container"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-surface-container sticky top-0 bg-surface-container-lowest/95 backdrop-blur-sm rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary-fixed/30 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[22px]">group_add</span>
            </div>
            <div>
              <h2 id="modal-title" className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Add Friends
              </h2>
              <p className="text-xs text-outline">Step {step === "import" ? "1" : step === "review" ? "2" : "3"} of 3</p>
            </div>
          </div>
          <button
            className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-outline hover:text-on-surface transition-colors"
            onClick={onClose}
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Progress Indicator */}
        <div className="px-4 py-3 border-b border-surface-container bg-surface-container-low/50">
          <div className="flex items-center justify-between">
            {["import", "review", "confirm"].map((s, idx) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  (step === "import" && idx <= 0) || (step === "review" && idx <= 1) || (step === "confirm" && idx <= 2)
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container-high text-on-surface-variant"
                }`}>
                  {idx + 1}
                </div>
                <span className={`hidden sm:block font-label-caps text-[10px] uppercase tracking-wider ${
                  (step === "import" && idx <= 0) || (step === "review" && idx <= 1) || (step === "confirm" && idx <= 2)
                    ? "text-primary font-bold"
                    : "text-outline"
                }`}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </span>
                {idx < 2 && (
                  <div className={`w-16 h-0.5 rounded mx-2 transition-colors ${
                    (step === "review" && idx === 0) || (step === "confirm")
                      ? "bg-primary"
                      : "bg-surface-container-high"
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {step === "import" && (
            <ImportContacts
              onContactsImported={handleImportComplete}
              onClose={onClose}
            />
          )}

          {step === "review" && (
            <div className="flex flex-col h-full">
              {importedContacts.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-center p-8">
                  <span className="material-symbols-outlined text-[40px] text-outline mb-3">contacts</span>
                  <p className="text-outline">No contacts imported yet</p>
                  <button
                    className="mt-4 px-4 py-2 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container hover:text-on-primary-container"
                    onClick={() => setStep("import")}
                  >
                    Go Back to Import
                  </button>
                </div>
              ) : (
                <>
                  <div className="p-4 border-b border-surface-container">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-title-md font-bold text-on-surface">Review Contacts</span>
                        <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-[10px] font-bold">
                          {importedContacts.length} Total
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-[10px] font-bold">
                          {registeredCount} On Tabsy
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant text-[10px] font-bold">
                          {notRegisteredCount} Not on Tabsy
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Search contacts..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="px-3 py-1.5 rounded-xl bg-surface-container-low text-on-surface text-sm border border-transparent focus:border-outline-variant focus:bg-surface-container-lowest focus:outline-none transition-all w-48"
                        />
                        <select
                          value={filter}
                          onChange={(e) => setFilter(e.target.value)}
                          className="px-2 py-1.5 rounded-xl bg-surface-container-low text-on-surface text-xs border border-surface-container-high focus:outline-none"
                        >
                          <option value="all">All</option>
                          <option value="registered">On Tabsy</option>
                          <option value="not_registered">Not on Tabsy</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4">
                    <ContactList
                      contacts={importedContacts}
                      onSelect={handleSelectForInvite}
                      selectedContacts={selectedForInvite}
                      searchQuery={searchQuery}
                      filter={filter}
                      emptyMessage="No contacts match your filters"
                      showSelect={true}
                    />
                  </div>

                  {selectedForInvite.size > 0 && (
                    <div className="p-4 border-t border-surface-container bg-surface-container-low/50">
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                        <span className="font-body-sm text-on-surface">
                          {selectedForInvite.size} contact{selectedForInvite.size !== 1 ? "s" : ""} selected
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            className="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface font-semibold hover:bg-surface-container transition-colors"
                            onClick={() => setStep("import")}
                          >
                            Back
                          </button>
                          <button
                            className="px-4 py-2 rounded-xl bg-primary text-on-primary font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm"
                            onClick={() => setStep("confirm")}
                            disabled={selectedForInvite.size === 0}
                          >
                            Next: Send Invites
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {step === "confirm" && (
            <div className="flex flex-col h-full p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-primary-fixed/30 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[28px]">send</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Send Invitations</h3>
                  <p className="text-sm text-outline">
                    {selectedForInvite.size} contact{selectedForInvite.size !== 1 ? "s" : ""} will be invited
                  </p>
                </div>
              </div>

              <div className="mb-6 p-4 rounded-xl bg-surface-container-low">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="font-body-sm text-on-surface">Registered Tabsy users will receive friend requests</span>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <div className="w-3 h-3 rounded-full bg-secondary" />
                  <span className="font-body-sm text-on-surface">Non-registered contacts will get invitation links via email/SMS</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto mb-6 max-h-64">
                {filteredContacts.map((item) => (
                  <div key={item.contact?.resourceName || item.contact?._id} className="p-3 rounded-xl bg-surface-container-low/60 mb-2 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-fixed/30 flex items-center justify-center text-primary text-sm font-bold">
                      {(item.contact?.name || "?")[0].toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-body-sm font-bold text-on-surface truncate">{item.contact?.name}</p>
                      <p className="text-xs text-outline truncate">
                        {item.status === "registered"
                          ? "Will send friend request"
                          : "Will send invitation link"}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.status === "registered"
                        ? "bg-primary-fixed text-on-primary-fixed-variant"
                        : "bg-secondary-fixed text-on-secondary-fixed-variant"
                    }`}>
                      {item.status === "registered" ? "Friend Request" : "Invite"}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-surface-container">
                <button
                  className="flex-1 px-4 py-3 rounded-xl bg-surface-container-low text-on-surface font-semibold hover:bg-surface-container transition-colors"
                  onClick={() => setStep("review")}
                >
                  Back
                </button>
                <button
                  className="flex-1 px-4 py-3 rounded-xl bg-primary text-on-primary font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm flex items-center justify-center gap-2"
                  onClick={handleSendInvites}
                  disabled={inviting || selectedForInvite.size === 0}
                >
                  {inviting ? (
                    <>
                      <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                      Sending...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[20px]">send</span>
                      Send {selectedForInvite.size} Invitation{selectedForInvite.size !== 1 ? "s" : ""}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}