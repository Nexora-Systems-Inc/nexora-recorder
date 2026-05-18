# Nexora Recorder

Internal AI-powered conversation capture and analysis tool.

Records VOIP/speakerphone conversations via browser microphone, uploads to an n8n backend, transcribes with OpenAI Whisper, analyzes with GPT-4o, stores results in Google Sheets, and returns a structured report.

---

## Quick Start

### 1. Install dependencies

```bash
cd nexora-recorder
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
REACT_APP_WEBHOOK_URL=https://your-n8n-instance.com/webhook/upload-audio
```

### 3. Run locally

```bash
npm start
```

Opens at `http://localhost:3000`.

> **Note:** MediaRecorder requires HTTPS in production. On localhost it works over HTTP.

---

## Project Structure

```
nexora-recorder/
├── public/
│   └── index.html                  # App shell, font imports
├── src/
│   ├── App.jsx                     # Root component, state orchestration
│   ├── index.js                    # React entry point
│   ├── components/
│   │   ├── Header.jsx              # Logo + live system state badge
│   │   ├── SessionMeta.jsx         # Title, company, webhook endpoint inputs
│   │   ├── RecordingCard.jsx       # Timer, waveform, start/stop controls
│   │   ├── ProcessingCard.jsx      # Animated upload/transcribe/analyze steps
│   │   ├── ResultsList.jsx         # All analysis output sections + export
│   │   ├── ResultCard.jsx          # Collapsible section card (used by ResultsList)
│   │   ├── ErrorBanner.jsx         # Error display
│   │   └── Footer.jsx              # App footer
│   ├── hooks/
│   │   ├── useRecorder.js          # MediaRecorder lifecycle hook
│   │   └── useClipboard.js         # Copy-to-clipboard with feedback
│   ├── services/
│   │   └── audioUpload.js          # multipart/form-data upload + progress
│   ├── utils/
│   │   ├── formatters.js           # Duration formatting, MIME detection, slugify
│   │   └── exporters.js            # PDF (HTML) and Markdown download
│   └── styles/
│       └── globals.css             # All CSS — variables, components, responsive
├── .env.example
├── .gitignore
└── package.json
```

---

## Environment Variables

| Variable                  | Required | Description                                           |
|---------------------------|----------|-------------------------------------------------------|
| `REACT_APP_WEBHOOK_URL`   | Yes      | Full URL to the n8n webhook endpoint                  |

Variables prefixed `REACT_APP_` are embedded at build time by Create React App.

---

## Backend Integration

### Audio upload endpoint

```
POST /api/upload-audio
Content-Type: multipart/form-data
```

**Form fields:**

| Field          | Type   | Description                         |
|----------------|--------|-------------------------------------|
| `audio`        | File   | Audio blob (.webm / .ogg / .mp4)    |
| `title`        | string | Conversation title                  |
| `company_name` | string | Client / company name               |
| `timestamp`    | string | ISO 8601 timestamp                  |

**Expected JSON response:**

```json
{
  "transcript":      "Full conversation text...",
  "summary":         "AI-generated summary...",
  "action_items":    ["Item 1", "Item 2"],
  "pain_points":     ["Pain 1", "Pain 2"],
  "recommendations": ["Rec 1", "Rec 2"]
}
```

### n8n Workflow Steps

1. **Webhook Trigger** — POST, binary data enabled
2. **OpenAI Audio node** — Whisper transcription, model `whisper-1`
3. **OpenAI Chat node** — GPT-4o analysis, returns structured JSON
4. **Google Sheets node** — Append row with all fields
5. **Respond to Webhook** — Return formatted JSON to frontend

### Google Sheets columns

```
timestamp | conversation_title | company_name | transcript | ai_summary |
action_items | pain_points | recommendations | systems_mentioned |
communication_methods | time_tracking_methods | workflow_bottlenecks |
automation_opportunities | raw_audio_file_reference
```

Arrays should be stored as JSON strings: `JSON.stringify(array)`.

---

## Build for Production

```bash
npm run build
```

Output goes to `build/`. This is a static site — host anywhere.

---

## Deployment Options

### Cloudflare Pages (recommended)

1. Push repo to GitHub
2. Connect repo in Cloudflare Pages dashboard
3. Build command: `npm run build`
4. Output directory: `build`
5. Add environment variable: `REACT_APP_WEBHOOK_URL`

### Netlify

1. Drag-and-drop the `build/` folder into Netlify drop zone, or connect repo
2. Build command: `npm run build`
3. Publish directory: `build`
4. Set `REACT_APP_WEBHOOK_URL` in Site Settings → Environment Variables

### Static server / nginx

```bash
npm run build
# Copy build/ to your server's web root
# Configure nginx to serve index.html for all routes
```

Example nginx snippet:
```nginx
server {
  listen 443 ssl;
  root /var/www/nexora-recorder/build;
  index index.html;
  location / { try_files $uri $uri/ /index.html; }
}
```

> **HTTPS is required** — the MediaRecorder API (microphone access) is blocked by browsers on plain HTTP outside of localhost.

---

## Android Chrome Notes

- Add to home screen for a cleaner, PWA-like experience
- Enable **speakerphone** on the VOIP call before tapping Start Recording
- Both the user's voice and the other participant's voice are captured through the device mic
- If microphone is silent: Settings → Apps → Chrome → Permissions → Microphone → Allow
- Samsung One UI: also check **Device Care → Permissions** if issues persist

---

## Dependencies

| Package           | Version   | Purpose                    |
|-------------------|-----------|----------------------------|
| react             | ^18.2.0   | UI framework               |
| react-dom         | ^18.2.0   | DOM rendering              |
| react-scripts     | 5.0.1     | CRA build tooling          |

No additional runtime dependencies. The project intentionally keeps the dependency surface minimal.
