import React, { useState, useEffect, useRef, useCallback } from 'react';

/**
 * EditModal — polished modal overlay for editing card content.
 *
 * Supports two content types:
 *   'text'  — single textarea (summary, transcript, conversation_tone)
 *   'list'  — ordered list of editable rows with add/remove/reorder
 *
 * Props:
 *   isOpen       boolean
 *   onClose      () => void           — cancel, discard changes
 *   onSave       (newValue) => void   — save and close
 *   title        string               — card title shown in modal header
 *   pipColor     string               — accent color matching the card
 *   contentType  'text' | 'list'
 *   initialValue string | string[]    — current value from results state
 */
export function EditModal({
  isOpen,
  onClose,
  onSave,
  title,
  pipColor = 'var(--nx-gold)',
  contentType = 'list',
  initialValue,
}) {
  // Local draft state — committed only on Save
  const [textDraft, setTextDraft]   = useState('');
  const [listDraft, setListDraft]   = useState([]);
  const [isDirty,   setIsDirty]     = useState(false);

  const backdropRef  = useRef(null);
  const firstInputRef = useRef(null);

  // ── Sync draft from initialValue whenever modal opens ─────────────
  useEffect(() => {
    if (!isOpen) return;

    if (contentType === 'text') {
      setTextDraft(typeof initialValue === 'string' ? initialValue : '');
    } else {
      const arr = Array.isArray(initialValue)
        ? initialValue
        : typeof initialValue === 'string' && initialValue
        ? [initialValue]
        : [];
      // Ensure at least one empty row for a clean UX when list is empty
      setListDraft(arr.length > 0 ? [...arr] : ['']);
    }
    setIsDirty(false);
  }, [isOpen, contentType, initialValue]);

  // ── Focus first input when modal opens ────────────────────────────
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => firstInputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // ── Lock body scroll while modal is open ──────────────────────────
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // ── Keyboard: Escape to close ────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // ── Backdrop click: close only when clicking the backdrop itself ──
  const handleBackdropClick = useCallback((e) => {
    if (e.target === backdropRef.current) onClose();
  }, [onClose]);

  // ── Text handlers ─────────────────────────────────────────────────
  const handleTextChange = (e) => {
    setTextDraft(e.target.value);
    setIsDirty(true);
  };

  // ── List handlers ─────────────────────────────────────────────────
  const handleListItemChange = (index, value) => {
    setListDraft((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    setIsDirty(true);
  };

  const handleAddItem = () => {
    setListDraft((prev) => [...prev, '']);
    setIsDirty(true);
    // Focus the new input after render
    setTimeout(() => {
      const inputs = document.querySelectorAll('.nx-modal-list-input');
      inputs[inputs.length - 1]?.focus();
    }, 40);
  };

  const handleRemoveItem = (index) => {
    setListDraft((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length > 0 ? next : [''];
    });
    setIsDirty(true);
  };

  const handleMoveUp = (index) => {
    if (index === 0) return;
    setListDraft((prev) => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
    setIsDirty(true);
  };

  const handleMoveDown = (index) => {
    setListDraft((prev) => {
      if (index === prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
    setIsDirty(true);
  };

  // Enter key in list row → add new item
  const handleListKeyDown = (e, index) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // Insert after current index
      setListDraft((prev) => {
        const next = [...prev];
        next.splice(index + 1, 0, '');
        return next;
      });
      setIsDirty(true);
      setTimeout(() => {
        const inputs = document.querySelectorAll('.nx-modal-list-input');
        inputs[index + 1]?.focus();
      }, 40);
    }
    if (e.key === 'Backspace' && listDraft[index] === '' && listDraft.length > 1) {
      e.preventDefault();
      handleRemoveItem(index);
      setTimeout(() => {
        const inputs = document.querySelectorAll('.nx-modal-list-input');
        inputs[Math.max(0, index - 1)]?.focus();
      }, 40);
    }
  };

  // ── Save ─────────────────────────────────────────────────────────
  const handleSave = () => {
    if (contentType === 'text') {
      onSave(textDraft);
    } else {
      // Filter out blank rows on save
      const cleaned = listDraft.filter((s) => s.trim() !== '');
      onSave(cleaned);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={backdropRef}
      className="nx-modal-backdrop"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${title}`}
    >
      <div className="nx-modal">

        {/* ── Header ──────────────────────────────────────────── */}
        <div className="nx-modal-header">
          <div className="nx-modal-title-row">
            <div
              className="nx-modal-pip"
              style={{ background: pipColor }}
              aria-hidden="true"
            />
            <div>
              <div className="nx-modal-label">Editing</div>
              <div className="nx-modal-title">{title}</div>
            </div>
          </div>
          <button
            className="nx-modal-close"
            onClick={onClose}
            type="button"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* ── Content ─────────────────────────────────────────── */}
        <div className="nx-modal-body">

          {contentType === 'text' ? (

            /* Text editor */
            <textarea
              ref={firstInputRef}
              className="nx-modal-textarea"
              value={textDraft}
              onChange={handleTextChange}
              placeholder="Enter text..."
              rows={10}
              spellCheck
            />

          ) : (

            /* List editor */
            <div className="nx-modal-list">
              {listDraft.map((item, index) => (
                <div key={index} className="nx-modal-list-row">

                  <span className="nx-modal-list-num">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <input
                    ref={index === 0 ? firstInputRef : null}
                    className="nx-modal-list-input"
                    type="text"
                    value={item}
                    onChange={(e) => handleListItemChange(index, e.target.value)}
                    onKeyDown={(e) => handleListKeyDown(e, index)}
                    placeholder={`Item ${index + 1}...`}
                    spellCheck
                  />

                  <div className="nx-modal-list-actions">
                    <button
                      className="nx-modal-action-btn"
                      type="button"
                      onClick={() => handleMoveUp(index)}
                      disabled={index === 0}
                      aria-label="Move item up"
                      title="Move up"
                    >
                      ↑
                    </button>
                    <button
                      className="nx-modal-action-btn"
                      type="button"
                      onClick={() => handleMoveDown(index)}
                      disabled={index === listDraft.length - 1}
                      aria-label="Move item down"
                      title="Move down"
                    >
                      ↓
                    </button>
                    <button
                      className="nx-modal-action-btn nx-modal-action-btn--danger"
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      disabled={listDraft.length === 1 && item === ''}
                      aria-label="Remove item"
                      title="Remove"
                    >
                      ✕
                    </button>
                  </div>

                </div>
              ))}

              <button
                className="nx-modal-add-btn"
                type="button"
                onClick={handleAddItem}
              >
                + Add Item
              </button>
            </div>

          )}

        </div>

        {/* ── Footer ──────────────────────────────────────────── */}
        <div className="nx-modal-footer">
          <div className="nx-modal-footer-hint">
            {isDirty
              ? 'Unsaved changes'
              : contentType === 'list'
              ? 'Enter to add · Backspace to remove · ↑↓ to reorder'
              : 'Edit the text above'}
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
              className="nx-modal-btn nx-modal-btn--save"
              type="button"
              onClick={handleSave}
            >
              Save Changes
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
