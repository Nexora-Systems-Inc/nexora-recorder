import React from "react";
import { ResultCard } from "./ResultCard";

// ─────────────────────────────────────────────────────────────────────────────
// BACKEND-READY WEBHOOK CONSTANTS
// TODO: Paste n8n webhook URLs here when ready for live integration
// ─────────────────────────────────────────────────────────────────────────────
const GET_CONVERSATION_URL = ""; // TODO: n8n get single conversation endpoint
const SEND_PDF_WORKFLOW_URL = ""; // TODO: n8n send PDF webhook endpoint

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

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function formatDate(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function safeArray(items) {
  if (Array.isArray(items)) return items;
  if (typeof items === "string") {
    try {
      const parsed = JSON.parse(items);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function listItems(items, colorClass) {
  return safeArray(items).map((item, i) => (
    <div key={i} className={`nx-list-item nx-list-item--${colorClass}`}>
      <span className="nx-list-num">{String(i + 1).padStart(2, "0")}</span>
      <span>
        {typeof item === "object"
          ? item.details || JSON.stringify(item)
          : item}
      </span>
    </div>
  ));
}

// ─────────────────────────────────────────────────────────────────────────────
// ConversationViewer — read-only
// ─────────────────────────────────────────────────────────────────────────────
export function ConversationViewer({ conversation, onBack }) {
  if (!conversation) return null;

  const {
    conversation_title,
    summary,
    conversation_tone,
    important_updates,
    decisions_made,
    action_items,
    concerns_or_risks,
    follow_up_needed,
    key_topics,
    notable_quotes,
    pain_points,
    recommendations,
    transcript,
    company_client,
    contact_person,
    conversation_type,
    tags,
    notes,
    finalized_at,
    reviewed_at,
  } = conversation;

  const safeTagArray = Array.isArray(tags) ? tags : [];

  return (
    <>
      {/* ── Viewer banner ────────────────────────────────────── */}
      <div className="nx-section" style={{ paddingBottom: 0 }}>
        <div className="nx-complete-banner nx-viewer-banner">
          <div className="nx-complete-left">
            <button
              className="nx-viewer-back-btn"
              type="button"
              onClick={onBack}
              aria-label="Back to conversation history"
            >
              ← Back
            </button>
            <div className="nx-viewer-title-block">
              <div className="nx-complete-text">
                {conversation_title || "Conversation"}
              </div>
              <div className="nx-complete-sub">
                {CONVERSATION_TYPE_LABEL[conversation_type] || "Conversation"} ·{" "}
                {company_client || "—"}
              </div>
            </div>
          </div>

          <div className="nx-viewer-status-col">
            {reviewed_at ? (
              <span className="nx-viewer-badge nx-viewer-badge--reviewed">
                ✓ Reviewed
              </span>
            ) : (
              <span className="nx-viewer-badge nx-viewer-badge--pending">
                Pending Review
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Finalized metadata strip ─────────────────────────── */}
      <div className="nx-section nx-finalize-section" style={{ paddingTop: 0 }}>
        <div className="nx-finalized-strip">
          <div className="nx-finalized-strip-left">
            <span className="nx-finalized-icon" aria-hidden="true">◈</span>
            <div>
              <div className="nx-finalized-label">Conversation Record</div>
              <div className="nx-finalized-meta">
                {[
                  company_client,
                  contact_person,
                  CONVERSATION_TYPE_LABEL[conversation_type],
                ]
                  .filter(Boolean)
                  .join(" · ")}

                {safeTagArray.length > 0 && (
                  <span className="nx-finalized-tags">
                    {safeTagArray.map((t) => (
                      <span key={t} className="nx-finalized-tag">
                        {t}
                      </span>
                    ))}
                  </span>
                )}
              </div>
              <div className="nx-viewer-timestamps">
                <span>Finalized: {formatDate(finalized_at)}</span>
                {reviewed_at && (
                  <span> · Reviewed: {formatDate(reviewed_at)}</span>
                )}
              </div>
              {notes && (
                <div className="nx-viewer-notes">
                  <span className="nx-viewer-notes-label">Notes:</span> {notes}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Intelligence output cards — READ ONLY ───────────── */}
      <div className="nx-section">
        <div className="nx-section-label">Intelligence Output</div>

        <div className="nx-results-list">
          {!!summary && (
            <ResultCard
              title="Summary"
              pipColor="var(--nx-gold)"
              defaultOpen={true}
              copyText={summary}
              contentType="text"
              editValue={summary}
              reviewMode={false}
            >
              <p className="nx-summary-text">{summary}</p>
            </ResultCard>
          )}

          {!!conversation_tone && (
            <ResultCard
              title="Conversation Tone"
              pipColor="var(--nx-gold)"
              defaultOpen={false}
              contentType="text"
              editValue={conversation_tone}
              reviewMode={false}
            >
              <p className="nx-summary-text">{conversation_tone}</p>
            </ResultCard>
          )}

          {safeArray(important_updates).length > 0 && (
            <ResultCard
              title="Important Updates"
              pipColor="var(--nx-blue)"
              count={safeArray(important_updates).length}
              defaultOpen={true}
              contentType="list"
              editValue={safeArray(important_updates)}
              reviewMode={false}
            >
              <div className="nx-list">
                {listItems(important_updates, "blue")}
              </div>
            </ResultCard>
          )}

          {safeArray(decisions_made).length > 0 && (
            <ResultCard
              title="Decisions Made"
              pipColor="var(--nx-blue)"
              count={safeArray(decisions_made).length}
              defaultOpen={false}
              contentType="list"
              editValue={safeArray(decisions_made)}
              reviewMode={false}
            >
              <div className="nx-list">{listItems(decisions_made, "blue")}</div>
            </ResultCard>
          )}

          {safeArray(action_items).length > 0 && (
            <ResultCard
              title="Action Items"
              pipColor="var(--nx-blue)"
              count={safeArray(action_items).length}
              defaultOpen={true}
              contentType="list"
              editValue={safeArray(action_items)}
              reviewMode={false}
            >
              <div className="nx-list">{listItems(action_items, "blue")}</div>
            </ResultCard>
          )}

          {safeArray(concerns_or_risks).length > 0 && (
            <ResultCard
              title="Concerns / Risks"
              pipColor="var(--nx-red)"
              count={safeArray(concerns_or_risks).length}
              defaultOpen={true}
              contentType="list"
              editValue={safeArray(concerns_or_risks)}
              reviewMode={false}
            >
              <div className="nx-list">
                {listItems(concerns_or_risks, "red")}
              </div>
            </ResultCard>
          )}

          {safeArray(follow_up_needed).length > 0 && (
            <ResultCard
              title="Follow-Up Needed"
              pipColor="var(--nx-green)"
              count={safeArray(follow_up_needed).length}
              defaultOpen={false}
              contentType="list"
              editValue={safeArray(follow_up_needed)}
              reviewMode={false}
            >
              <div className="nx-list">
                {listItems(follow_up_needed, "green")}
              </div>
            </ResultCard>
          )}

          {safeArray(key_topics).length > 0 && (
            <ResultCard
              title="Key Topics"
              pipColor="var(--nx-gold)"
              count={safeArray(key_topics).length}
              defaultOpen={false}
              contentType="list"
              editValue={safeArray(key_topics)}
              reviewMode={false}
            >
              <div className="nx-list">{listItems(key_topics, "gold")}</div>
            </ResultCard>
          )}

          {safeArray(notable_quotes).length > 0 && (
            <ResultCard
              title="Notable Quotes"
              pipColor="var(--nx-text-2)"
              count={safeArray(notable_quotes).length}
              defaultOpen={false}
              contentType="list"
              editValue={safeArray(notable_quotes)}
              reviewMode={false}
            >
              <div className="nx-list">
                {listItems(notable_quotes, "gold")}
              </div>
            </ResultCard>
          )}

          {safeArray(pain_points).length > 0 && (
            <ResultCard
              title="Pain Points"
              pipColor="var(--nx-red)"
              count={safeArray(pain_points).length}
              defaultOpen={false}
              contentType="list"
              editValue={safeArray(pain_points)}
              reviewMode={false}
            >
              <div className="nx-list">{listItems(pain_points, "red")}</div>
            </ResultCard>
          )}

          {safeArray(recommendations).length > 0 && (
            <ResultCard
              title="Recommendations"
              pipColor="var(--nx-green)"
              count={safeArray(recommendations).length}
              defaultOpen={false}
              contentType="list"
              editValue={safeArray(recommendations)}
              reviewMode={false}
            >
              <div className="nx-list">
                {listItems(recommendations, "green")}
              </div>
            </ResultCard>
          )}

          {!!transcript && (
            <ResultCard
              title="Full Transcript"
              pipColor="var(--nx-text-2)"
              defaultOpen={false}
              copyText={transcript}
              contentType="text"
              editValue={transcript}
              reviewMode={false}
            >
              <div className="nx-transcript-text">{transcript}</div>
            </ResultCard>
          )}
        </div>
      </div>

      {/* ── Send PDF CTA — disabled / coming soon ────────────── */}
      <div className="nx-section nx-finalize-section">
        <div className="nx-finalize-cta nx-viewer-cta">
          <div className="nx-finalize-cta-text">
            <div className="nx-finalize-cta-title" style={{ opacity: 0.45 }}>
              Export conversation record
            </div>
            <div className="nx-finalize-cta-sub">
              PDF delivery via email will be available in an upcoming release
            </div>
          </div>
          <button
            className="nx-finalize-btn nx-viewer-pdf-btn"
            type="button"
            disabled
            aria-label="Send PDF — coming soon"
          >
            <span aria-hidden="true">↗</span>
            Send PDF
            <span className="nx-viewer-coming-soon">Coming Soon</span>
          </button>
        </div>
      </div>
    </>
  );
}
