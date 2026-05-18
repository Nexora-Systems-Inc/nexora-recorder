import { useState, useRef, useCallback, useEffect } from 'react';
import { getSupportedMimeType, mimeToExtension } from '../utils/formatters';

/**
 * Recording states driven by this hook.
 * @typedef {'idle' | 'requesting' | 'recording' | 'stopped'} RecorderStatus
 */

/**
 * useRecorder — encapsulates MediaRecorder lifecycle.
 *
 * Design notes:
 * - statusRef mirrors the status state value so callbacks (onstop, stopRecording)
 *   always read the current value without needing to be re-created via useCallback
 *   deps. This prevents stale-closure bugs on repeated recording sessions.
 * - audioBlob is surfaced as both state (for re-render) AND via onStopCallback ref
 *   so App.jsx can react to it without blob-ref equality tricks that break on reset.
 * - resetRecorder tears down all live resources defensively — safe to call at any
 *   point including mid-recording or mid-processing.
 */
export function useRecorder() {
  const [status, setStatus]                   = useState('idle');
  const [seconds, setSeconds]                 = useState(0);
  const [audioBlob, setAudioBlob]             = useState(null);
  const [audioFilename, setAudioFilename]     = useState('');
  const [waveLevels, setWaveLevels]           = useState(Array(20).fill(0));
  const [permissionError, setPermissionError] = useState(null);

  // Ref mirror of status — lets stopRecording read current status without
  // being re-created every render (avoids stale closure across sessions).
  const statusRef        = useRef('idle');
  const mediaRecorderRef = useRef(null);
  const streamRef        = useRef(null);
  const chunksRef        = useRef([]);
  const timerRef         = useRef(null);
  const waveTimerRef     = useRef(null);

  // App.jsx registers this to be called with (blob, filename) when recording stops.
  // Using a ref means the callback is always current without being a useCallback dep.
  const onStopCallbackRef = useRef(null);

  const _setStatus = useCallback((s) => {
    statusRef.current = s;
    setStatus(s);
  }, []);

  const _clearTimers = useCallback(() => {
    clearInterval(timerRef.current);
    clearInterval(waveTimerRef.current);
    timerRef.current     = null;
    waveTimerRef.current = null;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      _clearTimers();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [_clearTimers]);

  const startRecording = useCallback(async () => {
    // Guard: don't start if already recording or requesting
    if (statusRef.current === 'recording' || statusRef.current === 'requesting') return;

    setPermissionError(null);
    setAudioBlob(null);
    setAudioFilename('');
    chunksRef.current = [];
    _setStatus('requesting');

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false, // preserve both sides of speakerphone call
          noiseSuppression: false,
          autoGainControl:  true,
          sampleRate:       44100,
          channelCount:     1,
        },
      });
    } catch (err) {
      setPermissionError(
        err.name === 'NotAllowedError'
          ? 'Microphone permission denied. Please allow microphone access and try again.'
          : `Microphone unavailable: ${err.message}`
      );
      _setStatus('idle');
      return;
    }

    streamRef.current = stream;

    const mimeType = getSupportedMimeType();
    const options  = mimeType ? { mimeType, audioBitsPerSecond: 128_000 } : {};
    const recorder = new MediaRecorder(stream, options);
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      // Stop all mic tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }

      // Only produce a blob if we weren't force-reset mid-recording
      if (statusRef.current === 'stopping') {
        const type     = recorder.mimeType || 'audio/webm';
        const ext      = mimeToExtension(type);
        const filename = `recording_${Date.now()}.${ext}`;
        const blob     = new Blob(chunksRef.current, { type });

        setAudioBlob(blob);
        setAudioFilename(filename);
        _setStatus('stopped');

        // Notify App.jsx directly — avoids the stale-ref blob effect pattern
        if (onStopCallbackRef.current) {
          onStopCallbackRef.current(blob, filename);
        }
      } else {
        // Was reset/cancelled — go straight back to idle
        _setStatus('idle');
      }
    };

    // Collect chunks every 5 s — keeps memory stable for long recordings
    recorder.start(5_000);
    _setStatus('recording');
    setSeconds(0);

    timerRef.current = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1_000);

    waveTimerRef.current = setInterval(() => {
      setWaveLevels(Array.from({ length: 20 }, () => Math.random()));
    }, 100);
  }, [_setStatus]); // timerRef, waveTimerRef are stable refs — not deps

  const stopRecording = useCallback(() => {
    // Read live status via ref — no stale closure possible
    if (statusRef.current !== 'recording') return;

    _clearTimers();
    setWaveLevels(Array(20).fill(0));
    _setStatus('stopping'); // sentinel so onstop knows it was intentional
    mediaRecorderRef.current.stop();
  }, [_setStatus, _clearTimers]);

  /**
   * Full teardown — safe to call at any point.
   * Stops mic, clears all timers, resets all state to idle.
   * Does NOT fire onStopCallback (caller is explicitly resetting).
   */
  const resetRecorder = useCallback(() => {
    clearInterval(timerRef.current);
    clearInterval(waveTimerRef.current);
    timerRef.current     = null;
    waveTimerRef.current = null;

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      statusRef.current = 'resetting';
      try { mediaRecorderRef.current.stop(); } catch (_) {}
    }
    mediaRecorderRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    chunksRef.current = [];

    _setStatus('idle');
    setSeconds(0);
    setAudioBlob(null);
    setAudioFilename('');
    setWaveLevels(Array(20).fill(0));
    setPermissionError(null);
  }, [_setStatus]); // refs (timerRef etc.) never change — no deps needed

  return {
    status,
    seconds,
    audioBlob,
    audioFilename,
    waveLevels,
    permissionError,
    onStopCallbackRef, // App.jsx writes a function here to receive (blob, filename)
    startRecording,
    stopRecording,
    resetRecorder,
  };
}
