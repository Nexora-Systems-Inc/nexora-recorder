import React, { useState } from "react";
import { ResultCard } from "./ResultCard";
import { ConfirmModal } from "./ConfirmModal";
import { exportPDF, exportMarkdown } from "../utils/exporters";

/**
 * Full analysis results panel.
 *
 * Renders all intelligence cards + the Finalize Conversation CTA.
 * After finalize, review mode activates.
 * After complete review, reviewed payload is sent to n8n and results reset.
 */
export function ResultsList({ results, setResults, title, company }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isFinalized, setIsFinalized] = useState(false);
  const [finalizedMeta, setFinalizedMeta] = useState(null);
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewConfirmOpen, setReviewConfirmOpen] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const {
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
  } = results || {};

  const safeArray = (items) => {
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
  };

  const updateField = (field) => (value) => {
    setResults((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateArrayField = (field) => (value) => {
    setResults((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const listItems = (items, colorClass) =>
    safeArray(items).map((item, i) => (
      <div key={i} className={`nx-list-item nx-list-item--${colorClass}`}>
        <span className="nx-list-num">{String(i + 1).padStart(2, "0")}</span>
        <span>
          {typeof item === "object"
            ? item.details || JSON.stringify(item)
            : item}
        </span>
      </div>
    ));

  const handleConfirm = (payload) => {
    const normalizedPayload = {
      ...payload,
      tags:
        typeof payload.tags === "string"
          ? safeArray(payload.tags)
          : payload.tags || [],
    };

    setResults((prev) => ({
      ...prev,
      _finalized: normalizedPayload,
    }));

    setFinalizedMeta(normalizedPayload);
    setIsFinalized(true);
    setConfirmOpen(false);
    setReviewMode(true);
  };

  const handleReviewConfirm = async () => {
    try {
      const reviewedPayload = {
        conversation_id:
          results?.conversation_id || finalizedMeta?.conversation_id || "",

        conversation_title:
          results?.conversation_title ||
          results?.title ||
          title ||
          "Untitled Conversation",

        timestamp: results?.timestamp || "",

        summary: typeof results?.summary === "string" ? results.summary : "",

        conversation_tone:
          typeof results?.conversation_tone === "string"
            ? results.conversation_tone
            : "",

        important_updates: safeArray(results?.important_updates),
        decisions_made: safeArray(results?.decisions_made),
        action_items: safeArray(results?.action_items),
        concerns_or_risks: safeArray(results?.concerns_or_risks),
        follow_up_needed: safeArray(results?.follow_up_needed),
        key_topics: safeArray(results?.key_topics),
        notable_quotes: safeArray(results?.notable_quotes),
        pain_points: safeArray(results?.pain_points),
        recommendations: safeArray(results?.recommendations),

        transcript:
          typeof results?.transcript === "string" ? results.transcript : "",

        company_client: finalizedMeta?.company_client || "",

        contact_person: finalizedMeta?.contact_person || "",

        conversation_type: finalizedMeta?.conversation_type || "",

        tags: safeArray(finalizedMeta?.tags),

        notes:
          typeof finalizedMeta?.notes === "string" ? finalizedMeta.notes : "",

        finalized_at: finalizedMeta?.finalized_at || new Date().toISOString(),

        reviewed_at: new Date().toISOString(),

        source: "nexora_recorder_reviewed",
      };

      console.log("Submitting reviewed payload:", reviewedPayload);

      const response = await fetch(
        "https://midnightslider.app.n8n.cloud/webhook/submit-reviewed-conversation",
        {
          method: "POST",
          headers: {
            "Content-Type": "text/plain",
          },
          body: JSON.stringify(reviewedPayload),
        },
      );

      console.log("Review submission response:", response.status);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      setReviewConfirmOpen(false);
      setReviewMode(false);
      setFinalizedMeta(null);
      setIsFinalized(false);
      setResults(null);

      setShowSuccessToast(true);

      setTimeout(() => {
        setShowSuccessToast(false);
      }, 3000);
    } catch (err) {
      console.error("Review submission failed:", err);
    }
  };

  if (!results) return null;

  return (
    <>
      <div className="nx-section" style={{ paddingBottom: 0 }}>
        <div className="nx-complete-banner">
          <div className="nx-complete-left">
            <span className="nx-complete-icon" aria-hidden="true">
              ✓
            </span>
            <div>
              <div className="nx-complete-text">Analysis Complete</div>
              <div className="nx-complete-sub">Logged to Google Sheets</div>
            </div>
          </div>

          <div className="nx-export-row">
            <button
              className="nx-export-btn"
              type="button"
              onClick={() => exportPDF(results, title, company)}
              aria-label="Download PDF report"
            >
              ↓ PDF
            </button>

            <button
              className="nx-export-btn"
              type="button"
              onClick={() => exportMarkdown(results, title, company)}
              aria-label="Download Markdown report"
            >
              ↓ MD
            </button>
          </div>
        </div>
      </div>

      <div className="nx-section">
        <div className="nx-section-label">Intelligence Output</div>

        {reviewMode && (
          <div className="nx-review-helper">
            <span className="nx-review-helper-icon" aria-hidden="true">
              ✎
            </span>
            <div>
              <div className="nx-review-helper-title">Review Mode Active</div>
              <div className="nx-review-helper-sub">
                Review AI-generated responses below. Make any corrections before
                completing the conversation review.
              </div>
            </div>
          </div>
        )}

        <div className="nx-results-list">
          {!!summary && (
            <ResultCard
              title="Summary"
              pipColor="var(--nx-gold)"
              defaultOpen={true}
              copyText={summary}
              contentType="text"
              editValue={summary}
              onEdit={updateField("summary")}
              reviewMode={reviewMode}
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
              onEdit={updateField("conversation_tone")}
              reviewMode={reviewMode}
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
              onEdit={updateArrayField("important_updates")}
              reviewMode={reviewMode}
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
              onEdit={updateArrayField("decisions_made")}
              reviewMode={reviewMode}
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
              onEdit={updateArrayField("action_items")}
              reviewMode={reviewMode}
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
              onEdit={updateArrayField("concerns_or_risks")}
              reviewMode={reviewMode}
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
              onEdit={updateArrayField("follow_up_needed")}
              reviewMode={reviewMode}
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
              onEdit={updateArrayField("key_topics")}
              reviewMode={reviewMode}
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
              onEdit={updateArrayField("notable_quotes")}
              reviewMode={reviewMode}
            >
              <div className="nx-list">{listItems(notable_quotes, "gold")}</div>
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
              onEdit={updateArrayField("pain_points")}
              reviewMode={reviewMode}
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
              onEdit={updateArrayField("recommendations")}
              reviewMode={reviewMode}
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
              onEdit={updateField("transcript")}
              reviewMode={reviewMode}
            >
              <div className="nx-transcript-text">{transcript}</div>
            </ResultCard>
          )}
        </div>
      </div>

      <div className="nx-section nx-finalize-section">
        {isFinalized && finalizedMeta ? (
          <div className="nx-finalized-strip">
            <div className="nx-finalized-strip-left">
              <span className="nx-finalized-icon" aria-hidden="true">
                ✓
              </span>
              <div>
                <div className="nx-finalized-label">Conversation Finalized</div>
                <div className="nx-finalized-meta">
                  {[
                    finalizedMeta.company_client,
                    finalizedMeta.contact_person,
                    CONVERSATION_TYPE_LABEL[finalizedMeta.conversation_type],
                  ]
                    .filter(Boolean)
                    .join(" · ")}

                  {safeArray(finalizedMeta.tags).length > 0 && (
                    <span className="nx-finalized-tags">
                      {safeArray(finalizedMeta.tags).map((t) => (
                        <span key={t} className="nx-finalized-tag">
                          {t}
                        </span>
                      ))}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              className="nx-finalize-re-btn"
              type="button"
              onClick={() => {
                setIsFinalized(false);
                setFinalizedMeta(null);
                setReviewMode(false);
                setConfirmOpen(true);
              }}
            >
              Edit
            </button>
          </div>
        ) : (
          <div className="nx-finalize-cta">
            <div className="nx-finalize-cta-text">
              <div className="nx-finalize-cta-title">Ready to finalize?</div>
              <div className="nx-finalize-cta-sub">
                Classify this conversation for CRM routing and future workflow
                integrations
              </div>
            </div>

            <button
              className="nx-finalize-btn"
              type="button"
              onClick={() => setConfirmOpen(true)}
            >
              <span aria-hidden="true">◈</span>
              Finalize Conversation
            </button>
          </div>
        )}
      </div>

      {reviewMode && (
        <div className="nx-section nx-finalize-section">
          <div className="nx-finalize-cta">
            <div className="nx-finalize-cta-text">
              <div className="nx-finalize-cta-title">
                Ready to complete review?
              </div>
              <div className="nx-finalize-cta-sub">
                Submit your reviewed and corrected analysis as the final
                approved record
              </div>
            </div>

            <button
              className="nx-finalize-btn nx-review-complete-btn"
              type="button"
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                });

                setReviewConfirmOpen(true);
              }}
            >
              <span aria-hidden="true">✓</span>
              Complete Review
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        results={results}
        title={title}
        company={company}
      />

      {reviewConfirmOpen && (
        <div
          className="nx-modal-backdrop nx-conf-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReviewConfirmOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Review Submission"
        >
          <div className="nx-modal nx-review-confirm-modal">
            <div className="nx-modal-header nx-conf-header">
              <div className="nx-modal-title-row">
                <div className="nx-conf-header-icon" aria-hidden="true">
                  ✓
                </div>
                <div>
                  <div className="nx-modal-label">Human Review</div>
                  <div className="nx-modal-title">Complete Review</div>
                </div>
              </div>

              <button
                className="nx-modal-close"
                onClick={() => setReviewConfirmOpen(false)}
                type="button"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="nx-modal-body nx-conf-body">
              <p className="nx-review-confirm-text">
                Are you sure you want to submit this reviewed analysis? This
                will create the final approved conversation record.
              </p>
            </div>

            <div className="nx-modal-footer nx-conf-footer">
              <div className="nx-modal-footer-hint nx-conf-footer-hint">
                Reviewed edits will be preserved in the approved record
              </div>

              <div className="nx-modal-footer-btns">
                <button
                  className="nx-modal-btn nx-modal-btn--cancel"
                  type="button"
                  onClick={() => setReviewConfirmOpen(false)}
                >
                  Cancel
                </button>

                <button
                  className="nx-modal-btn nx-conf-confirm-btn"
                  type="button"
                  onClick={handleReviewConfirm}
                >
                  ✓ &nbsp;Confirm Review
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSuccessToast && (
        <div className="nx-success-toast">
          <div className="nx-success-toast-icon">✓</div>

          <div className="nx-success-toast-content">
            <div className="nx-success-toast-title">Review Submitted</div>

            <div className="nx-success-toast-sub">
              Approved conversation archived successfully
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const CONVERSATION_TYPE_LABEL = {
  discovery_call: "Discovery Call",
  operations_review: "Operations Review",
  client_follow_up: "Client Follow-Up",
  internal_meeting: "Internal Meeting",
  sales_call: "Sales Call",
  support_complaint: "Support / Complaint",
  other: "Other",
};
