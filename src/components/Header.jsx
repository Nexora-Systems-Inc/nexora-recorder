import React from "react";

/**
 * App header with logo, state badge, and navigation.
 *
 * Props:
 *   appState        string  — current recorder phase (for state badge)
 *   screen          string  — current screen: 'recorder' | 'history' | 'viewer'
 *   onOpenHistory   function — navigate to history screen
 *   onBackToRecorder function — navigate back to recorder
 */
export function Header({
  appState = "standby",
  screen = "recorder",
  onOpenHistory,
  onBackToRecorder,
}) {
  const STATE_LABELS = {
    standby:    "Standby",
    recording:  "Recording",
    processing: "Processing",
    complete:   "Complete",
    error:      "Error",
  };

  const label = STATE_LABELS[appState] || "Standby";

  return (
    <header className="nx-header">
      {/* Logo */}
      <div className="nx-logo">
        <div className="nx-logo-mark" aria-hidden="true">◈</div>
        <div>
          <div className="nx-logo-name">NEXORA</div>
          <div className="nx-logo-sub">Recorder</div>
        </div>
      </div>

      {/* Right side nav */}
      <div className="nx-header-right">
        {/* History nav button */}
        {screen === "recorder" ? (
          <button
            className="nx-header-nav-btn"
            type="button"
            onClick={onOpenHistory}
            aria-label="Open conversation history"
          >
            <span className="nx-header-nav-icon" aria-hidden="true">≡</span>
            History
          </button>
        ) : (
          <button
            className="nx-header-nav-btn"
            type="button"
            onClick={onBackToRecorder}
            aria-label="Back to recorder"
          >
            <span className="nx-header-nav-icon" aria-hidden="true">●</span>
            Recorder
          </button>
        )}

        {/* State badge — only shown on recorder screen */}
        {screen === "recorder" && (
          <div className={`nx-state-badge nx-state-badge--${appState}`}>
            <div className={`nx-dot nx-dot--${appState}`} aria-hidden="true" />
            {label}
          </div>
        )}
      </div>
    </header>
  );
}
