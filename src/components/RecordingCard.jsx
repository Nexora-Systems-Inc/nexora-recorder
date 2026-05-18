import React from 'react';
import { formatDuration } from '../utils/formatters';

/**
 * Central recording control card.
 * Renders the timer, waveform visualizer, and action buttons.
 *
 * appState values: 'standby' | 'recording' | 'processing' | 'complete' | 'error'
 *
 * @param {{
 *   appState:    string,
 *   seconds:     number,
 *   waveLevels:  number[],
 *   onStart:     function,
 *   onStop:      function,
 *   onDemo:      function,
 *   onReset:     function,
 * }} props
 */
export function RecordingCard({
  appState,
  seconds,
  waveLevels,
  onStart,
  onStop,
  onDemo,
  onReset,
}) {
  const isRecording  = appState === 'recording';
  const isProcessing = appState === 'processing';
  const isComplete   = appState === 'complete';
  const isError      = appState === 'error';

  // Buttons that start a new recording are disabled while something is in-flight
  const startDisabled = isRecording || isProcessing;
  // Stop is only enabled while actively recording
  const stopDisabled  = !isRecording;

  const cardMod = isRecording
    ? 'nx-state-card--recording'
    : isProcessing
    ? 'nx-state-card--processing'
    : isComplete
    ? 'nx-state-card--complete'
    : isError
    ? 'nx-state-card--error'
    : '';

  const hintText = isRecording
    ? '● Recording active — both voices captured via microphone'
    : isProcessing
    ? 'Uploading and analyzing your conversation...'
    : isComplete
    ? '✓ Analysis complete — stored to Google Sheets'
    : isError
    ? '⚠ See error above — configure endpoint and retry'
    : 'Use speakerphone mode for best transcription quality';

  const hintActive = appState !== 'standby';

  return (
    <div
      className={`nx-state-card ${cardMod}`}
      role="region"
      aria-label="Recording control"
    >
      {/* Timer */}
      <div className="nx-timer-wrap">
        {isRecording && (
          <div className="nx-rec-rings" aria-hidden="true">
            <div className="nx-ring nx-ring--1" />
            <div className="nx-ring nx-ring--2" />
          </div>
        )}
        <div
          className={`nx-timer${isRecording ? ' nx-timer--recording' : ''}`}
          aria-label={`Recording time: ${formatDuration(seconds)}`}
        >
          {formatDuration(seconds)}
        </div>
      </div>

      {/* Waveform */}
      <div className="nx-wave" aria-hidden="true">
        {waveLevels.map((level, i) => (
          <div
            key={i}
            className="nx-wave-bar"
            style={{
              height: isRecording ? `${Math.max(3, level * 32)}px` : '3px',
              background: isRecording
                ? `rgba(224,107,90,${0.4 + level * 0.6})`
                : 'var(--nx-text-3)',
            }}
          />
        ))}
      </div>

      {/* Hint */}
      <p className={`nx-state-hint${hintActive ? ' nx-state-hint--active' : ''}`}>
        {hintText}
      </p>

      {/* Controls */}
      <div className="nx-controls">
        <button
          className="nx-btn-primary nx-btn-start"
          onClick={onStart}
          disabled={startDisabled}
          type="button"
          aria-label="Start recording"
        >
          ▶ &nbsp; Start Recording
        </button>

        <button
          className={`nx-btn-primary nx-btn-stop${isRecording ? ' nx-btn-stop--pulsing' : ''}`}
          onClick={onStop}
          disabled={stopDisabled}
          type="button"
          aria-label="Stop recording and analyze"
        >
          ■ &nbsp; Stop &amp; Analyze
        </button>

        <div className="nx-btn-row">
          <button
            className="nx-btn-secondary"
            onClick={onDemo}
            disabled={startDisabled}
            type="button"
            aria-label="Load demo data"
          >
            ⚡ Demo
          </button>

          {/* Show "New Recording" after complete or error so user can always retry */}
          {(isComplete || isError || isProcessing) && (
            <button
              className="nx-btn-secondary"
              onClick={onReset}
              type="button"
              aria-label="Start a new recording session"
            >
              ↺ New Recording
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
