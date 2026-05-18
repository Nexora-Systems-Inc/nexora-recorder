// ─────────────────────────────────────────────────────────────────────────────
// NEXORA RECORDER — Mock Conversation History Data
// Schema matches reviewed conversation payload from ResultsList.handleReviewConfirm
// ─────────────────────────────────────────────────────────────────────────────

export const MOCK_CONVERSATIONS = [
  {
    conversation_id: "conv_1716023400000",
    conversation_title: "Discovery Call — Operations Review",
    summary:
      "Discovery call with Sarah, Operations Manager at Meridian Field Services. Critical operational inefficiencies in field ops management. Manual data consolidation from 4 systems, no real-time technician visibility, 3-day invoice cycle delay impacting cash flow. Previous tooling failed — team defaults to WhatsApp. Core opportunity: unified ops platform with real-time tracking, automated invoicing, and WhatsApp-native integration.",
    conversation_tone:
      "Collaborative and candid. Sarah was forthcoming about internal struggles with visible urgency around cash flow concerns. No resistance to exploring new tooling — high openness to change.",
    important_updates: [
      "Invoice cycle delays now directly impacting monthly cash flow",
      "Previous CRM pilot abandoned after 60 days due to low adoption",
      "Operations team headcount increasing to 14 field technicians next quarter",
    ],
    decisions_made: [
      "Sarah to escalate platform evaluation to CFO by end of week",
      "Agreed to a technical deep-dive session in 5 business days",
    ],
    action_items: [
      "Schedule technical deep-dive to audit all 4 existing systems",
      "Prepare demo focused on WhatsApp integration and real-time field visibility",
      "Build ROI model based on 3-day invoice cycle reduction",
      "Send follow-up proposal within 48 hours",
      "Identify internal champion for pilot rollout",
    ],
    concerns_or_risks: [
      "Legacy CRM vendor contract runs until Q3 — migration complexity",
      "Low technical literacy across field team — onboarding risk",
      "Previous failed tooling has created internal skepticism",
    ],
    follow_up_needed: [
      "Confirm CFO involvement before deep-dive session",
      "Request access to current invoice workflow documentation",
    ],
    key_topics: [
      "Field operations visibility",
      "Invoice automation",
      "WhatsApp adoption",
      "Legacy CRM migration",
      "ROI modeling",
    ],
    notable_quotes: [
      "We're losing about three days on every invoice cycle because of data reconciliation issues",
      "Our team isn't technical at all — something simple is the priority",
      "People just kept using WhatsApp because it's familiar",
    ],
    pain_points: [
      "No real-time visibility into field technician locations or status",
      "Manual consolidation of 4 disconnected data sources takes 2–3 hours daily",
      "Invoice cycle delayed 3 days due to data reconciliation — direct cash flow impact",
      "Previous tooling failed due to low adoption",
      "Critical operations running through unstructured WhatsApp group chats",
    ],
    recommendations: [
      "Lead with WhatsApp-native integration to reduce adoption friction",
      "Build ROI case around 3-day invoice cycle acceleration",
      "Pilot with 2–3 field technicians before full rollout",
      "Design unified dashboard replacing all 4 current systems",
      "Preserve historical data via API connection to existing legacy CRM",
    ],
    transcript:
      "User: Hi Sarah, thanks for jumping on the call...\n\nSarah: Absolutely. Honestly, we've been struggling...",
    company_client: "Meridian Field Services",
    contact_person: "Sarah Chen",
    conversation_type: "discovery_call",
    tags: ["Operations", "Follow-Up", "Urgent"],
    notes: "High-priority account. CFO involvement expected next call.",
    finalized_at: "2026-05-15T14:32:00.000Z",
    reviewed_at: "2026-05-15T15:01:00.000Z",
    source: "nexora_recorder_reviewed",
  },
  {
    conversation_id: "conv_1715850600000",
    conversation_title: "Quarterly Operations Review — Q2 Planning",
    summary:
      "Internal quarterly review with the ops leadership team. Covered pipeline health, staffing gaps in the enterprise sales segment, and Q2 OKR alignment. Three of five Q1 objectives partially completed. Headcount freeze through June is impacting delivery capacity. Team aligned on shifting two enterprise accounts to a lighter-touch engagement model until H2.",
    conversation_tone:
      "Direct and data-driven. Some tension around missed Q1 targets but overall constructive energy. Team showed strong ownership of the path forward.",
    important_updates: [
      "Headcount freeze extended through end of June",
      "Two enterprise accounts moving to lighter-touch model",
      "Pipeline coverage at 2.3x — below the 3x target",
    ],
    decisions_made: [
      "Shift enterprise accounts Kestrel and Vanta to CSM-led engagement",
      "Reallocate 20% of AE capacity to mid-market segment",
      "Defer new SDR hires to Q3 pending board approval",
    ],
    action_items: [
      "Prepare account transition plan for Kestrel by May 22",
      "Update Q2 OKRs to reflect revised pipeline targets",
      "Schedule mid-market blitz week for June 9–13",
      "CFO to confirm Q3 headcount budget by May 30",
    ],
    concerns_or_risks: [
      "Kestrel account relationship at risk during transition — executive sponsor engaged",
      "Mid-market pivot requires updated ICP and messaging",
      "Pipeline shortfall could impact H1 revenue target",
    ],
    follow_up_needed: [
      "Board update slide deck needed by May 20",
      "Confirm Vanta CSM handoff protocol",
    ],
    key_topics: [
      "Q2 OKR alignment",
      "Pipeline coverage",
      "Headcount planning",
      "Enterprise account management",
      "Mid-market pivot",
    ],
    notable_quotes: [
      "We can't let the headcount freeze become an excuse for pipeline shortfalls",
      "Kestrel needs white-glove treatment even in the lighter-touch model",
    ],
    pain_points: [
      "Headcount freeze limiting delivery capacity through H1",
      "Pipeline coverage below 3x target threshold",
      "Enterprise accounts requiring high-touch engagement with limited staffing",
    ],
    recommendations: [
      "Prioritize mid-market expansion to compensate for enterprise slowdown",
      "Implement CSM-led playbook for de-risked enterprise management",
      "Fast-track board approval for Q3 hiring plan",
    ],
    transcript: "",
    company_client: "Internal",
    contact_person: "Marcus Webb",
    conversation_type: "operations_review",
    tags: ["Operations", "Client Management", "Follow-Up"],
    notes: "Board deck due May 20. High urgency.",
    finalized_at: "2026-05-13T10:15:00.000Z",
    reviewed_at: "2026-05-13T10:48:00.000Z",
    source: "nexora_recorder_reviewed",
  },
  {
    conversation_id: "conv_1715764200000",
    conversation_title: "Client Follow-Up — Billing Dispute Resolution",
    summary:
      "Follow-up call with Priya at Arrowhead Logistics regarding invoice discrepancy from March. Issue traced to a double-billing event on March 8th caused by a webhook retry bug in our billing integration. Credit of $4,200 issued and confirmed. Priya satisfied with resolution speed. Flagged one additional concern around SLA reporting transparency.",
    conversation_tone:
      "Initially tense but resolved positively. Priya appreciated the speed and transparency of the resolution. Ended on strong relationship terms.",
    important_updates: [
      "$4,200 billing credit processed and confirmed by finance",
      "Webhook retry bug identified as root cause — engineering fix deployed May 10",
      "SLA reporting gap flagged as secondary concern",
    ],
    decisions_made: [
      "Issue full credit for March double-billing event",
      "Schedule SLA reporting review call for Q3",
    ],
    action_items: [
      "Send credit confirmation email with invoice reference",
      "Engineering to confirm webhook fix deployed to production",
      "Schedule SLA reporting walkthrough for July",
      "Update account health score in CRM",
    ],
    concerns_or_risks: [
      "SLA reporting transparency still unresolved — potential churn signal",
      "Second billing incident in 6 months — pattern risk",
    ],
    follow_up_needed: [
      "Confirm credit reflected in next invoice",
      "Send SLA reporting calendar invite for Q3",
    ],
    key_topics: [
      "Billing dispute",
      "Credit resolution",
      "SLA reporting",
      "Account health",
      "Engineering fix",
    ],
    notable_quotes: [
      "I appreciate how quickly this was resolved — that matters to us",
      "The SLA reports feel like a black box — we need more transparency",
    ],
    pain_points: [
      "Double billing event eroded trust in billing accuracy",
      "SLA reporting lacks granularity clients expect",
    ],
    recommendations: [
      "Proactively notify clients of billing integration incidents going forward",
      "Enhance SLA report with client-facing breakdown view",
    ],
    transcript: "",
    company_client: "Arrowhead Logistics",
    contact_person: "Priya Nair",
    conversation_type: "client_follow_up",
    tags: ["Billing", "Client Management", "Technical"],
    notes: "Account health improved post-resolution. Monitor for SLA concern.",
    finalized_at: "2026-05-12T16:45:00.000Z",
    reviewed_at: null,
    source: "nexora_recorder",
  },
  {
    conversation_id: "conv_1715677800000",
    conversation_title: "Sales Call — Enterprise Platform Demo",
    summary:
      "Initial demo call with James at Vortex Infrastructure. Showcased core platform capabilities including real-time field tracking, automated dispatch, and integration layer. James engaged but flagged security and compliance requirements as primary concerns before any commitment. IT team needs to be involved. Strong interest in the mobile-first angle. Next step is a technical security review.",
    conversation_tone:
      "Inquisitive and cautious. James is clearly the technical decision-maker. Positive reaction to the product but systematic in his evaluation approach.",
    important_updates: [
      "Vortex requires SOC 2 Type II compliance documentation",
      "IT security review required before procurement process begins",
      "Company is evaluating 3 competing platforms simultaneously",
    ],
    decisions_made: [
      "James to involve IT security lead in next call",
      "Agreed to send compliance documentation pack within 48 hours",
    ],
    action_items: [
      "Send SOC 2 Type II documentation to James",
      "Schedule security review call with James + IT lead",
      "Prepare competitive comparison sheet",
      "Request security questionnaire from Vortex",
    ],
    concerns_or_risks: [
      "3-way competitive evaluation — Vortex is not exclusive",
      "Long procurement cycle expected — 60–90 days minimum",
      "IT security sign-off required before any commercial progress",
    ],
    follow_up_needed: [
      "Compliance docs delivery by May 14",
      "IT security call scheduling",
    ],
    key_topics: [
      "Security compliance",
      "SOC 2 Type II",
      "Competitive evaluation",
      "Mobile-first UX",
      "Enterprise procurement",
    ],
    notable_quotes: [
      "The mobile-first approach is exactly what our field teams need",
      "Security and compliance aren't negotiable — we need the documentation first",
    ],
    pain_points: [
      "Current tools lack mobile-first field interface",
      "Compliance process creates extended procurement timelines",
    ],
    recommendations: [
      "Lead with compliance credentials in next touchpoint",
      "Accelerate security questionnaire completion to compress evaluation timeline",
      "Prepare head-to-head comparison addressing top 3 competing platforms",
    ],
    transcript: "",
    company_client: "Vortex Infrastructure",
    contact_person: "James Okafor",
    conversation_type: "sales_call",
    tags: ["Technical", "Follow-Up", "Pricing"],
    notes: "Competitive eval — move fast on compliance docs.",
    finalized_at: "2026-05-11T11:00:00.000Z",
    reviewed_at: "2026-05-11T11:42:00.000Z",
    source: "nexora_recorder_reviewed",
  },
  {
    conversation_id: "conv_1715591400000",
    conversation_title: "Internal Meeting — Product Roadmap Sync",
    summary:
      "Weekly product and engineering sync covering roadmap priorities for May and June. Team agreed to deprioritize the reporting module in favor of accelerating the dispatch automation feature based on recent customer feedback. Three bugs from the April release remain open — two critical, one minor. Sprint velocity slightly below target due to two team members on leave.",
    conversation_tone:
      "Efficient and focused. Team aligned quickly on trade-offs. No major disagreements. Energy slightly lower than usual given the sprint pressures.",
    important_updates: [
      "Dispatch automation moved to top roadmap priority",
      "Reporting module deprioritized to Q3",
      "Two critical bugs from April release still open",
    ],
    decisions_made: [
      "Deprioritize reporting module — push to Q3",
      "Assign two senior engineers to critical bug remediation",
      "Extend current sprint by 2 days to absorb backlog",
    ],
    action_items: [
      "Assign critical bug fixes to senior engineers by EOD",
      "Update public roadmap by May 15",
      "Send customer notification about reporting timeline shift",
      "Schedule sprint retrospective for May 16",
    ],
    concerns_or_risks: [
      "Two open critical bugs visible to enterprise clients",
      "Reporting delay may trigger churn conversations with affected accounts",
      "Sprint velocity gap if leave continues",
    ],
    follow_up_needed: [
      "Bug status update by May 13",
      "Customer notification draft by May 14",
    ],
    key_topics: [
      "Roadmap prioritization",
      "Dispatch automation",
      "Bug remediation",
      "Sprint planning",
      "Customer communication",
    ],
    notable_quotes: [],
    pain_points: [
      "Two critical bugs impacting enterprise client experience",
      "Sprint velocity below target due to unplanned leave",
    ],
    recommendations: [
      "Proactively communicate roadmap shift to affected customers",
      "Staff up bug remediation to prevent further enterprise exposure",
    ],
    transcript: "",
    company_client: "Internal",
    contact_person: "Dev Team",
    conversation_type: "internal_meeting",
    tags: ["Technical", "Scheduling"],
    notes: "Bug fix update needed by May 13.",
    finalized_at: "2026-05-10T09:30:00.000Z",
    reviewed_at: null,
    source: "nexora_recorder",
  },
];
