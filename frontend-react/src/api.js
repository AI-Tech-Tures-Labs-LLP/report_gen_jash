// API client for the backend. The main entry is askStream() which calls the
// backend /ask endpoint (intent router) and streams SSE events back.

import { getAuthHeaders } from "./auth.js";
import { apiUrl } from "./config.js";
import { getHardcodedReport } from "./hardcodedReports.js";
import { getCannedChatReport } from "./cannedChatReports.js";

/**
 * Pretty-print the pipeline cost/speed metrics to the dev-tools console.
 * Backend attaches `metrics` (from _build_metrics) to every chat + report
 * response. We surface the REAL numbers — USD cost, wall-clock seconds, token
 * counts, cache hit-rate, and a per-agent table — not a true/false summary.
 */
export function logMetrics(metrics, source = "request") {
  if (!metrics || typeof metrics !== "object") return;
  const usd = Number(metrics.estimated_cost_usd || 0);
  const secs = (Number(metrics.total_time_ms || 0) / 1000).toFixed(1);
  const fmtN = (n) => Number(n || 0).toLocaleString("en-US");

  const title =
    `%c⚡ ${source} cost & speed  ·  $${usd.toFixed(6)}  ·  ${secs}s  ·  ` +
    `${fmtN(metrics.total_tokens)} tokens  ·  cache ${metrics.cache_hit_rate_pct ?? 0}%`;
  console.groupCollapsed(title, "color:#7c3aed;font-weight:bold");

  console.log(
    `%cTotals%c  cost=$${usd.toFixed(6)}   time=${secs}s   agent_calls=${metrics.agent_calls ?? 0}`,
    "color:#0ea5e9;font-weight:bold", "color:inherit"
  );
  console.log(
    `Tokens  in=${fmtN(metrics.total_input_tokens)}  out=${fmtN(metrics.total_output_tokens)}  ` +
    `cache_read=${fmtN(metrics.total_cache_read_tokens)}  cache_write=${fmtN(metrics.total_cache_creation_tokens)}  ` +
    `(hit-rate ${metrics.cache_hit_rate_pct ?? 0}%)`
  );

  // Per-agent breakdown as a real table (sortable, expandable in dev-tools).
  if (Array.isArray(metrics.agents) && metrics.agents.length) {
    const rows = metrics.agents.map((a) => ({
      agent: a.agent,
      model: a.model,
      "time (s)": (Number(a.elapsed_ms || 0) / 1000).toFixed(1),
      rounds: a.tool_rounds,
      in: a.input_tokens,
      out: a.output_tokens,
      cache_read: a.cache_read_tokens,
      "cost ($)": Number(a.cost_usd || 0).toFixed(6),
    }));
    console.table(rows);
  }
  console.groupEnd();
}

/**
 * Stream the /ask endpoint. Calls onEvent(event) for every SSE event:
 *   {stage:"routing"|"routed"|"report_generating"|"analyze"|"sql"|"execute"|"interpret"|"complete", data:{...}}
 * Resolves with the final "complete" event's data (or null).
 */
export async function askStream(question, conversationId, onEvent, signal) {
  // Every chat question goes to the real backend (live SQL, accuracy gates, real data).
  // NOTE: a previous frontend short-circuit (getHardcodedSqlQuery) faked answers with
  // hardcoded demo data for questions containing substrings like "aov"/"po"/"stock",
  // bypassing the backend entirely. That was removed — it served fabricated numbers with
  // no query behind them. Do NOT reintroduce it for chat.
  const res = await fetch(apiUrl("/ask"), {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ question, conversation_id: conversationId }),
    signal,
  });
  if (!res.ok || !res.body) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalData = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      try {
        const event = JSON.parse(line.slice(6));
        if (event.stage === "complete") finalData = event.data;
        if (onEvent) onEvent(event);
      } catch {
        /* ignore malformed chunk */
      }
    }
  }
  if (finalData && finalData.metrics) logMetrics(finalData.metrics, "chat");
  return finalData;
}

// How long to stall a hardcoded report before resolving it. Applies to all five
// canned reports (sales performance / gold analysis / customer analytics /
// vendor and po / monthly revenue) — they're matched in getHardcodedReport and
// returned from memory, so without this they'd appear instantly.
// Also applies to the three canned chat reports (cannedChatReports.js).
const HARDCODED_REPORT_DELAY_MS = 10_000;

/** Generate a full report directly (used by the "Generate Report" button). */
export async function generateReport(question) {
  // Exact-match first: the "Generate Report" button under three of the canned
  // chat answers (total revenue / top sales hunter / raw material stock) returns
  // a pre-generated report. Then the substring-matched report chips.
  const hardcoded = getCannedChatReport(question) || getHardcodedReport(question);
  if (hardcoded) {
    // Hold the canned report behind a delay so the progress UI plays through
    // instead of snapping to a finished report — a real generation takes far
    // longer than an object lookup.
    return new Promise((resolve) => setTimeout(() => resolve(hardcoded), HARDCODED_REPORT_DELAY_MS));
  }

  const res = await fetch(apiUrl("/report"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) {
    // Extract the real error detail from FastAPI's error response
    const errBody = await res.json().catch(() => ({}));
    const detail = errBody.detail || errBody.error || "Report generation failed";
    // Friendly message for the API quota limit error
    if (typeof detail === "string" && detail.includes("API usage limits")) {
      const match = detail.match(/2026-\d{2}-\d{2}/);
      const date = match ? match[0] : "soon";
      throw new Error(`⚠️ Claude API usage limit reached. Access will be restored on ${date}. Please try again later.`);
    }
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
  }
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  if (data.metrics) logMetrics(data.metrics, "report");
  return data;
}

/** Persist a generated report to MongoDB (source of truth) and open the view tab.
 *
 * Reports are NO LONGER mirrored to localStorage — the report-view tab fetches from
 * MongoDB via GET /reports/<id>. This makes MongoDB the single source of truth
 * (cross-device, user-scoped, no ~5MB quota / cross-user-leak problems that the old
 * localStorage keys had).
 *
 * The tab is opened SYNCHRONOUSLY (awaiting the save first would move the open into a
 * promise callback and browsers block that as a popup). The Mongo save runs in the
 * background; the viewer retries its fetch briefly to cover the save still being
 * in flight. Theme is passed on the URL so the viewer needs no localStorage at all.
 */
export function openReport(question, reportData, convId) {
  const reportId = "rpt_" + Date.now();
  // Persist to MongoDB in the background (fire-and-forget; viewer retries if it races).
  syncReportToMongo(reportId, question, reportData, convId);
  const theme = document.documentElement.getAttribute("data-theme") || "light";
  window.open(`/report-view?id=${reportId}&theme=${theme}`, "_blank");
  return reportId;
}

/** Fetch a saved report by id from MongoDB (the source of truth for the viewer).
 *
 * Retries briefly on 404: openReport opens the viewer tab immediately while the
 * background save may still be in flight, so a first-load 404 is expected and
 * transient. Throws only after the retries are exhausted (genuine "not found").
 */
export async function fetchReport(reportId, { retries = 6, delayMs = 400 } = {}) {
  const { getAuthHeaders } = await import("./auth.js");
  let lastStatus = 0;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(apiUrl(`/reports/${encodeURIComponent(reportId)}`), {
      headers: getAuthHeaders(),
    });
    if (res.ok) return res.json();
    lastStatus = res.status;
    // 404 right after open = save still racing; wait and retry. Other errors: stop.
    if (res.status !== 404) break;
    if (attempt < retries) await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error(lastStatus === 404 ? "Report not found" : `HTTP ${lastStatus}`);
}

/** Patch a saved report's data in MongoDB (used when the viewer edits a report, so
 *  the change survives reload — the viewer keeps no localStorage copy). Fire-and-forget. */
export async function updateReportData(reportId, reportData) {
  try {
    const { getAuthHeaders } = await import("./auth.js");
    const res = await fetch(apiUrl(`/reports/${encodeURIComponent(reportId)}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify({ report_data: reportData }),
    });
    if (!res.ok) console.warn("Failed to update report in MongoDB:", res.status);
  } catch (err) {
    console.warn("Report update failed:", err);
  }
}

/** Save report to MongoDB via the backend API. */
async function syncReportToMongo(reportId, question, reportData, convId) {
  try {
    const { getAuthHeaders } = await import("./auth.js");
    const res = await fetch(apiUrl("/reports/save"), {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify({
        report_id: reportId,
        conv_id: convId || null,
        question,
        report_data: reportData,
      }),
    });
    if (!res.ok) console.warn("Failed to sync report to MongoDB:", res.status);
  } catch (err) {
    console.warn("Report sync to MongoDB failed:", err);
  }
}
