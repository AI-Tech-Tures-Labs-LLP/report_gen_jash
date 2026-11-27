# Handover — Stacklogix Report Generation (AI SQL Analyst)

**From:** Joel Nazareth (Joelnaz@aitechtures.com) — project lead
**Date:** 2026-09-07 (revised 2026-11-26)
**Branch at handover:** `joelsrgv1exp1` (main branch for PRs: `main`)
**Last commit:** `d207c4c` — added dev login key (2026-08-13)

> **Other branches.** This doc describes `joelsrgv1exp1`, which is the branch
> that is deployed. `origin/main` (`633b538`) and the other remote branches
> (`ankitsrgv1exp1`, `jashsrgv1exp1`, `old_jashsrgv1exp1`, `swainviexp1`) contain
> separate work that has not been reconciled with it. Do not assume `main` is current.

This is the practical handover: what the system is, how it runs, where the
non-obvious decisions live, and what I would pick up first. Read
[Section 9 (Traps)](#9-traps--things-that-will-bite-you) before changing anything.

---

## 1. What this product does

A natural-language analytics tool over a PostgreSQL inventory/sales database
(jewellery-retail domain — sales orders, customers, vendors, POs, stock, gold rates).

A user asks a question in one input box. The backend classifies intent and routes:

| Intent | Path | Output |
|---|---|---|
| `conversational` / `out_of_scope` / `refuse` | Direct LLM reply, **no SQL, no DB** | A sentence |
| `chat` (data) | Fast single-pass SQL answer | Answer + SQL + rows, always offers "Generate Report" |
| `report` | Full 6-agent report pipeline | Multi-KPI/chart report, opens in its own tab |

Everything streams back over SSE so both paths share one frontend contract.

---

## 2. Repo layout

```
backend/                 FastAPI app (API only — does NOT serve the SPA in prod)
  app.py                 Thin assembler: CORS, background cache warm-up, routers
  core/config.py         ALL settings + Claude token pricing + cost estimator
  api/                   Route layer only — no business logic
    chat.py              POST /ask          <- the single chat entry point
    reports.py           /report, /report/*, /reports/save, /reports/{id}
    auth.py              /register, /login, /me + get_current_user dependency
    conversations.py     CRUD for saved conversations
    meta.py              /health, /schema, /relationships
    schemas.py           Pydantic request models
  ai/
    claude_multi_agent.py  * 2,767 LOC — the report pipeline + accuracy guards
    claude_prompts.py      1,590 LOC — every agent system prompt
    claude_client.py       Anthropic SDK wrapper + telemetry
    claude_tools.py        Tool definitions for the SQL tool-use loop
    validator.py, sql_pattern_checker.py, metric_library.py
    agents/                Event bus, orchestrator, logging agent
    intelligence/          Signal + drift detection
    optimization/          Query cache, batching, context compression
  services/
    claude_report_llm.py   Chat path: classify_query_intent, answer_chat_question
    enhanced_pipeline.py   Wraps ClaudeReportPipeline w/ traces, signals, caching
    intent_classifier.py   Deterministic keyword/regex classifier (no LLM)
    report_generator.py, sql_fixer.py, filter_injector.py, data_sync.py
  db/
    connection.py          Analytics DB engine (READ-ONLY, LLM-facing)
    app_connection.py      App DB engine (read-write, never LLM-facing)
    user_data.py           Users/conversations/turns/reports persistence
    schema.py, relationships.py, profiler.py, executor.py
    migrations/            001_add_logging_tables.sql, 002_app_db_schema.sql
  docs/                    Historical design/optimization docs (see Section 10)

frontend-react/          Vite + React 18 SPA, nginx-served, also API reverse proxy
  src/
    App.jsx              908 LOC — chat shell, conversation state, progress pacing
    api.js               askStream (SSE), generateReport, report persistence
    config.js            apiUrl() — VITE_API_BASE_URL is BUILD-TIME only
    auth.js, storage.js, theme.js
    cannedChats.js       (!) 1,090 LOC of canned demo chat answers
    hardcodedReports.js  (!) 4,783 LOC of canned demo reports
    progressSteps.js     Fake-progress step definitions
    report/              ReportPage, ChartCard/View, filters, exporters (PDF/XLSX)
  nginx.conf.template    Reverse-proxies API prefixes -> BACKEND_ORIGIN
  run_chatbot_tests.cjs  Playwright-based chatbot smoke tests

docker-compose.yml       Dokploy deployment — two services, external Postgres
MULTI_APP_CHATBOT_ARCHITECTURE.md   Multi-tenant/multi-app design (forward-looking)
```

---

## 3. Two databases — do not mix them

This is the single most important invariant in the codebase.

| | `DATABASE_URL` | `APP_DATABASE_URL` |
|---|---|---|
| Role | Analytics / business data | Our application data |
| Access | **READ-ONLY** | Read-write |
| LLM-facing | **Yes** — generated SQL runs here | **Never** |
| Contents | sales_order, customer_master, vendors, POs, stock | users, conversations, conversation_turns, reports, system_cache, schema_migrations |
| Engine | `db/connection.py` | `db/app_connection.py` |

If `APP_DATABASE_URL` is unset, `core/config.py::_derive_app_url` swaps the DB
name in `DATABASE_URL` (default `stacklogix_reportgeneration`) — the app DB
normally lives on the same RDS instance. **Never let generated SQL reach the app
DB**, and never write app state into the analytics DB.

Apply `db/migrations/002_app_db_schema.sql` to the app DB before first run.

---

## 4. Running it

### Local
```bash
# Backend on :8000  (backend/ is the import root — `from ai.x`, `from db.x`)
pip install -r backend/requirements.txt
python backend/app.py

# Frontend on :5173, proxying API calls to VITE_DEV_API_TARGET
cd frontend-react && npm install && npm run dev
```
Copy `frontend-react/.env.example` to `.env`. Backend config lives in
`backend/.env` (gitignored — I will pass you the real values separately).

### Deployment (Dokploy / Docker Compose)
Two containers, external Postgres, no DB provisioned in compose:

- **`frontend`** — nginx serving the Vite build **and** reverse-proxying API
  prefixes to `http://backend:7860`. **Attach the domain here, container port 80.**
  One origin means no CORS, and `VITE_API_BASE_URL` stays empty.
- **`backend`** — FastAPI/uvicorn on 7860, API only, internal, no domain of its own.

Both builds use the **repo root** as build context. Required env (set in
Dokploy -> Environment): `ANTHROPIC_API_KEY`, `DATABASE_URL`, `APP_DATABASE_URL`,
`JWT_SECRET`. Optional: `CLAUDE_MODEL`, `CLAUDE_HAIKU_MODEL`, `JWT_EXPIRY_DAYS`.

> There is **no root `.env.example`** despite the README referencing one — the
> compose file's `${VAR}` list is currently the source of truth. Worth adding.

---

## 5. API reference

Verified against the router prefixes in `backend/api/*.py`. Auth column reflects
the presence of a `Depends(get_current_user)` dependency.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/ask` | **Yes** | Single chat entry point. SSE stream, both chat + report intents |
| POST | `/report` | **No** (!) | Generate full report; accepts date/category/customer/status/product filters |
| POST | `/report/apply-filters` | **No** (!) | Re-run existing report SQL with injected WHERE clauses — no LLM call |
| POST | `/report/modify` | **No** (!) | Modify an existing report |
| GET | `/report/filters` | **No** (!) | Available filter values |
| POST | `/reports/save` | **Yes** | Persist a generated report (app DB) |
| GET | `/reports/{report_id}` | **Yes** | Fetch saved report — returns `report_data` verbatim |
| PUT | `/reports/{report_id}` | **Yes** | Patch a saved report (viewer edits) |
| POST | `/auth/register` | — | Create account (bcrypt hash) |
| POST | `/auth/login` | — | Returns HS256 JWT |
| GET | `/auth/me` | **Yes** | Current user |
| GET | `/conversations` | **Yes** | List user's conversations |
| GET | `/conversations/{id}` | **Yes** | Fetch one conversation |
| POST | `/conversations` | **Yes** | Save conversation |
| PATCH | `/conversations/{id}` | **Yes** | Rename |
| DELETE | `/conversations/{id}` | **Yes** | Delete |
| GET | `/health` | — | Health check |
| GET | `/schema` | — | Introspected analytics schema |
| GET | `/relationships` | — | Inferred table relationships |

**(!) The four `/report*` endpoints are unauthenticated** while every
`/reports/*` counterpart requires a token. Since `/report` triggers the full
6-agent pipeline, an unauthenticated caller can burn Anthropic credits at will.
I read this as an oversight, not a decision — see Section 12 item 2.

nginx proxies exactly these prefixes to the backend (`nginx.conf.template:41`):
`ask`, `report`, `reports`, `history`, `schema`, `relationships`, `auth`,
`conversations`, `health`. **A new top-level API prefix must be added here**, or
it will 404 in production while working locally. (`history` is proxied but no
longer served — harmless.) `proxy_pass` deliberately uses a *variable* so nginx
re-resolves the backend per request; a literal would cache the container IP at
startup and blackhole traffic after a backend redeploy.

---

## 6. Request flow — `POST /ask`

Auth is resolved **before** the SSE generator starts, so a bad token returns a
clean 401 instead of a 200 stream containing an error.

1. **Parallel step 1** (`ThreadPoolExecutor`, 3 workers): history fetch (app DB)
   + intent classification (Haiku) + schema/relationship/profile cache warm.
   This hides the ~100ms history fetch and the ~1.5s classifier behind the schema
   load that had to happen anyway.
2. Emit `routing` then `routed` events (`mode`, `complexity`, `reason`).
   `complexity` drives a **templated** "reasoning" line in the UI — process
   framing only, never a data claim, so it cannot contradict the final answer.
3. **Non-data intents** -> `answer_conversational`, persist the turn, done.
4. **`report`** -> `EnhancedReportPipeline.generate()` via `asyncio.run`.
5. **`chat`** -> build multi-turn context (last 5 turns **plus** up to 10 rows of
   the prior result, capped at 1,500 chars) so follow-ups like "break the top one
   down by month" can reference the real numbers, then `answer_chat_question`.

**Model selection:** Haiku for router-rated `simple` single-table facts (cost
win), Sonnet otherwise. **History forces Sonnet** — follow-ups must reason over
prior context and results, which the cheaper model handled less reliably.

**Persistence ordering:** the final `complete` event is yielded *first*, then the
turn is written in a background thread. History only matters on the next
question, so the write latency is fully hidden from the user.

`report_eligible` is hardcoded `True` on every fast-chat answer — deliberate, so
the UI always offers "Generate Report".

---

## 7. The report pipeline (6 agents)

`ai/claude_multi_agent.py::ClaudeReportPipeline` — two agent sets, switched at runtime:

**Standard:** Context -> Business Analyst (KPI/chart blueprint) -> SQL Agent
(tool-use loop) -> Data Analyst (validate/clean) -> Report Writer (narrative) ->
QA (scores the report against the question).

**Drift:** Signal Classifier -> Drift Architect (11 tabs) -> Drift Detective
(4-phase SQL) -> Causal Validator -> Drift Narrator -> Drift QA (12-point).

Around these sit layers that are **deterministic on purpose — they cannot be
prompted away**:

- **Accuracy guards** (line ~157) — reject malformed/unsafe SQL, fix prose.
- **Universal invariant layer** (line ~726) — the correctness endgame;
  cross-checks KPI totals against chart data.
- `_enforce_chart_diversity` — stops six identical bar charts.
- `_post_process`, `_detect_applicable_filters`, `_log_sql_traceability`.

If a report is subtly wrong, **the guard layers are where to look first** — not
the prompts.

**Telemetry:** every call records tokens/cost/latency per agent.
`config.estimate_cost` prices input/output/cache-read/cache-write separately
(cache read is ~10% of input, cache write ~125%). The frontend pretty-prints the
whole per-agent table to the browser console via `logMetrics` — open dev-tools to
see real cost and timing per request. **Update `MODEL_PRICING` when Anthropic
pricing changes**; nothing else reads pricing.

---

## 8. Demo shortcuts — the part I most want a successor to know

For demos we short-circuit some requests in the **frontend**. This is the biggest
source of "why does it say that?" confusion.

| File | Scope | Behaviour |
|---|---|---|
| `cannedChats.js` | 10 suggestion-chip questions | **Exact normalised match** (trim / lowercase / collapse spaces / strip trailing `?`). Real turns exported verbatim from the admin account's DB history — question, answer, SQL and rows are genuine pipeline output. Replayed after a short delay. |
| `hardcodedReports.js` | 5 reports (sales performance, gold analysis, customer analytics, vendor & PO, monthly revenue) | **Substring match** in `getHardcodedReport`, returned from memory, held behind `HARDCODED_REPORT_DELAY_MS = 10_000` so the progress UI plays through instead of snapping to a finished report. |
| `cannedChatReports.js` | 3 "Generate Report" results under canned chats: total revenue this year, top sales hunter, raw material stock | **Exact normalised match** (reuses `normalise` from `cannedChats.js`), checked first in `generateReport`, same 10 s delay. Their welcome chips use the gold ⚡ report-chip styling. Generated file: verbatim `/report` output from `backend/generate_canned_chat_reports.py` (2026-11-26), source JSON in `backend/*_report_claude.json`. The other 7 canned chats still generate their report live. |

**The three canned chat reports are hand-corrected (2026-11-26).** The pipeline
output had correct KPIs/charts/tables but wrong prose and some wrong KPIs; after an
analyst review, every visible figure was re-checked with read-only DB queries and
fixed directly in `backend/*_report_claude.json` (then `build`). **Regenerating
any of them discards these corrections** — re-verify before shipping a new run.
- *Total revenue*: prose ₹ Cr amounts were 10× too high; fixed. Second pass
  (2026-11-27): composition chart rebuilt from order-line pricing with a "Margin &
  other" slice so it sums to the ₹150.31 Cr revenue (was invoice subtotals, ₹113.44
  Cr); title says closed orders Jan–Feb; monthly chart is closed vs still-open;
  extra pct/order_count series removed from 3 charts; real median AOV; pre-tax noted.
- *Top sales hunter*: KPIs now exclude the 11,068 closed orders with no hunter
  (5,873 hunter orders, 266.95 avg, 15.95% top-3); "Top Hunter Region" KPI
  removed; specialization pie replaced by revenue by product category; full
  monthly trend to 2026-02; status chart lower-cases `open`/`OPEN`.
- *Raw material stock*: diamond quality shares, rate ranges, top-20-bag value,
  lot usage and karat/colour figures corrected; carats-vs-grams comparisons removed.
  Second pass (2026-11-27): SKU/bag KPIs count only items still in stock (34 gold
  SKUs, 818 diamond bags, not 978 / 6,060); quality chart drops the bag_count
  series; valuation described as purchase rate, not market rate.

The canned *chat answer* for raw material stock had wrong prose (₹44.3M / 10
shapes / 4,559 Round bags); corrected in `cannedChats.js` to match its rows.

**The five Quick Report chip reports (`hardcodedReports.js`) were audited and
hand-corrected on 2026-11-27, and updated to the live DB as of that date.** Sales
Performance had been hand-written with made-up chart data and SQL against
non-existent columns; the four pipeline reports had correct data but prose ₹
figures off by 10×/100× and several wrong KPIs (receivables ₹0, "13 active
vendors", "most prevalent karat" 0, Feb 2026 treated as complete). All five now
have SQL that reproduces every stored value, and every number in their text is
backed by a claims ledger. Definitions used: customers = customers with a closed
order (126; customer_master has 134 incl. test record `CUST-TEST-1001`); POs
exclude DRAFT (`status IN ('closed','open')`); receivables from
`sales_invoices.balance_due`. The old `backend/{customer,gold,revenue,vendor}_report_claude.json`
files are the stale July pipeline outputs, not what the app serves.

**Re-verifying any of the 8 hardcoded reports** after the DB changes: re-run each
KPI/chart/table `sql` and compare with the stored data — anything that changed
in the DB will show up as a mismatch.

### Chart renderer fixes (`report/chartConfig.js`)

`ChartView.jsx` now delegates to a pure `buildChartConfig(spec, rows, theme)`.
Fixes (apply to every report, live or canned): generic `value` columns decide ₹
from the spec labels/title (counts, grams, carats, %, days are not currency);
horizontal bars show category names (were row indexes); long-format rows
(label + text series column + number) are pivoted into one dataset per series;
scatter with a name column uses the two numeric columns for x/y. Verified
before/after over all 90 charts in the saved reports: only intended charts changed.
Known remaining: extra numeric columns (e.g. `pct_of_total`, `order_count`) still
plot as extra series on the same axis; "PO Status Distribution" still shows ₹
because its spec gives no unit.

### Conversation saving and sidebar disabled (demo build)

Per client request, `App.jsx` no longer saves conversations (browser or
`/conversations`), no longer resumes the last chat on reload, and the left
sidebar is gone. The code is **commented out, not deleted** (search for
`DEMO BUILD:`). Logo, New Chat and Sign Out moved to the top bar. The per-page
`convId` is kept: the backend uses it for follow-up context and reports are saved
under it. The `/conversations` endpoints remain but nothing calls them.

Two hard-won rules, both recorded in the code comments:

1. **Canned chats match exactly, never by substring.** An earlier version matched
   substrings, so any question containing "po" or "stock" silently returned canned
   numbers for a question the user never asked. Exact-match keeps the canned path
   scoped to the chips; anything typed goes to the live backend.
2. **Do not reintroduce a chat short-circuit.** Reports are canned; **chat is live.**
   `api.js` carries an explicit "do NOT reintroduce" comment. See the live
   landmine below.

### Live landmine: `getHardcodedSqlQuery`

`hardcodedReports.js:4588` still **defines and exports** `getHardcodedSqlQuery`
— the removed chat short-circuit. It is currently **dead code: nothing imports
or calls it** (verified — the only other mention in the codebase is the warning
comment at `api.js:59`).

But it is ~200 lines of **fabricated numbers with no query behind them**, and it
matches on bare substrings: `"po"`, `"aov"`, `"stock"`, `"inventory"`. Note the
fabricated figures directly contradict the real ones — it claims total revenue of
₹12.54 Cr where the genuine canned answer is ₹1.50 billion. One stray import
re-arms it, and any question containing "po" starts serving invented data.

**Recommendation: delete this function outright.** It is the highest-risk code in
the repo relative to its apparent harmlessness. Keeping the `api.js` warning
comment is enough institutional memory.

### Dev Login button (hardcoded demo credentials)

`LoginPage.jsx` (added in `d207c4c`) has a **"Dev Login"** pill in the password
field. It opens a "Test credentials" panel that autofills a demo account whose
email and password are hardcoded at the top of the file (`DEMO_EMAIL` /
`DEMO_PASSWORD`, currently `manager@example.com` for both). The button is
**not** gated by environment. It ships in the production bundle and is visible
to anyone who opens the login page. If that account exists in the app DB, the
deployed site is effectively open to the public.

**Before any real customer deployment, decide explicitly whether the canned
paths and the Dev Login button stay.** They are demo scaffolding, not product.

---

## 9. Traps — things that will bite you

1. **`VITE_*` is build-time, not runtime.** Vite inlines it into the bundle.
   Setting `VITE_API_BASE_URL` in a server env after the image is built does
   nothing — pass it as a Docker build arg. And **never** set it to `localhost`:
   in the browser that is the *user's* machine, not your server.
2. **Leave `VITE_API_BASE_URL` empty for the normal deploy.** Relative paths
   resolve against the serving origin and nginx proxies the API. Setting it
   creates a split-origin deploy that also needs CORS work.
3. **Backend CORS is `allow_origins=["*"]`.** Fine while the SPA and API share an
   origin, sloppy otherwise. Tighten before exposing the API directly.
4. **`JWT_SECRET` has an insecure default** (`change-me-in-production-...`). It
   *must* be set in every environment — a guessable secret lets anyone forge a
   token for any user. Rotating it logs every user out.
   Generate: `python -c "import secrets; print(secrets.token_urlsafe(64))"`
5. **"MongoDB" in the comments is a lie.** `api.js` docstrings say reports are
   saved to MongoDB; commit `e0ca23b` moved app data to Postgres. Reports go to
   the **app Postgres** `reports` table. The comments are stale — the code is right.
6. **`openReport` opens the tab synchronously and saves in the background**, so
   the viewer's first `GET /reports/{id}` can legitimately 404. `fetchReport`
   retries 6 times at 400ms to cover the race. Do not "fix" this by awaiting the
   save first — browsers block the popup if the `window.open` moves into a
   promise callback.
7. **Cache warm-up runs in a daemon thread at import.** Requests arriving early
   get the static business rules immediately and the full profile on the next
   request. Failures are logged and non-fatal, so a broken analytics DB shows up
   as *degraded answers*, not a crash. Check the startup logs.
8. **DB logging is write-only and off by default** (`enable_logging=False`) —
   nothing reads those tables. Do not assume they are populated.
9. **`POST /report` and the other `/report/*` endpoints have no auth dependency**,
   unlike `/ask` and `/reports/*`. Probably unintentional — worth closing.
10. **Import root is `backend/`.** Absolute imports (`from ai.x`, `from db.x`)
    only resolve because `app.py` inserts its own directory into `sys.path`.
    Run from `backend/`, or via `python backend/app.py`.
11. **`api/frontend.py` is dead code.** It serves the Vite build and exposes a
    `mount_static(app)` helper, but `app.py` never imports it — in the current
    split-container deploy nginx serves the SPA. Do not "fix" a static-file
    problem by editing this file; it is not running. Delete it, or re-wire it
    deliberately if you ever move back to single-container serving.
12. **Two dead modules, two live warnings.** `api/frontend.py` (above) and
    `getHardcodedSqlQuery` (Section 8) are both unreferenced. Neither is
    harmless-by-default: the first misleads debugging, the second fabricates
    data if re-imported.
13. **The login page exposes demo credentials in production** (Section 8, Dev
    Login). Gate it behind `import.meta.env.DEV` or remove it, and make sure the
    demo account either does not exist in the production app DB or has a real
    password.
14. **Stale comments in deploy files.** The README says to copy a root
    `.env.example` that no longer exists (deleted in `00561e3`), and the
    `docker-compose.yml` header still mentions `--target backend skips the SPA
    build`, but `backend/Dockerfile` is now a single Python-only stage.

---

## 10. Docs map

- **`MULTI_APP_CHATBOT_ARCHITECTURE.md`** (root) — forward-looking multi-app /
  multi-tenant chatbot design. **Not yet implemented.** Read this for direction.
- `backend/docs/ARCHITECTURE.md` — backend architecture (current-ish).
- `backend/docs/ACCURACY_TESTING.md` (161KB) + `CHAT_ACCURACY_TEST.md` — accuracy
  test runs and results. The methodology is the valuable part.
- `backend/docs/OPTIMIZATION_PLAYBOOK.md`, `JoelOptimization.md`,
  `LATENCY_PLAN.md`, `WRITER_PARALLELIZATION_PLAN.md`, `ROUTER_PLAN.md`,
  `REMOVAL_PLAN.md` — historical plans. **Treat as history, not spec**; several
  are already implemented or superseded.
- `backend/docs/CHANGELOG.md`, `REPORT.md`: change log and report-format notes,
  also pre-restructure.
- `backend/docs/claude.md`, `implementation.md`, `stacklogix_enhanced_agents.md`
  — original agent design (Jun 2026).

Everything in `backend/docs/` dated Jun 2026 predates the deployment restructure
(`c14d52e`) and the Postgres migration (`e0ca23b`). **Trust the code over these docs.**

---

## 11. Testing

Honest status: **there is no automated test suite.** What exists:

- `frontend-react/run_chatbot_tests.cjs` — Playwright chatbot smoke test.
- `backend/benchmark_chat.py` — chat latency/cost benchmark.
- `backend/*_report_claude.json` — captured pipeline outputs (customer, gold,
  revenue, vendor) usable as regression fixtures.
- Accuracy work was done manually and written up in `backend/docs/ACCURACY_TESTING.md`.

Building a real regression suite around the guard layers is the highest-value
test work available — see below.

---

## 12. What I would pick up first

Ordered by my read on value-to-effort. Items 0-3 are small, and I would not put
this in front of a customer without them.

0. **Remove or dev-gate the Dev Login button** (Section 8, trap 13), and
   confirm the demo account is not usable on the production app DB.
1. **Delete `getHardcodedSqlQuery`** (Section 8). Roughly a one-line change with
   the largest downside removed: ~200 lines of fabricated, self-contradicting
   figures that go live on any stray import.
2. **Close the auth gap on the four `/report*` endpoints** (Section 5, trap 9).
   Unauthenticated access to the full 6-agent pipeline is an open door to our
   Anthropic spend. Add `Depends(get_current_user)` to match `/reports/*`.
3. **Set `JWT_SECRET` in every environment** and confirm the default is never in
   use (trap 4). Then tighten CORS off `*` (trap 3).
4. **Decide the fate of the remaining demo shortcuts** (Section 8) — canned
   chips and the five canned reports. This is a product call, not a code one,
   and I would want your view: they demo well, but they are not the product.
5. **Add a root `.env.example`** matching the compose `${VAR}` list (Section 4),
   and fix the stale README / compose comments (trap 14).
6. **Regression tests over the invariant/guard layers** in
   `claude_multi_agent.py`, seeded from the four captured `*_report_claude.json`
   files. These layers are what keeps output correct, and they are currently
   protected by nothing but manual testing. Highest-value engineering work here.
7. **Delete or re-wire `api/frontend.py`** (trap 11) and fix the stale MongoDB
   comments in `api.js` (trap 5). Both are cheap and both actively mislead.
8. **`claude_multi_agent.py` is 2,767 LOC.** It wants splitting: agents / guards /
   telemetry / post-processing. Do this *after* item 6, not before.
9. **Multi-app architecture** per `MULTI_APP_CHATBOT_ARCHITECTURE.md` — the real
   next feature, once the above is stable.

---

## 13. Access checklist

Ask me (or ops) for these — none are in the repo:

- [ ] `ANTHROPIC_API_KEY` (and current spend / limit status)
- [ ] `DATABASE_URL` — analytics Postgres (read-only credentials preferred)
- [ ] `APP_DATABASE_URL` — app Postgres
- [ ] `JWT_SECRET` for each environment
- [ ] Dokploy access + the deployed domain
- [ ] Admin app account (the one whose history seeded `cannedChats.js`)
- [ ] Git push rights. Note current work sits on `joelsrgv1exp1`, not `main`

---

*Questions: Joel Nazareth — Joelnaz@aitechtures.com. If anything here
contradicts the code, believe the code and correct this file.*
