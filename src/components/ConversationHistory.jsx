import React, { useState, useMemo } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// BACKEND-READY WEBHOOK CONSTANTS
// TODO: Paste n8n webhook URLs here when ready for live integration
// ─────────────────────────────────────────────────────────────────────────────
const SEARCH_WORKFLOW_URL = ""; // TODO: n8n search conversations endpoint
const GET_CONVERSATION_URL = ""; // TODO: n8n get single conversation endpoint
const SEND_PDF_WORKFLOW_URL = ""; // TODO: n8n send PDF endpoint

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const CONVERSATION_TYPE_LABEL = {
  discovery_call: "Discovery Call",
  operations_review: "Operations Review",
  client_follow_up: "Client Follow-Up",
  internal_meeting: "Internal Meeting",
  sales_call: "Sales Call",
  support_complaint: "Support / Complaint",
  other: "Other",
};

const CONVERSATION_TYPE_OPTIONS = [
  { value: "", label: "All Types" },
  { value: "discovery_call", label: "Discovery Call" },
  { value: "operations_review", label: "Operations Review" },
  { value: "client_follow_up", label: "Client Follow-Up" },
  { value: "internal_meeting", label: "Internal Meeting" },
  { value: "sales_call", label: "Sales Call" },
  { value: "support_complaint", label: "Support / Complaint" },
];

const REVIEWED_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "reviewed", label: "Reviewed" },
  { value: "pending", label: "Pending Review" },
];

const DATE_RANGE_OPTIONS = [
  { value: "", label: "Any Date" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function formatDate(isoString) {
  if (!isoString) return "—";
  const d = new Date(isoString);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatRelative(isoString) {
  if (!isoString) return "";
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diff = now - then;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

function typeColor(type) {
  const map = {
    discovery_call: "var(--nx-gold)",
    operations_review: "var(--nx-blue)",
    client_follow_up: "var(--nx-green)",
    internal_meeting: "var(--nx-text-2)",
    sales_call: "var(--nx-cyan)",
    support_complaint: "var(--nx-red)",
    other: "var(--nx-text-3)",
  };
  return map[type] || "var(--nx-text-3)";
}

// ─────────────────────────────────────────────────────────────────────────────
// ConversationCard sub-component
// ─────────────────────────────────────────────────────────────────────────────
function ConversationCard({ conversation, onClick }) {
  const isReviewed = !!conversation.reviewed_at;
  const color = typeColor(conversation.conversation_type);
  const tags = Array.isArray(conversation.tags) ? conversation.tags : [];

  return (
    <div
      className="nx-hist-card"
      onClick={() => onClick(conversation)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) =>
        (e.key === "Enter" || e.key === " ") && onClick(conversation)
      }
      aria-label={`Open conversation: ${conversation.conversation_title}`}
    >
      {/* Color accent bar */}
      <div
        className="nx-hist-card-accent"
        style={{ background: color }}
        aria-hidden="true"
      />

      <div className="nx-hist-card-body">
        {/* Header row */}
        <div className="nx-hist-card-header">
          <div className="nx-hist-card-title-wrap">
            <span className="nx-hist-card-title">
              {conversation.conversation_title || "Untitled Conversation"}
            </span>
            {isReviewed ? (
              <span className="nx-hist-badge nx-hist-badge--reviewed">
                ✓ Reviewed
              </span>
            ) : (
              <span className="nx-hist-badge nx-hist-badge--pending">
                Pending
              </span>
            )}
          </div>

          <div className="nx-hist-card-meta-row">
            <span
              className="nx-hist-type-pill"
              style={{ color, borderColor: `${color}33` }}
            >
              {CONVERSATION_TYPE_LABEL[conversation.conversation_type] ||
                "Conversation"}
            </span>
            <span className="nx-hist-separator" aria-hidden="true">·</span>
            <span className="nx-hist-company">
              {conversation.company_client || "—"}
            </span>
            {conversation.contact_person && (
              <>
                <span className="nx-hist-separator" aria-hidden="true">·</span>
                <span className="nx-hist-contact">
                  {conversation.contact_person}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Summary excerpt */}
        {conversation.summary && (
          <p className="nx-hist-card-summary">{conversation.summary}</p>
        )}

        {/* Footer */}
        <div className="nx-hist-card-footer">
          <div className="nx-hist-tags">
            {tags.slice(0, 3).map((tag) => (
              <span key={tag} className="nx-hist-tag">
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="nx-hist-tag nx-hist-tag--more">
                +{tags.length - 3}
              </span>
            )}
          </div>

          <div className="nx-hist-dates">
            <span className="nx-hist-date" title={formatDate(conversation.finalized_at)}>
              {formatRelative(conversation.finalized_at)}
            </span>
          </div>
        </div>
      </div>

      <div className="nx-hist-card-arrow" aria-hidden="true">
        ›
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main ConversationHistory component
// ─────────────────────────────────────────────────────────────────────────────
export function ConversationHistory({ conversations, onSelectConversation }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [reviewedFilter, setReviewedFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  // Filtering logic (frontend mock — backend will take over via SEARCH_WORKFLOW_URL)
  const filtered = useMemo(() => {
    return conversations.filter((c) => {
      // Text search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const searchable = [
          c.conversation_title,
          c.company_client,
          c.contact_person,
          c.summary,
          ...(c.tags || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }

      // Type filter
      if (typeFilter && c.conversation_type !== typeFilter) return false;

      // Reviewed filter
      if (reviewedFilter === "reviewed" && !c.reviewed_at) return false;
      if (reviewedFilter === "pending" && c.reviewed_at) return false;

      // Date filter
      if (dateFilter) {
        const daysMap = { "7d": 7, "30d": 30, "90d": 90 };
        const days = daysMap[dateFilter];
        if (days) {
          const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
          if (new Date(c.finalized_at).getTime() < cutoff) return false;
        }
      }

      return true;
    });
  }, [conversations, searchQuery, typeFilter, reviewedFilter, dateFilter]);

  const reviewedCount = conversations.filter((c) => c.reviewed_at).length;
  const pendingCount = conversations.length - reviewedCount;

  return (
    <div className="nx-hist-screen">
      {/* ── Header ──────────────────────────────────────────── */}
      <div className="nx-section" style={{ paddingBottom: 0 }}>
        <div className="nx-hist-header">
          <div className="nx-hist-header-top">
            <div>
              <div className="nx-section-label">Conversation Archive</div>
              <h1 className="nx-hist-title">History</h1>
            </div>
            <div className="nx-hist-stats">
              <div className="nx-hist-stat">
                <span className="nx-hist-stat-num">{conversations.length}</span>
                <span className="nx-hist-stat-label">Total</span>
              </div>
              <div className="nx-hist-stat-divider" aria-hidden="true" />
              <div className="nx-hist-stat">
                <span
                  className="nx-hist-stat-num"
                  style={{ color: "var(--nx-green)" }}
                >
                  {reviewedCount}
                </span>
                <span className="nx-hist-stat-label">Reviewed</span>
              </div>
              <div className="nx-hist-stat-divider" aria-hidden="true" />
              <div className="nx-hist-stat">
                <span
                  className="nx-hist-stat-num"
                  style={{ color: "var(--nx-gold)" }}
                >
                  {pendingCount}
                </span>
                <span className="nx-hist-stat-label">Pending</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Search ──────────────────────────────────────────── */}
      <div className="nx-section" style={{ paddingTop: "12px", paddingBottom: 0 }}>
        <div className="nx-hist-search-wrap">
          <span className="nx-hist-search-icon" aria-hidden="true">⌕</span>
          <input
            className="nx-hist-search"
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search conversations"
            autoComplete="off"
          />
          {searchQuery && (
            <button
              className="nx-hist-search-clear"
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* ── Filters ─────────────────────────────────────── */}
        <div className="nx-hist-filters">
          <div className="nx-hist-filter-wrap">
            <select
              className="nx-hist-filter-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by conversation type"
            >
              {CONVERSATION_TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <span className="nx-hist-filter-arrow" aria-hidden="true">▾</span>
          </div>

          <div className="nx-hist-filter-wrap">
            <select
              className="nx-hist-filter-select"
              value={reviewedFilter}
              onChange={(e) => setReviewedFilter(e.target.value)}
              aria-label="Filter by review status"
            >
              {REVIEWED_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <span className="nx-hist-filter-arrow" aria-hidden="true">▾</span>
          </div>

          <div className="nx-hist-filter-wrap">
            <select
              className="nx-hist-filter-select"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by date range"
            >
              {DATE_RANGE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <span className="nx-hist-filter-arrow" aria-hidden="true">▾</span>
          </div>

          {(typeFilter || reviewedFilter || dateFilter) && (
            <button
              className="nx-hist-filter-clear"
              type="button"
              onClick={() => {
                setTypeFilter("");
                setReviewedFilter("");
                setDateFilter("");
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* ── Results count ────────────────────────────────────── */}
      <div className="nx-section" style={{ paddingTop: "10px", paddingBottom: 0 }}>
        <div className="nx-hist-results-label">
          {filtered.length === conversations.length
            ? `${conversations.length} conversation${conversations.length !== 1 ? "s" : ""}`
            : `${filtered.length} of ${conversations.length} conversation${conversations.length !== 1 ? "s" : ""}`}
        </div>
      </div>

      {/* ── Conversation list ────────────────────────────────── */}
      <div className="nx-section">
        {filtered.length > 0 ? (
          <div className="nx-hist-list">
            {filtered.map((c) => (
              <ConversationCard
                key={c.conversation_id}
                conversation={c}
                onClick={onSelectConversation}
              />
            ))}
          </div>
        ) : (
          <div className="nx-hist-empty">
            <div className="nx-hist-empty-icon" aria-hidden="true">◈</div>
            <div className="nx-hist-empty-title">No conversations found</div>
            <div className="nx-hist-empty-sub">
              {searchQuery
                ? `No results for "${searchQuery}"`
                : "Adjust your filters to see results"}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
