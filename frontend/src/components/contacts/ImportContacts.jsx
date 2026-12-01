import { useState, useEffect } from "react";
import { contactsService } from "../../services/contactsService";
import ContactList from "./ContactList";
import GoogleContacts from "./GoogleContacts";
import CSVImport from "./CSVImport";
import ManualContactForm from "./ManualContactForm";

const IMPORT_METHODS = [
  { id: "google", label: "Google Contacts", icon: "cloud_sync", description: "Sync with your Google account" },
  { id: "phone", label: "Phone Contacts", icon: "contacts", description: "Import from device (Android)" },
  { id: "csv", label: "CSV File", icon: "upload_file", description: "Import from spreadsheet export" },
  { id: "manual", label: "Add Manually", icon: "person_add", description: "Enter one contact at a time" },
];

export default function ImportContacts({ onContactsImported, onClose }) {
  const [activeMethod, setActiveMethod] = useState("google");
  const [phoneSupported, setPhoneSupported] = useState(false);
  const [phoneContacts, setPhoneContacts] = useState([]);
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [showCSVImport, setShowCSVImport] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualEditContact, setManualEditContact] = useState(null);

  const checkPhoneSupport = () => {
    const supported = "contacts" in navigator && "select" in navigator.contacts;
    setPhoneSupported(supported);
  };

  useEffect(() => {
    checkPhoneSupport();
  }, []);

  const loadPhoneContacts = async () => {
    if (!phoneSupported) return;

    setPhoneLoading(true);
    try {
      const contacts = await navigator.contacts.select(
        ["name", "tel", "email"],
        { multiple: true }
      );

      const formatted = contacts.map((c) => ({
        resourceName: `phone-${Date.now()}-${Math.random()}`,
        name: c.name?.[0] || "Unknown",
        emails: c.email?.map((e) => e.value.toLowerCase()) || [],
        phones: c.tel?.map((t) => t.value) || [],
      }));

      const matched = await contactsService.matchContacts(formatted);
      setPhoneContacts(matched.results);
    } catch (err) {
      console.error("Phone contacts error:", err);
      if (err.name === "NotAllowedError") {
        alert("Permission denied. Please allow contacts access in browser settings.");
      }
    } finally {
      setPhoneLoading(false);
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
    let contactsToAdd = [];

    if (activeMethod === "phone") {
      contactsToAdd = phoneContacts.filter((c) =>
        selectedContacts.has(c.contact?.resourceName || c.contact?._id)
      );
    }

    if (contactsToAdd.length > 0) {
      onContactsImported?.(contactsToAdd);
      if (onClose) onClose();
    }
  };

  const handleSelectAll = (contactsList) => {
    if (selectedContacts.size === contactsList.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(contactsList.map((c) => c.contact?.resourceName || c.contact?._id)));
    }
  };

  const handleCSVImport = async (contacts) => {
    try {
      const matched = await contactsService.matchContacts(contacts);
      onContactsImported?.(matched.results);
      if (onClose) onClose();
    } catch (err) {
      console.error("CSV import error:", err);
    }
  };

  const handleManualSave = async (contact) => {
    try {
      const saved = await contactsService.saveManualContact(contact);
      const matched = await contactsService.matchContacts([{
        resourceName: `manual-${saved._id}`,
        name: saved.name,
        emails: saved.email ? [saved.email] : [],
        phones: saved.phone ? [saved.phone] : [],
      }]);
      onContactsImported?.(matched.results);
      if (onClose) onClose();
    } catch (err) {
      console.error("Manual save error:", err);
    }
  };

  const handleManualEdit = (contact) => {
    setManualEditContact({
      name: contact.contact?.name || contact.name,
      phone: contact.contact?.phones?.[0] || contact.phones?.[0],
      email: contact.contact?.emails?.[0] || contact.emails?.[0],
    });
    setShowManualForm(true);
  };

  return (
    <div className="flex flex-col h-full p-4 gap-4">
      {/* Method Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 bg-surface-container-low rounded-2xl mb-4">
        {IMPORT_METHODS.map((method) => (
          <button
            key={method.id}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all w-full ${
              activeMethod === method.id
                ? "bg-surface-container-lowest text-on-surface shadow-sm"
                : method.id === "phone" && !phoneSupported
                ? "text-outline/50 cursor-not-allowed"
                : "text-outline hover:text-on-surface"
            }`}
            type="button"
            onClick={() => {
              if (method.id === "phone" && !phoneSupported) return;
              setActiveMethod(method.id);
              setShowCSVImport(false);
              setShowManualForm(false);
              setManualEditContact(null);
            }}
            disabled={method.id === "phone" && !phoneSupported}
          >
            <span className="material-symbols-outlined text-[18px]">{method.icon}</span>
            <span>{method.label}</span>
            {method.id === "phone" && !phoneSupported && (
              <span className="material-symbols-outlined text-[14px] text-tertiary" title="Not supported on this device/browser">block</span>
            )}
          </button>
        ))}
      </div>

      {/* Method Description */}
      <div className="mb-4 p-3 rounded-xl bg-surface-container-low">
        <p className="text-sm text-outline">
          {IMPORT_METHODS.find((m) => m.id === activeMethod)?.description}
        </p>
      </div>

      {/* Method Content */}
      <div className="flex-1 overflow-hidden">
        {activeMethod === "google" && (
          <GoogleContacts
            onContactsSelected={onContactsImported}
            onClose={onClose}
          />
        )}

        {activeMethod === "phone" && (
          <div className="flex flex-col h-full">
            {phoneContacts.length === 0 && !phoneLoading && (
              <div className="flex flex-col items-center justify-center p-8 text-center flex-1">
                <span className="material-symbols-outlined text-[40px] text-outline mb-3">phone_android</span>
                <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-2">
                  Import from Phone Contacts
                </h3>
                <p className="text-outline text-sm mb-6 max-w-xs">
                  Use your device's contact picker to select contacts to add. Works on Android Chrome and supported browsers.
                </p>
                <button
                  className="px-6 py-3 rounded-xl bg-primary text-on-primary font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm flex items-center gap-2"
                  onClick={loadPhoneContacts}
                  disabled={phoneLoading}
                >
                  <span className="material-symbols-outlined text-[20px]">contacts</span>
                  {phoneLoading ? "Loading..." : "Open Contact Picker"}
                </button>
                {!phoneSupported && (
                  <p className="mt-3 text-xs text-tertiary">
                    Not supported on this device/browser. Try Chrome on Android or use another method.
                  </p>
                )}
              </div>
            )}

            {phoneContacts.length > 0 && (
              <ContactList
                contacts={phoneContacts}
                onSelect={handleSelect}
                selectedContacts={selectedContacts}
                searchQuery={searchQuery}
                filter={filter}
                loading={phoneLoading}
                emptyMessage="No phone contacts found"
                showSelect={true}
              />
            )}
          </div>
        )}

        {activeMethod === "csv" && (
          <CSVImport
            onImport={handleCSVImport}
            onClose={() => setShowCSVImport(false)}
          />
        )}

        {activeMethod === "manual" && (
          <div className="flex flex-col h-full">
            {showManualForm ? (
              <ManualContactForm
                onSave={handleManualSave}
                onClose={() => {
                  setShowManualForm(false);
                  setManualEditContact(null);
                }}
                initialData={manualEditContact}
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center flex-1">
                <span className="material-symbols-outlined text-[40px] text-outline mb-3">person_add</span>
                <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-2">
                  Add Contact Manually
                </h3>
                <p className="text-outline text-sm mb-6 max-w-xs">
                  Enter a single contact's details to add them to Tabsy.
                </p>
                <button
                  className="px-6 py-3 rounded-xl bg-primary text-on-primary font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm flex items-center gap-2"
                  onClick={() => setShowManualForm(true)}
                >
                  <span className="material-symbols-outlined text-[20px]">person_add</span>
                  Add New Contact
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}