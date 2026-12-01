import { useState, useRef, useEffect } from "react";
import libphonenumber from "libphonenumber-js";

export default function ManualContactForm({ onSave, onClose, initialData = {} }) {
  const [formData, setFormData] = useState({
    name: initialData.name || "",
    phone: initialData.phone || "",
    email: initialData.email || "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [phoneValid, setPhoneValid] = useState(null);
  const nameInputRef = useRef(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (formData.phone) {
      try {
        const parsed = libphonenumber.parsePhoneNumber(formData.phone);
        setPhoneValid(parsed?.isValid() ?? false);
      } catch {
        setPhoneValid(false);
      }
    } else {
      setPhoneValid(null);
    }
  }, [formData.phone]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length > 100) {
      newErrors.name = "Name must be 100 characters or less";
    }

    if (!formData.phone && !formData.email) {
      newErrors.general = "Phone or email is required";
    }

    if (formData.phone && phoneValid === false) {
      newErrors.phone = "Please enter a valid phone number";
    }

    if (formData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = "Please enter a valid email address";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formatPhoneInput = (value) => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length === 0) return "";
    if (cleaned.length <= 3) return `(${cleaned}`;
    if (cleaned.length <= 6) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  };

  const handlePhoneChange = (e) => {
    const formatted = formatPhoneInput(e.target.value);
    setFormData((prev) => ({ ...prev, phone: formatted }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      const contactData = {
        name: formData.name.trim(),
        phone: formData.phone ? libphonenumber.parsePhoneNumber(formData.phone)?.format("E.164") : null,
        email: formData.email?.trim().toLowerCase() || null,
      };
      await onSave(contactData);
      if (onClose) onClose();
    } catch (err) {
      setErrors({ general: err.message || "Failed to save contact" });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (onClose) onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="block font-label-caps text-[11px] uppercase tracking-wider text-outline mb-1.5">
          Full Name <span className="text-tertiary">*</span>
        </label>
        <input
          ref={nameInputRef}
          type="text"
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          placeholder="John Doe"
          className={`w-full px-3 py-2.5 rounded-2xl bg-surface-container-low border ${
            errors.name ? "border-tertiary" : "border-transparent"
          } text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-all`}
          maxLength={100}
        />
        {errors.name && <p className="mt-1 text-sm text-tertiary">{errors.name}</p>}
      </div>

      <div>
        <label className="block font-label-caps text-[11px] uppercase tracking-wider text-outline mb-1.5">
          Phone Number
        </label>
        <input
          type="tel"
          value={formData.phone}
          onChange={handlePhoneChange}
          placeholder="(555) 123-4567"
          className={`w-full px-3 py-2.5 rounded-2xl bg-surface-container-low border ${
            errors.phone ? "border-tertiary" : phoneValid === true ? "border-secondary" : "border-transparent"
          } text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-all`}
          maxLength={14}
        />
        {errors.phone && <p className="mt-1 text-sm text-tertiary">{errors.phone}</p>}
        {phoneValid === true && <p className="mt-1 text-sm text-secondary">✓ Valid phone number</p>}
      </div>

      <div>
        <label className="block font-label-caps text-[11px] uppercase tracking-wider text-outline mb-1.5">
          Email (Optional)
        </label>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
          placeholder="john@example.com"
          className={`w-full px-3 py-2.5 rounded-2xl bg-surface-container-low border ${
            errors.email ? "border-tertiary" : "border-transparent"
          } text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-all`}
        />
        {errors.email && <p className="mt-1 text-sm text-tertiary">{errors.email}</p>}
      </div>

      {errors.general && (
        <div className="p-3 rounded-xl bg-tertiary-fixed/20 text-tertiary text-sm">
          {errors.general}
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          className="px-4 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-semibold hover:bg-surface-container transition-colors"
          onClick={handleCancel}
          disabled={saving}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm flex items-center gap-2"
          disabled={saving}
        >
          {saving ? (
            <>
              <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
              Saving...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              {initialData.name ? "Update Contact" : "Add Contact"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}