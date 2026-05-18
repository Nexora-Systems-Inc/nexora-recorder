/**
 * Upload an audio blob to the backend webhook and return the analysis response.
 *
 * Expected response JSON shape:
 * {
 *   transcript:       string,
 *   summary:          string,
 *   action_items:     string[],
 *   pain_points:      string[],
 *   recommendations:  string[]
 * }
 *
 * @param {object}   params
 * @param {Blob}     params.audioBlob      - The recorded audio
 * @param {string}   params.filename       - e.g. "recording_1234567890.webm"
 * @param {string}   params.title          - Conversation title
 * @param {string}   params.companyName    - Client / company name
 * @param {string}   params.webhookUrl     - Backend endpoint URL
 * @param {function} params.onProgress     - Called with (pct: number) 0→100
 * @param {AbortSignal} [params.signal]    - Optional AbortSignal to cancel upload
 * @returns {Promise<object>}              - Parsed analysis JSON
 */
export async function uploadAudio({
  audioBlob,
  filename,
  title,
  companyName,
  webhookUrl,
  onProgress,
  signal,
}) {
  const formData = new FormData();
  formData.append('audio', audioBlob, filename);
  formData.append('title', title || 'Untitled Recording');
  formData.append('company_name', companyName || '');
  formData.append('timestamp', new Date().toISOString());

  // Simulate a progress curve while the real request is in-flight.
  // Browsers don't expose upload progress for FormData in all environments,
  // so we animate a believable ramp and snap to 100% on completion.
  let simulatedPct = 0;
  let simStopped   = false;

  const sim = setInterval(() => {
    if (simStopped) return;
    if (simulatedPct < 90) {
      simulatedPct += Math.random() * 2.5 + 0.5;
      onProgress && onProgress(Math.min(90, simulatedPct));
    }
  }, 300);

  const stopSim = () => {
    simStopped = true;
    clearInterval(sim);
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      body:   formData,
      signal,          // honours AbortController from App.jsx
    });

    stopSim();
    onProgress && onProgress(100);

    if (!response.ok) {
      throw new Error(`Server returned ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (err) {
    stopSim();
    throw err; // re-throw — App.jsx handles AbortError and real errors separately
  }
}
