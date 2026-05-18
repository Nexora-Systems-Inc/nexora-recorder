import { useState, useCallback } from 'react';

/**
 * useClipboard — provides a copy function and a transient "copied" state.
 *
 * @param {number} resetMs  - How long to show the "copied" state (default 2000ms)
 * @returns {{ copy: function, copied: boolean }}
 */
export function useClipboard(resetMs = 2000) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(
    (text) => {
      if (!text) return;

      const doSet = () => {
        setCopied(true);
        setTimeout(() => setCopied(false), resetMs);
      };

      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(doSet).catch(() => fallback(text, doSet));
      } else {
        fallback(text, doSet);
      }
    },
    [resetMs]
  );

  return { copy, copied };
}

function fallback(text, cb) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand('copy');
    cb();
  } catch (_) {
    // silent — clipboard unavailable
  }
  document.body.removeChild(ta);
}
