import { downloadBlob, slugify } from './formatters';

/**
 * Download results as a Markdown (.md) file.
 *
 * @param {{ summary, action_items, pain_points, recommendations, transcript }} results
 * @param {string} title
 * @param {string} company
 */
export function exportMarkdown(results, title, company) {
  const ts = new Date().toLocaleString();
  const label = title || 'Nexora Report';

  const fmtList = (arr) =>
    (arr || []).map((item, i) => `${i + 1}. ${item}`).join('\n');

  const md = [
    `# ${label}`,
    '',
    `**Company:** ${company || 'N/A'}  `,
    `**Date:** ${ts}`,
    '',
    '---',
    '',
    '## Summary',
    '',
    results.summary || '',
    '',
    '---',
    '',
    '## Action Items',
    '',
    fmtList(results.action_items),
    '',
    '---',
    '',
    '## Pain Points',
    '',
    fmtList(results.pain_points),
    '',
    '---',
    '',
    '## Recommendations',
    '',
    fmtList(results.recommendations),
    '',
    '---',
    '',
    '## Full Transcript',
    '',
    results.transcript || '',
  ].join('\n');

  const blob = new Blob([md], { type: 'text/markdown' });
  downloadBlob(blob, `${slugify(label)}_${Date.now()}.md`);
}

/**
 * Download results as a printable HTML report (opens print dialog).
 *
 * @param {{ summary, action_items, pain_points, recommendations, transcript }} results
 * @param {string} title
 * @param {string} company
 */
export function exportPDF(results, title, company) {
  const ts = new Date().toLocaleString();
  const label = title || 'Nexora Report';

  const fmtRows = (arr, accentColor) =>
    (arr || [])
      .map(
        (item, i) => `
        <tr>
          <td style="padding:7px 10px;color:#aaa;font-family:monospace;font-size:11px;
                     white-space:nowrap;vertical-align:top;">${String(i + 1).padStart(2, '0')}</td>
          <td style="padding:7px 10px;font-size:13px;line-height:1.65;
                     border-left:2px solid ${accentColor};">${item}</td>
        </tr>`
      )
      .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${label}</title>
  <style>
    body { font-family:'Segoe UI',system-ui,sans-serif; color:#1a1a2e; background:#fff; margin:0; padding:0; }
    .pg  { max-width:780px; margin:0 auto; padding:44px; }
    .hdr { border-bottom:3px solid #1e3058; padding-bottom:22px; margin-bottom:32px; }
    .brand { font-family:monospace; font-size:11px; letter-spacing:3px; color:#999;
             text-transform:uppercase; margin-bottom:8px; }
    h1 { font-size:22px; font-weight:600; color:#0f1a2e; margin:0 0 6px; }
    .meta { font-size:12px; color:#999; }
    .sec { margin-bottom:28px; }
    .sec-title { font-family:monospace; font-size:10px; letter-spacing:2px; text-transform:uppercase;
                 color:#777; border-bottom:1px solid #eee; padding-bottom:6px; margin-bottom:12px; }
    .summary { background:#f8fafc; border-left:3px solid #c9a84c; padding:14px 18px;
               font-size:14px; line-height:1.8; color:#334155; border-radius:0 6px 6px 0; }
    table  { width:100%; border-collapse:collapse; }
    .tx    { background:#f8fafc; padding:16px; border-radius:6px;
             font-size:12px; line-height:1.9; color:#475569; white-space:pre-wrap; }
    .footer { margin-top:40px; padding-top:14px; border-top:1px solid #eee;
              font-size:10px; color:#bbb; font-family:monospace; text-align:center; }
    @media print { .pg { padding:20px; } }
  </style>
</head>
<body>
  <div class="pg">
    <div class="hdr">
      <div class="brand">Nexora Recorder — Intelligence Report</div>
      <h1>${label}</h1>
      <div class="meta">Company: ${company || 'N/A'} &nbsp;|&nbsp; Generated: ${ts}</div>
    </div>

    <div class="sec">
      <div class="sec-title">AI Summary</div>
      <div class="summary">${results.summary || ''}</div>
    </div>

    <div class="sec">
      <div class="sec-title">Action Items</div>
      <table>${fmtRows(results.action_items, '#3b82f6')}</table>
    </div>

    <div class="sec">
      <div class="sec-title">Pain Points</div>
      <table>${fmtRows(results.pain_points, '#e06b5a')}</table>
    </div>

    <div class="sec">
      <div class="sec-title">Recommendations</div>
      <table>${fmtRows(results.recommendations, '#4ee2a1')}</table>
    </div>

    <div class="sec">
      <div class="sec-title">Full Transcript</div>
      <div class="tx">${results.transcript || ''}</div>
    </div>

    <div class="footer">Nexora Recorder &nbsp;|&nbsp; ${ts}</div>
  </div>
  <script>window.onload = () => window.print();\u003c/script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  downloadBlob(blob, `${slugify(label)}_report.html`);
}
