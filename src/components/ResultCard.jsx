import React, { useState } from 'react';
import { useClipboard } from '../hooks/useClipboard';
import { EditModal }    from './EditModal';

/**
 * Collapsible result card with inline Edit button.
 *
 * Props:
 *   onEdit         function | undefined  — (newValue) => void, called on Save
 *   contentType    'text' | 'list'       — drives the modal editor type
 *   editValue      string | string[]     — current value to seed the modal draft
 *   reviewMode     boolean               — when true, edit button is shown
 *
 * If onEdit is not provided OR reviewMode is false, the Edit button is hidden.
 */
export function ResultCard({
  title,
  pipColor,
  count       = null,
  defaultOpen = true,
  copyText    = null,
  onEdit,
  contentType = 'list',
  editValue,
  reviewMode  = false,
  children,
}) {
  const [open,      setOpen]      = useState(defaultOpen);
  const [modalOpen, setModalOpen] = useState(false);
  const { copy, copied }          = useClipboard();

  const handleEditSave = (newValue) => {
    setModalOpen(false);
    if (onEdit) onEdit(newValue);
  };

  // Edit button only shown when onEdit is provided AND reviewMode is active
  const showEdit = !!onEdit && reviewMode;

  return (
    <>
      <div className="nx-result-card">

        <div
          className="nx-card-header"
          onClick={() => setOpen((o) => !o)}
          role="button"
          tabIndex={0}
          aria-expanded={open}
          onKeyDown={(e) =>
            (e.key === 'Enter' || e.key === ' ') && setOpen((o) => !o)
          }
        >
          <div className="nx-card-title-row">
            <div
              className="nx-card-pip"
              style={{ background: pipColor }}
              aria-hidden="true"
            />
            <span className="nx-card-title">{title}</span>
            {count !== null && (
              <span className="nx-card-count">{count}</span>
            )}
          </div>

          <div className="nx-card-header-right">
            {showEdit && (
              <button
                className="nx-edit-btn"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setModalOpen(true);
                }}
                aria-label={`Edit ${title}`}
              >
                Edit
              </button>
            )}

            {copyText && (
              <button
                className="nx-copy-btn"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  copy(copyText);
                }}
                aria-label={copied ? 'Copied' : `Copy ${title}`}
              >
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            )}

            <span
              className={`nx-chev${open ? ' nx-chev--open' : ''}`}
              aria-hidden="true"
            >
              ▼
            </span>
          </div>
        </div>

        <div className={`nx-card-body${open ? '' : ' nx-card-body--closed'}`}>
          {children}
        </div>

      </div>

      {showEdit && (
        <EditModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSave={handleEditSave}
          title={title}
          pipColor={pipColor}
          contentType={contentType}
          initialValue={editValue}
        />
      )}
    </>
  );
}
