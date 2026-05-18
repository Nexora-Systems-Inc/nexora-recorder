import React from 'react';

const STAGES = [
  { step: 'Securing audio file',             label: 'Uploading recording...' },
  { step: 'Running Whisper transcription',   label: 'Transcribing conversation...' },
  { step: 'Analyzing with GPT-4o',           label: 'Generating operational summary...' },
  { step: 'Appending to intelligence log',   label: 'Writing to Google Sheets...' },
];

/**
 * Processing feedback card shown while the backend is working.
 *
 * @param {{
 *   progress: number,    // 0-100
 *   stage:    number,    // 0-3 — index into STAGES
 * }} props
 */
export function ProcessingCard({ progress, stage }) {
  const currentLabel = STAGES[Math.min(stage, STAGES.length - 1)]?.label ?? 'Working...';

  return (
    <div className="nx-process-card" role="status" aria-live="polite">
      <div>
        <div className="nx-process-stage">Processing</div>
        <div className="nx-process-label">{currentLabel}</div>
      </div>

      {/* Progress bar */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '8px',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '1px',
              color: 'var(--nx-text-3)',
            }}
          >
            PROGRESS
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              color: 'var(--nx-gold)',
            }}
          >
            {Math.round(progress)}%
          </span>
        </div>
        <div className="nx-progress-track">
          <div
            className="nx-progress-fill"
            style={{ width: `${Math.min(100, progress)}%` }}
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      </div>

      {/* Step list */}
      <div className="nx-process-steps">
        {STAGES.map((s, i) => {
          const isDone   = i < stage;
          const isActive = i === stage;
          const cls = isDone
            ? 'nx-process-step nx-process-step--done'
            : isActive
            ? 'nx-process-step nx-process-step--active'
            : 'nx-process-step';

          return (
            <div key={s.step} className={cls}>
              <div className="nx-step-dot" aria-hidden="true" />
              <span>{s.step}</span>
              {isDone && (
                <span
                  style={{
                    marginLeft: 'auto',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    color: 'var(--nx-green)',
                  }}
                  aria-label="Done"
                >
                  ✓
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { STAGES };
