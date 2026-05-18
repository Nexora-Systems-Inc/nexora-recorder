import React from 'react';

/**
 * Displays an error message in the operational red-tinted style.
 *
 * @param {{ message: string }} props
 */
export function ErrorBanner({ message }) {
  if (!message) return null;

  return (
    <div className="nx-section">
      <div className="nx-error" role="alert">
        <span aria-hidden="true">⚠&nbsp;&nbsp;</span>
        <span>{message}</span>
      </div>
    </div>
  );
}
