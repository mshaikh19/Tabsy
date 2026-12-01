import { useState, useRef, useEffect } from "react";

function getInitials(name) {
  return (name || "?")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getAvatarColor(name) {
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

function formatPhone(phone) {
  if (!phone) return "";
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  if (cleaned.length === 11 && cleaned.startsWith("1")) {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  return phone;
}

export default function ContactCard({
  contact,
  status,
  matchedUser,
  onSelect,
  isSelected,
  showSelect = true,
  compact = false,
}) {
  const [hovered, setHovered] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const detailsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (detailsRef.current && !detailsRef.current.contains(e.target)) {
        setShowDetails(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const primaryEmail = contact.emails?.[0] || "";
  const primaryPhone = contact.phones?.[0] || "";

  if (compact) {
    return (
      <div
        ref={detailsRef}
        className={`p-3 rounded-2xl bg-surface-container-low/60 hover:bg-surface-container-low transition-all flex items-center gap-3 ${
          isSelected ? "ring-2 ring-primary ring-offset-2 ring-offset-surface-container-lowest" : ""
        }`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {showSelect && (
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onSelect?.(contact, !isSelected)}
            className="w-5 h-5 rounded-lg border-2 border-primary text-primary focus:ring-2 focus:ring-primary focus:ring-offset-2 accent-primary cursor-pointer"
          />
        )}
        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${getAvatarColor(contact.name)}`}>
          {getInitials(contact.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-body-md text-body-md font-bold text-on-surface truncate">{contact.name}</p>
          <p className="font-body-sm text-body-sm text-outline truncate">
            {primaryEmail || (primaryPhone ? formatPhone(primaryPhone) : "No contact info")}
          </p>
        </div>
        {matchedUser && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-fixed/40 text-on-primary-fixed-variant text-[10px] font-bold">
            <span className="material-symbols-outlined text-[12px]">verified</span> On Tabsy
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      ref={detailsRef}
      className={`p-4 rounded-2xl bg-surface-container-lowest border border-surface-container hover:border-primary/40 transition-all relative ${
        isSelected ? "ring-2 ring-primary bg-primary-fixed/10" : ""
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex items-start gap-3">
        {showSelect && (
          <label className="relative flex items-center mt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onSelect?.(contact, !isSelected)}
              className="peer sr-only"
            />
            <div className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all border-2 ${
              isSelected ? "bg-primary border-primary" : "border-outline-variant"
            }`}>
              <span className="material-symbols-outlined text-white text-[14px] font-bold {isSelected ? '' : 'opacity-0 peer-checked:opacity-100'}">
                check
              </span>
            </div>
          </label>
        )}
        <div className="relative flex-shrink-0">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm ${getAvatarColor(contact.name)}`}>
            {getInitials(contact.name)}
          </div>
          {matchedUser && (
            <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center text-[11px] font-bold ring-2 ring-surface-container-lowest">
              ✓
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-title-md text-title-md font-bold text-on-surface truncate">{contact.name}</h3>
            {matchedUser && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-fixed/40 text-on-primary-fixed-variant text-[10px] font-bold shrink-0">
                <span className="material-symbols-outlined text-[12px]">verified</span> On Tabsy
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2 text-sm text-outline mb-2">
            {primaryEmail && (
              <span className="flex items-center gap-1 truncate max-w-xs">
                <span className="material-symbols-outlined text-[14px]">mail</span>
                <span>{primaryEmail}</span>
              </span>
            )}
            {primaryPhone && (
              <span className="flex items-center gap-1 truncate max-w-xs">
                <span className="material-symbols-outlined text-[14px]">phone</span>
                <span>{formatPhone(primaryPhone)}</span>
              </span>
            )}
          </div>
          {(contact.emails?.length > 1 || contact.phones?.length > 1) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowDetails(!showDetails);
              }}
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[14px]">{showDetails ? "expand_less" : "expand_more"}</span>
              {showDetails ? "Show less" : `+${(contact.emails?.length || 0) + (contact.phones?.length || 0) - 1} more`}
            </button>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="mt-3 pt-3 border-t border-surface-container animate-slide-down">
          <div className="grid gap-2 text-sm">
            {contact.emails?.slice(1).map((email, i) => (
              <div key={`email-${i}`} className="flex items-center gap-2 text-outline">
                <span className="material-symbols-outlined text-[14px]">mail</span>
                <span>{email}</span>
              </div>
            ))}
            {contact.phones?.slice(1).map((phone, i) => (
              <div key={`phone-${i}`} className="flex items-center gap-2 text-outline">
                <span className="material-symbols-outlined text-[14px]">phone</span>
                <span>{formatPhone(phone)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {hovered && !compact && (
        <div className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100">
          <button className="p-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-outline hover:text-on-surface transition-colors">
            <span className="material-symbols-outlined text-[18px]">more_vert</span>
          </button>
        </div>
      )}
    </div>
  );
}