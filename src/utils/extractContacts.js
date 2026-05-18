/**
 * extractContacts — derive plausible contact names from AI analysis results.
 *
 * Scans transcript, summary, action_items, important_updates, decisions_made,
 * and notable_quotes for proper nouns that look like person names.
 *
 * Returns a deduplicated array of strings, max 6, ordered by frequency.
 * Designed to be fast and dependency-free — pure string heuristics only.
 *
 * @param {object} results  — the full results object from state
 * @returns {string[]}
 */
export function extractContacts(results = {}) {
  if (!results) return [];

  const {
    transcript = '',
    summary = '',
    action_items = [],
    important_updates = [],
    decisions_made = [],
    notable_quotes = [],
    follow_up_needed = [],
    concerns_or_risks = [],
  } = results;

  // ── Collect all text to scan ─────────────────────────────────────
  const toStr = (val) => {
    if (typeof val === 'string') return val;
    if (Array.isArray(val)) return val.join(' ');
    return '';
  };

  const corpus = [
    transcript,
    summary,
    toStr(action_items),
    toStr(important_updates),
    toStr(decisions_made),
    toStr(notable_quotes),
    toStr(follow_up_needed),
    toStr(concerns_or_risks),
  ].join(' ');

  if (!corpus.trim()) return [];

  // ── Pattern 1: "User: Name:" style transcript speaker labels ─────
  // Matches "Name:" at start of a line where Name is 1-3 capitalised words
  const speakerPattern = /^([A-Z][a-z]+(?:\s[A-Z][a-z]+){0,2}):/gm;

  // ── Pattern 2: "contact [Name]", "spoke with [Name]", "follow up with [Name]"
  const relationalPattern =
    /(?:contact|spoke with|speaking with|call with|meeting with|follow up with|follow-up with|from|reach out to|talk to)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/g;

  // ── Pattern 3: Bare capitalised name pair (FirstName LastName) ────
  // Only grab pairs to reduce false positives from common capitalised nouns
  const namePairPattern = /\b([A-Z][a-z]{2,})\s([A-Z][a-z]{2,})\b/g;

  // ── Common false-positive words to exclude ────────────────────────
  const STOPWORDS = new Set([
    'The', 'This', 'That', 'They', 'There', 'These', 'Those',
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
    'January', 'February', 'March', 'April', 'June', 'July', 'August',
    'September', 'October', 'November', 'December',
    'WhatsApp', 'Google', 'Microsoft', 'Amazon', 'Apple', 'Facebook',
    'Nexora', 'Operations', 'Manager', 'Director', 'Client', 'Company',
    'User', 'Action', 'Follow', 'Important', 'Decision', 'Note', 'Key',
    'Please', 'Thank', 'Hello', 'Could', 'Would', 'Should', 'Also',
    'Service', 'Services', 'Field', 'Team', 'Project', 'Report',
  ]);

  const freq = {};

  const addCandidate = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    // Must be 2+ chars, not in stopwords, not a number
    const parts = trimmed.split(/\s+/);
    if (parts.some((p) => STOPWORDS.has(p))) return;
    if (parts.some((p) => /\d/.test(p))) return;
    if (trimmed.length < 3) return;
    // Normalise to title case
    const normalised = parts
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
      .join(' ');
    freq[normalised] = (freq[normalised] || 0) + 1;
  };

  // Run patterns
  let m;

  while ((m = speakerPattern.exec(corpus)) !== null) {
    const name = m[1];
    // Skip generic labels
    if (!['User', 'Speaker', 'Person', 'Client', 'Agent'].includes(name)) {
      addCandidate(name);
    }
  }

  while ((m = relationalPattern.exec(corpus)) !== null) {
    addCandidate(m[1]);
  }

  while ((m = namePairPattern.exec(corpus)) !== null) {
    addCandidate(`${m[1]} ${m[2]}`);
  }

  // Sort by frequency desc, deduplicate, limit to 6
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name)
    .slice(0, 6);
}
