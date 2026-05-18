import React, { useState, useRef, useCallback, useEffect } from "react";

import { Header } from "./components/Header";
import { SessionMeta } from "./components/SessionMeta";
import { RecordingCard } from "./components/RecordingCard";
import { ProcessingCard } from "./components/ProcessingCard";
import { ResultsList } from "./components/ResultsList";
import { ErrorBanner } from "./components/ErrorBanner";
import { Footer } from "./components/Footer";
import { ConversationHistory } from "./components/ConversationHistory";
import { ConversationViewer } from "./components/ConversationViewer";

import { useRecorder } from "./hooks/useRecorder";
import { uploadAudio } from "./services/audioUpload";
import { MOCK_CONVERSATIONS } from "./data/mockConversations";

// ---------------------------------------------------------------------------
// DEMO DATA
// ---------------------------------------------------------------------------
const DEMO_RESULTS = {
  transcript:
    "User: Hi Sarah, thanks for jumping on the call. I wanted to discuss the current state of your field operations tracking.\n\n" +
    "Sarah: Absolutely. Honestly, we've been struggling. Right now everything is in spreadsheets and it's a nightmare to consolidate. Half the time I don't know where a technician is until they call in.\n\n" +
    "User: How long does it typically take to get an end-of-day report together?\n\n" +
    "Sarah: At least two hours, sometimes three. We're pulling data from four different systems — our legacy CRM, the field reps' personal spreadsheets, a WhatsApp group chat, and then our invoicing software. It's completely manual.\n\n" +
    "User: What's the biggest bottleneck right now?\n\n" +
    "Sarah: Definitely visibility. And invoicing delays. We're losing about three days on every invoice cycle because of data reconciliation issues. That's directly impacting cash flow.\n\n" +
    "User: Have you looked at any tools to address this?\n\n" +
    "Sarah: We tried a couple of things but the adoption was terrible. People just kept using WhatsApp because it's familiar. We need something that meets them where they are.\n\n" +
    "User: What would an ideal solution look like for you?\n\n" +
    "Sarah: Real-time visibility. Automated invoice triggers. And honestly — something simple. Our team isn't technical at all.",

  summary:
    "Discovery call with Sarah, Operations Manager at Meridian Field Services. The organization is experiencing critical operational inefficiencies in field operations management. Primary issues center around manual data consolidation from 4 disconnected systems, lack of real-time technician visibility, and a 3-day invoice cycle delay causing direct cash flow impact. Previous tooling failed due to poor adoption — team defaults to WhatsApp. Core opportunity: unified ops platform with real-time tracking, automated invoicing, and WhatsApp-native integration.",

  action_items: [
    "Schedule technical deep-dive to audit all 4 existing systems",
    "Prepare demo focused on WhatsApp integration and real-time field visibility",
    "Build ROI model based on 3-day invoice cycle reduction",
    "Send follow-up proposal within 48 hours",
    "Identify internal champion for pilot rollout",
  ],

  pain_points: [
    "No real-time visibility into field technician locations or status",
    "Manual consolidation of 4 disconnected data sources takes 2–3 hours daily",
    "Invoice cycle delayed 3 days due to data reconciliation — direct cash flow impact",
    "Previous tooling failed due to low adoption resistance",
    "Critical operations running through unstructured WhatsApp group chats",
  ],

  recommendations: [
    "Lead with WhatsApp-native integration to reduce adoption friction",
    "Build ROI case around 3-day invoice cycle acceleration",
    "Pilot with 2–3 field technicians before full rollout",
    "Design unified dashboard replacing all 4 current systems in a single view",
    "Preserve historical data via API connection to existing legacy CRM",
  ],
};

// ---------------------------------------------------------------------------
// App-level state machine
// ---------------------------------------------------------------------------

export default function App() {
  // Navigation state: 'recorder' | 'history' | 'viewer'
  const [screen, setScreen] = useState("recorder");
  const [selectedConversation, setSelectedConversation] = useState(null);

  const [appPhase, setAppPhase] = useState("standby");
  const [uploadPct, setUploadPct] = useState(0);
  const [uploadStage, setUploadStage] = useState(0);
  const [results, setResults] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [webhookUrl, setWebhookUrl] = useState(
    "https://midnightslider.app.n8n.cloud/webhook/upload-audio",
  );

  const webhookRef = useRef(webhookUrl);
  const titleRef = useRef(title);
  const companyRef = useRef(company);

  useEffect(() => {
    webhookRef.current = webhookUrl;
  }, [webhookUrl]);
  useEffect(() => {
    titleRef.current = title;
  }, [title]);
  useEffect(() => {
    companyRef.current = company;
  }, [company]);

  const abortRef = useRef(null);

  const {
    status: recorderStatus,
    seconds,
    waveLevels,
    permissionError,
    onStopCallbackRef,
    startRecording,
    stopRecording,
    resetRecorder,
  } = useRecorder();

  // ------------------------------------------------------------------
  // Upload Handler
  // ------------------------------------------------------------------

  const handleUpload = useCallback(async (blob, filename) => {
    setAppPhase("processing");
    setUploadPct(0);
    setUploadStage(0);
    setErrorMsg(null);
    setResults(null);

    abortRef.current = new AbortController();

    try {
      const data = await uploadAudio({
        audioBlob: blob,
        filename: filename || `recording_${Date.now()}.webm`,
        title: titleRef.current,
        companyName: companyRef.current,
        webhookUrl: webhookRef.current,
        signal: abortRef.current.signal,

        onProgress: (pct) => {
          setUploadPct(pct);

          if (pct < 15) {
            setUploadStage(0);
          } else if (pct < 50) {
            setUploadStage(1);
          } else if (pct < 82) {
            setUploadStage(2);
          } else {
            setUploadStage(3);
          }
        },
      });

      const conversationId = data.conversation_id || `conv_${Date.now()}`;

      setResults({
        ...data,
        conversation_id: conversationId,
        important_updates: data.important_updates || [],
        decisions_made: data.decisions_made || [],
        action_items: data.action_items || [],
        concerns_or_risks: data.concerns_or_risks || [],
        follow_up_needed: data.follow_up_needed || [],
        key_topics: data.key_topics || [],
        notable_quotes: data.notable_quotes || [],
        pain_points: data.pain_points || [],
        recommendations: data.recommendations || [],
      });

      setAppPhase("complete");
    } catch (err) {
      if (err.name === "AbortError") return;

      const msg = err.message.includes("404")
        ? "Backend not connected yet (404). Configure your webhook URL above and try again."
        : `Upload failed: ${err.message}`;

      setErrorMsg(msg);
      setAppPhase("error");
    } finally {
      abortRef.current = null;
    }
  }, []);

  // ------------------------------------------------------------------
  // Register Upload Handler
  // ------------------------------------------------------------------

  useEffect(() => {
    onStopCallbackRef.current = handleUpload;
  }, [onStopCallbackRef, handleUpload]);

  // ------------------------------------------------------------------
  // Permission Errors
  // ------------------------------------------------------------------

  useEffect(() => {
    if (permissionError) {
      setErrorMsg(permissionError);
      setAppPhase("error");
    }
  }, [permissionError]);

  // ------------------------------------------------------------------
  // Recorder Status Sync
  // ------------------------------------------------------------------

  useEffect(() => {
    if (recorderStatus === "recording") {
      setAppPhase("recording");
      setErrorMsg(null);
    }

    if (recorderStatus === "requesting") {
      setAppPhase("standby");
    }
  }, [recorderStatus]);

  // ------------------------------------------------------------------
  // Reset
  // ------------------------------------------------------------------

  const handleReset = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }

    resetRecorder();

    setAppPhase("standby");
    setUploadPct(0);
    setUploadStage(0);
    setResults(null);
    setErrorMsg(null);
  }, [resetRecorder]);

  // ------------------------------------------------------------------
  // New Recording
  // ------------------------------------------------------------------

  const handleNewRecording = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }

    resetRecorder();

    setAppPhase("standby");
    setUploadPct(0);
    setUploadStage(0);
    setResults(null);
    setErrorMsg(null);
  }, [resetRecorder]);

  // ------------------------------------------------------------------
  // Demo
  // ------------------------------------------------------------------

  const handleDemo = useCallback(() => {
    handleReset();

    setTitle("Discovery Call — Operations Review");
    setCompany("Meridian Field Services");

    setResults(DEMO_RESULTS);

    setAppPhase("complete");
  }, [handleReset]);

  // ------------------------------------------------------------------
  // Start Recording
  // ------------------------------------------------------------------

  const handleStart = useCallback(() => {
    setErrorMsg(null);
    setResults(null);
    setUploadPct(0);
    setUploadStage(0);

    startRecording();
  }, [startRecording]);

  // ------------------------------------------------------------------
  // Navigation
  // ------------------------------------------------------------------

  const handleOpenHistory = useCallback(() => {
    setScreen("history");
    setSelectedConversation(null);
  }, []);

  const handleSelectConversation = useCallback((conversation) => {
    setSelectedConversation(conversation);
    setScreen("viewer");
  }, []);

  const handleBackFromViewer = useCallback(() => {
    setScreen("history");
    setSelectedConversation(null);
  }, []);

  const handleBackToRecorder = useCallback(() => {
    setScreen("recorder");
  }, []);

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------

  return (
    <div className="nx-shell">
      <Header
        appState={appPhase}
        screen={screen}
        onOpenHistory={handleOpenHistory}
        onBackToRecorder={handleBackToRecorder}
      />

      {/* ── History Screen ─────────────────────────────────── */}
      {screen === "history" && (
        <ConversationHistory
          conversations={MOCK_CONVERSATIONS}
          onSelectConversation={handleSelectConversation}
        />
      )}

      {/* ── Viewer Screen ──────────────────────────────────── */}
      {screen === "viewer" && (
        <ConversationViewer
          conversation={selectedConversation}
          onBack={handleBackFromViewer}
        />
      )}

      {/* ── Recorder Screen ────────────────────────────────── */}
      {screen === "recorder" && (
        <>
          <SessionMeta
            title={title}
            company={company}
            webhookUrl={webhookUrl}
            onTitleChange={setTitle}
            onCompanyChange={setCompany}
            onWebhookSave={setWebhookUrl}
          />

          <ErrorBanner message={errorMsg} />

          <section className="nx-section">
            <div className="nx-section-label">Recording Control</div>

            <RecordingCard
              appState={appPhase}
              seconds={seconds}
              waveLevels={waveLevels}
              onStart={handleStart}
              onStop={stopRecording}
              onDemo={handleDemo}
              onReset={handleNewRecording}
            />

            {appPhase === "processing" && (
              <ProcessingCard progress={uploadPct} stage={uploadStage} />
            )}
          </section>

          {appPhase === "complete" && results && (
            <ResultsList
              results={results}
              setResults={setResults}
              title={title}
              company={company}
            />
          )}
        </>
      )}

      <Footer />
    </div>
  );
}
