import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { extractContacts } from "../utils/extractContacts";

// ── Constants ─────────────────────────────────────────────────────────────

const CONVERSATION_TYPES = [
  { value: "", label: "Select type..." },
  { value: "discovery_call", label: "Discovery Call" },
  { value: "operations_review", label: "Operations Review" },
  { value: "client_follow_up", label: "Client Follow-Up" },
  { value: "internal_meeting", label: "Internal Meeting" },
  { value: "sales_call", label: "Sales Call" },
  { value: "support_complaint", label: "Support / Complaint" },
  { value: "other", label: "Other" },
];

const PRESET_TAGS = [
  "Operations",
  "Billing",
  "Scheduling",
  "Communication",
  "Follow-Up",
  "Urgent",
  "Client Management",
  "Technical",
  "Onboarding",
  "Pricing",
];

// ── Sub-components ─────────────────────────────────────────────────────────

function TagChip({ label, active, onClick }) {
  return (
    <button
      type="button"
      className={`nx-conf-tag${active ? " nx-conf-tag--active" : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
      {active && (
        <span className="nx-conf-tag-check" aria-hidden="true">
          ✓
        </span>
      )}
      {label}
    </button>
  );
}

function ContactChip({ label, active, onClick }) {
  return (
    <button
      type="button"
      className={`nx-conf-contact-chip${active ? " nx-conf-contact-chip--active" : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
      <span className="nx-conf-contact-avatar" aria-hidden="true">
        {label.charAt(0).toUpperCase()}
      </span>
      {label}
    </button>
  );
}

function FieldLabel({ children, optional = false }) {
  return (
    <div className="nx-conf-field-label">
      <span>{children}</span>
      {optional && <span className="nx-conf-field-opt">Optional</span>}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

/**
 * ConfirmModal — Finalize Conversation overlay.
 *
 * Props:
 *   isOpen        boolean
 *   onClose       () => void
 *   onConfirm     (payload: ConversationPayload) => void
 *   results       object   — AI analysis results (used for contact extraction)
 *   title         string   — conversation title from session meta
 *   company       string   — company/client from session meta
 *
 * ConversationPayload shape (forward-compatible with future DB integration):
 * {
 *   company:           string,
 *   contact:           string,
 *   conversation_type: string,
 *   tags:              string[],
 *   notes:             string,
 *   confirmed_at:      string,   // ISO timestamp
 * }
 */
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  results,
  title,
  company: initialCompany = "",
}) {
  // ── Form state ──────────────────────────────────────────────────
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [conversationType, setConversationType] = useState("");
  const [tags, setTags] = useState([]);
  const [notes, setNotes] = useState("");
  const [customContactMode, setCustomContactMode] = useState(false);

  const backdropRef = useRef(null);
  const firstInputRef = useRef(null);

  // ── Derive suggested contacts from AI results ──────────────────
  const suggestedContacts = useMemo(() => extractContacts(results), [results]);

  // ── Reset form whenever modal opens ───────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    setCompany(initialCompany || "");
    setContact("");
    setConversationType("");
    setTags([]);
    setNotes("");
    setCustomContactMode(suggestedContacts.length === 0);
  }, [isOpen, initialCompany, suggestedContacts.length]);

  // ── Focus first input on open ──────────────────────────────────
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => firstInputRef.current?.focus(), 100);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // ── Lock scroll ────────────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // ── Escape to close ────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  // ── Backdrop click ─────────────────────────────────────────────
  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === backdropRef.current) onClose();
    },
    [onClose],
  );

  // ── Tag toggle ─────────────────────────────────────────────────
  const toggleTag = (tag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  // ── Contact chip selection ─────────────────────────────────────
  const handleContactChip = (name) => {
    if (contact === name) {
      // Deselect — go back to empty or custom mode
      setContact("");
    } else {
      setContact(name);
      setCustomContactMode(false);
    }
  };

  const handleEnterCustomContact = () => {
    setContact("");
    setCustomContactMode(true);
    setTimeout(() => {
      document.getElementById("nx-conf-contact-input")?.focus();
    }, 40);
  };

  // ── Submit ─────────────────────────────────────────────────────
  const handleConfirm = async () => {
    const payload = {
      conversation_id: results?.conversation_id,

      company_client: company.trim(),
      contact_person: contact.trim(),
      conversation_type: conversationType,

      tags,
      notes: notes.trim(),

      finalized_at: new Date().toISOString(),

      _source: "nexora_recorder",
      _version: 1,
    };

    try {
      await fetch(
        "https://midnightslider.app.n8n.cloud/webhook/finalize-conversation",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );
    } catch (err) {
      console.error("Finalize webhook failed:", err);
    }

    onConfirm(payload);
  };

  // ── Guard ──────────────────────────────────────────────────────
  if (!isOpen) return null;

  return (
    <div
      ref={backdropRef}
      className="nx-modal-backdrop nx-conf-backdrop"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="Finalize Conversation"
    >
      <div className="nx-modal nx-conf-modal">
        {/* ── Header ──────────────────────────────────────────── */}
        <div className="nx-modal-header nx-conf-header">
          <div className="nx-modal-title-row">
            <div className="nx-conf-header-icon" aria-hidden="true">
              ◈
            </div>
            <div>
              <div className="nx-modal-label">Final Review</div>
              <div className="nx-modal-title">Finalize Conversation</div>
            </div>
          </div>
          <button
            className="nx-modal-close"
            onClick={onClose}
            type="button"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* ── Session summary strip ────────────────────────────── */}
        {title && (
          <div className="nx-conf-session-strip">
            <span className="nx-conf-session-label">Session</span>
            <span className="nx-conf-session-title">{title}</span>
          </div>
        )}

        {/* ── Body ────────────────────────────────────────────── */}
        <div className="nx-modal-body nx-conf-body">
          {/* ── 1. Company / Client ───────────────────────────── */}
          <div className="nx-conf-field-group">
            <FieldLabel>Company / Client</FieldLabel>
            <input
              ref={firstInputRef}
              id="nx-conf-company-input"
              className="nx-conf-input"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Acme Corp"
              autoComplete="organization"
            />
            <div className="nx-conf-field-hint">
              Will connect to client database in a future release
            </div>
          </div>

          {/* ── 2. Contact Person ─────────────────────────────── */}
          <div className="nx-conf-field-group">
            <FieldLabel>Contact Person</FieldLabel>

            {/* Suggested chips (from AI extraction) */}
            {suggestedContacts.length > 0 && (
              <div className="nx-conf-contact-chips">
                {suggestedContacts.map((name) => (
                  <ContactChip
                    key={name}
                    label={name}
                    active={contact === name && !customContactMode}
                    onClick={() => handleContactChip(name)}
                  />
                ))}
                <button
                  type="button"
                  className="nx-conf-contact-chip nx-conf-contact-chip--add"
                  onClick={handleEnterCustomContact}
                  aria-label="Enter a custom contact name"
                >
                  + Custom
                </button>
              </div>
            )}

            {/* Custom input — shown when no suggestions, or "+ Custom" clicked */}
            {(customContactMode || suggestedContacts.length === 0) && (
              <input
                id="nx-conf-contact-input"
                className="nx-conf-input"
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="First Last"
                autoComplete="name"
              />
            )}

            {suggestedContacts.length > 0 && !customContactMode && (
              <div className="nx-conf-field-hint">
                AI-suggested from transcript · select or enter custom above
              </div>
            )}
          </div>

          {/* ── 3. Conversation Type ──────────────────────────── */}
          <div className="nx-conf-field-group">
            <FieldLabel>Conversation Type</FieldLabel>
            <div className="nx-conf-select-wrap">
              <select
                className="nx-conf-select"
                value={conversationType}
                onChange={(e) => setConversationType(e.target.value)}
              >
                {CONVERSATION_TYPES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <span className="nx-conf-select-arrow" aria-hidden="true">
                ▾
              </span>
            </div>
          </div>

          {/* ── 4. Tags ───────────────────────────────────────── */}
          <div className="nx-conf-field-group">
            <FieldLabel optional>Tags</FieldLabel>
            <div className="nx-conf-tags-grid">
              {PRESET_TAGS.map((tag) => (
                <TagChip
                  key={tag}
                  label={tag}
                  active={tags.includes(tag)}
                  onClick={() => toggleTag(tag)}
                />
              ))}
            </div>
          </div>

          {/* ── 5. Notes ──────────────────────────────────────── */}
          <div className="nx-conf-field-group">
            <FieldLabel optional>Notes</FieldLabel>
            <textarea
              className="nx-conf-textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional context, follow-up reminders, or observations..."
              rows={4}
              spellCheck
            />
          </div>
        </div>

        {/* ── Footer ──────────────────────────────────────────── */}
        <div className="nx-modal-footer nx-conf-footer">
          <div className="nx-modal-footer-hint nx-conf-footer-hint">
            {tags.length > 0
              ? `${tags.length} tag${tags.length > 1 ? "s" : ""} selected`
              : "Classify this conversation for future workflow routing"}
          </div>
          <div className="nx-modal-footer-btns">
            <button
              className="nx-modal-btn nx-modal-btn--cancel"
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className="nx-modal-btn nx-conf-confirm-btn"
              type="button"
              onClick={handleConfirm}
            >
              ✓ &nbsp;Finalize
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
