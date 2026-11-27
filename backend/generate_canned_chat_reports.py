"""Generate the hardcoded "Generate Report" reports for three canned chat questions.

Runs the SAME pipeline as POST /report (EnhancedReportPipeline, same flags) with
the exact chip question text, and writes the result to <key>_report_claude.json
next to the existing captured reports. frontend-react/src/cannedChatReports.js is
built from these files.

Usage (from the repo root, with backend/.env present):
    venv/Scripts/python.exe backend/generate_canned_chat_reports.py <key>
    keys: total_revenue | top_sales_hunter | raw_material_stock
    venv/Scripts/python.exe backend/generate_canned_chat_reports.py build
    (rebuilds frontend-react/src/cannedChatReports.js from the three JSON files)

Costs Anthropic credits and takes several minutes per report.
"""
import asyncio
import json
import os
import sys
import time

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BACKEND_DIR)
os.chdir(BACKEND_DIR)  # so load_dotenv() picks up backend/.env

QUESTIONS = {
    "total_revenue": "What is the total revenue this year?",
    "top_sales_hunter": "Which sales hunter generated the highest number of orders?",
    "raw_material_stock": "What is the current raw material stock by gold karat and diamond type?",
}


async def run(key: str) -> int:
    from services.enhanced_pipeline import EnhancedReportPipeline

    question = QUESTIONS[key]
    pipeline = EnhancedReportPipeline(
        enable_logging=False,
        enable_signals=True,
        enable_optimization=True,
    )
    started = time.time()
    print(f"[{key}] generating: {question}", flush=True)
    result = await pipeline.generate(question=question, provider="claude", force_refresh=True)
    # Same serialisation as the /report endpoint (numpy/datetime -> str).
    result = json.loads(json.dumps(result, default=str))

    out_path = os.path.join(BACKEND_DIR, f"{key}_report_claude.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)

    status = result.get("status", "ok")
    print(f"[{key}] done in {time.time() - started:.0f}s, status={status}, wrote {out_path}", flush=True)
    return 1 if status == "failed" else 0


JS_HEADER = """\
// Hardcoded reports for the "Generate Report" button under three canned chat
// answers (see cannedChats.js): total revenue this year, top sales hunter, and
// raw material stock. The other seven canned chats still generate live.
//
// Each entry is the verbatim /report pipeline output for that exact chip
// question. Matching is by EXACT normalised question text (same rule as
// cannedChats.js) — never substring.
//
// GENERATED FILE — do not hand-edit. Regenerate with:
//   venv/Scripts/python.exe backend/generate_canned_chat_reports.py <key>   (per report)
//   venv/Scripts/python.exe backend/generate_canned_chat_reports.py build   (this file)

import { normalise } from "./cannedChats.js";

const CANNED_CHAT_REPORTS = {
"""

JS_FOOTER = """\
};

/** Pre-generated report for one of the three canned chat questions, or null. */
export function getCannedChatReport(question) {
  return CANNED_CHAT_REPORTS[normalise(question)] || null;
}
"""


def normalise(question: str) -> str:
    """Mirror of normalise() in cannedChats.js."""
    import re
    return re.sub(r"\?+$", "", re.sub(r"\s+", " ", question.strip().lower()))


def build() -> int:
    out = os.path.join(BACKEND_DIR, "..", "frontend-react", "src", "cannedChatReports.js")
    parts = [JS_HEADER]
    for key, question in QUESTIONS.items():
        with open(os.path.join(BACKEND_DIR, f"{key}_report_claude.json"), encoding="utf-8") as f:
            data = json.load(f)
        if data.get("status") == "failed" or not data.get("report"):
            sys.exit(f"{key}: report failed or empty — not building")
        parts.append(f"  // {question}\n  {json.dumps(normalise(question))}: ")
        parts.append(json.dumps(data, indent=2, ensure_ascii=False).replace("\n", "\n  "))
        parts.append(",\n")
    parts.append(JS_FOOTER)
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write("".join(parts))
    print(f"wrote {os.path.normpath(out)}")
    return 0


if __name__ == "__main__":
    if len(sys.argv) == 2 and sys.argv[1] == "build":
        sys.exit(build())
    if len(sys.argv) != 2 or sys.argv[1] not in QUESTIONS:
        sys.exit(f"usage: generate_canned_chat_reports.py <{'|'.join(QUESTIONS)}|build>")
    sys.exit(asyncio.run(run(sys.argv[1])))
