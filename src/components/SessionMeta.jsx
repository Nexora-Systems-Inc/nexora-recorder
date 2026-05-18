import React, { useRef } from 'react';

/**
 * Session metadata and endpoint configuration inputs.
 *
 * @param {{
 *   title:         string,
 *   company:       string,
 *   webhookUrl:    string,
 *   onTitleChange:   function,
 *   onCompanyChange: function,
 *   onWebhookSave:   function,
 * }} props
 */
export function SessionMeta({
  title,
  company,
  webhookUrl,
  onTitleChange,
  onCompanyChange,
  onWebhookSave,
}) {
  const webhookRef = useRef(null);

  const handleSave = () => {
    const val = webhookRef.current?.value?.trim() || '/api/upload-audio';
    onWebhookSave(val);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave();
  };

  return (
    <section className="nx-section">
      <div className="nx-section-label">Session Details</div>

      <div className="nx-meta-grid">
        <div className="nx-field">
          <label className="nx-field-label" htmlFor="nx-title">
            Conversation Title
          </label>
          <input
            id="nx-title"
            className="nx-field-input"
            type="text"
            placeholder="Discovery Call — Acme Corp"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            autoComplete="off"
          />
        </div>

        <div className="nx-field">
          <label className="nx-field-label" htmlFor="nx-company">
            Company / Client
          </label>
          <input
            id="nx-company"
            className="nx-field-input"
            type="text"
            placeholder="Acme Corp"
            value={company}
            onChange={(e) => onCompanyChange(e.target.value)}
            autoComplete="off"
          />
        </div>
      </div>

      <div className="nx-endpoint-bar">
        <span className="nx-endpoint-label">ENDPOINT</span>
        <input
          ref={webhookRef}
          className="nx-endpoint-input"
          type="text"
          defaultValue={webhookUrl}
          placeholder="/api/upload-audio"
          onKeyDown={handleKeyDown}
          aria-label="Backend webhook URL"
        />
        <button
          className="nx-endpoint-btn"
          onClick={handleSave}
          type="button"
        >
          SET
        </button>
      </div>
    </section>
  );
}
