// Pure Chart.js config builder for report charts (no DOM, no Chart instance), so
// it can be exercised in Node. ChartView.jsx feeds the result to `new Chart()`.
//
// Data contract: `data` is an array of row objects. By default the FIRST key is
// the label/category and every other key is a numeric series. Three shapes are
// handled specially (each detected conservatively, otherwise the default path
// runs exactly as it always has):
//   - long format ({month, hunter_name, order_count} / {label, series, value}):
//     pivoted into one dataset per series value.
//   - named scatter ({hunter_name, order_count, avg_order_value}): x/y come from
//     two numeric columns, the name becomes the tooltip title.
//   - generic value keys ("value", "y"): currency is decided from the chart's
//     axis label / title instead of the key name, so count charts don't get ₹.

import { getColors, formatNum, isPieType, isCurrencyColumn, formatColumnName } from "./format.js";

const ALPHA = "33";

// Keys that say nothing about their unit — their currency comes from the spec.
const GENERIC_VALUE_KEYS = new Set(["value", "values", "y", "val", "metric", "data"]);
// Axis labels that are just as uninformative ("Value" on most pies).
const GENERIC_LABELS = new Set(["value", "values", "y", "val", "metric", "data", "amount"]);

// Entity nouns (vendor, customer, hunter…) are deliberately absent: axis labels
// like "Vendor Name" say nothing about the unit.
const COUNT_WORDS = /\b(count|counts|orders?|qty|quantity|quantities|number|units?|bags?|pieces?|pcs|carats?|ct|gm|grams?|kg|weight|percent|percentage|pct|share|days?|transactions?)\b|%|#/;
const MONEY_WORDS = /\b(revenue|amount|sales|cost|costs|price|prices|value|spend|payment|payments|margin|aov|turnover|gmv|profit)\b/;

/** true = money, false = count/other, null = can't tell from this text. */
function classifyUnitText(text) {
  const s = String(text || "").toLowerCase().replace(/_/g, " ").trim();
  if (!s || GENERIC_LABELS.has(s)) return null;
  if (/₹|\binr\b|\brs\b|rupee|crore|lakh/.test(s)) return true;
  const isCount = COUNT_WORDS.test(s);
  const isMoney = MONEY_WORDS.test(s);
  if (isCount && !isMoney) return false;
  if (isMoney && !isCount) return true;
  return null;
}

/**
 * Currency decision for a generic value key: value-axis label, then the other
 * axis label (the LLM sometimes swaps them on horizontal bars), then the title.
 */
function specCurrency(chartSpec, isHorizontal) {
  const valueAxis = isHorizontal ? chartSpec.x_label : chartSpec.y_label;
  const otherAxis = isHorizontal ? chartSpec.y_label : chartSpec.x_label;
  for (const text of [valueAxis, otherAxis, chartSpec.title]) {
    const d = classifyUnitText(text);
    if (d !== null) return d;
  }
  return true; // undecidable → previous behaviour ("value" was always currency)
}

const isBlank = (v) => v === null || v === undefined || v === "";
const isNumeric = (v) => !isBlank(v) && typeof v !== "boolean" && isFinite(Number(v));

/** Every non-blank value is numeric (and there is at least one). */
function isNumericColumn(data, key) {
  let seen = 0;
  for (const r of data) {
    const v = r[key];
    if (isBlank(v)) continue;
    if (!isNumeric(v)) return false;
    seen++;
  }
  return seen > 0;
}

/** Every non-blank value is a non-numeric string (and there is at least one). */
function isTextColumn(data, key) {
  let seen = 0;
  for (const r of data) {
    const v = r[key];
    if (isBlank(v)) continue;
    if (isNumeric(v)) return false;
    seen++;
  }
  return seen > 0;
}

const looksLikePeriod = (v) => /^\d{4}([-/](\d{1,2}|q[1-4]|w\d{1,2}))?/i.test(String(v));

const tokens = (s) => String(s || "").toLowerCase().replace(/\(.*?\)/g, " ").split(/[^a-z0-9]+/).filter(Boolean);

/** Column whose name shares the most words with `axisLabel` (0-score → null). */
function bestColumnFor(axisLabel, columns) {
  const want = new Set(tokens(axisLabel));
  let best = null, bestScore = 0;
  for (const c of columns) {
    const score = tokens(c).filter((t) => want.has(t)).length;
    if (score > bestScore) { best = c; bestScore = score; }
  }
  return best;
}

/**
 * Long-format detection: label column + exactly one other text column + ≥1
 * numeric column, every column accounted for, label values repeat, and the
 * text column has more than one distinct value. Returns {xKey, seriesKey,
 * valueKey} or null.
 */
function detectLongFormat(data, keys) {
  if (keys.length < 3) return null;
  const [labelKey, ...rest] = keys;
  const textCols = rest.filter((k) => isTextColumn(data, k));
  const numCols = rest.filter((k) => isNumericColumn(data, k));
  if (textCols.length !== 1 || numCols.length < 1) return null;
  if (textCols.length + numCols.length !== rest.length) return null;
  const labelVals = data.map((r) => String(r[labelKey]));
  if (new Set(labelVals).size === labelVals.length) return null; // labels don't repeat
  const seriesKey = textCols[0];
  if (new Set(data.map((r) => String(r[seriesKey]))).size < 2) return null;
  // If the "series" column is the time axis and the label isn't, swap them so
  // time runs along x (e.g. {hunter_name, month, count}).
  let xKey = labelKey, sKey = seriesKey;
  if (looksLikePeriod(data[0][seriesKey]) && !looksLikePeriod(data[0][labelKey])) {
    xKey = seriesKey; sKey = labelKey;
  }
  return { xKey, seriesKey: sKey, valueKey: numCols[0] };
}

export function buildChartConfig(chartSpec, data, theme) {
  if (!Array.isArray(data) || data.length === 0) return null;
  const keys = Object.keys(data[0]);
  if (keys.length === 0) return null;

  const isDark = theme === "dark";
  const defaults = {
    gridColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
    textColor: isDark ? "#94a3b8" : "#475569",
    bgColor: isDark ? "#161b22" : "#ffffff",
  };

  let chartType = (chartSpec.type || "bar").toLowerCase();
  let isHorizontal = false, isStacked = false, isArea = false;

  if (chartType === "horizontalbar") { chartType = "bar"; isHorizontal = true; }
  else if (chartType === "stackedbar") { chartType = "bar"; isStacked = true; }
  else if (chartType === "area") { chartType = "line"; isArea = true; }
  else if (chartType === "polararea") { chartType = "doughnut"; }
  else if (chartType === "radar") { chartType = "bar"; }
  else if (!["bar", "line", "pie", "doughnut", "scatter"].includes(chartType)) { chartType = "bar"; }

  const genericCurrency = specCurrency(chartSpec, isHorizontal);
  const keyIsCurrency = (k) =>
    GENERIC_VALUE_KEYS.has(String(k).toLowerCase()) ? genericCurrency : isCurrencyColumn(k);

  // ── Named scatter: first column is a name, plot two numeric columns ──
  if (chartType === "scatter" && !isNumericColumn(data, keys[0])) {
    const numCols = keys.slice(1).filter((k) => isNumericColumn(data, k));
    if (numCols.length >= 2) {
      return buildNamedScatter(chartSpec, data, keys[0], numCols, defaults, keyIsCurrency);
    }
  }

  // ── Long format → one dataset per series value ──
  const long = (chartType === "bar" || chartType === "line") ? detectLongFormat(data, keys) : null;

  let labelKey, labels, series; // series: [{name, values, currencyKey}]
  if (long) {
    labelKey = long.xKey;
    labels = [...new Set(data.map((r) => String(r[long.xKey])))];
    const idx = new Map(labels.map((l, i) => [l, i]));
    const bySeries = new Map();
    for (const r of data) {
      const s = String(r[long.seriesKey]);
      if (!bySeries.has(s)) bySeries.set(s, new Array(labels.length).fill(null));
      const v = r[long.valueKey];
      bySeries.get(s)[idx.get(String(r[long.xKey]))] = isBlank(v) ? null : Number(v) || 0;
    }
    series = [...bySeries].map(([name, values]) => ({ name, values, currencyKey: long.valueKey }));
    if (/stack/i.test(chartSpec.title || "")) isStacked = true;
  } else {
    labelKey = keys[0];
    labels = data.map((row) => String(row[labelKey]));
    let valueKeys = keys.length > 1 ? keys.slice(1) : [keys[0]];
    // Drop all-text columns (they plotted as a flat 0 line), as long as a
    // numeric column remains.
    if (chartType !== "scatter" && valueKeys.length > 1) {
      const kept = valueKeys.filter((k) => !isTextColumn(data, k));
      if (kept.length > 0) valueKeys = kept;
    }
    series = valueKeys.map((key) => ({
      name: formatColumnName(key),
      key,
      currencyKey: key,
      values: data.map((row) => {
        const v = row[key];
        return v === null || v === undefined ? 0 : Number(v) || 0;
      }),
    }));
  }

  const colors = getColors(chartSpec.color_scheme, Math.max(data.length, series.length));

  const datasets = series.map((s, i) => {
    const values = s.values;
    const color = colors[i % colors.length];
    const cfg = {
      label: s.name,
      data: values,
      backgroundColor: color + ALPHA,
      borderColor: color,
      borderWidth: 2,
      _currencyKey: s.currencyKey,
    };

    if (chartType === "line") {
      const n = labels.length;
      cfg.tension = 0.45;
      const ptRadius = n > 50 ? 0 : n > 20 ? 2 : 4;
      cfg.pointRadius = ptRadius;
      cfg.pointHoverRadius = n > 50 ? 5 : 7;
      cfg.pointBackgroundColor = color;
      cfg.pointBorderColor = "#fff";
      cfg.pointBorderWidth = ptRadius > 0 ? 2 : 0;
      cfg.borderWidth = n > 50 ? 2 : 2.5;
      if (long) cfg.spanGaps = true;
      if (isArea) {
        cfg.fill = "origin";
        cfg.backgroundColor = (ctx) => {
          if (!ctx.chart.chartArea) return color + "18";
          const { top, bottom } = ctx.chart.chartArea;
          const g = ctx.chart.ctx.createLinearGradient(0, top, 0, bottom);
          g.addColorStop(0, color + "55");
          g.addColorStop(1, color + "04");
          return g;
        };
      } else {
        cfg.backgroundColor = color + "18";
      }
    }

    if (chartType === "bar") {
      cfg.borderRadius = isHorizontal ? 4 : 6;
      cfg.borderSkipped = false;
      cfg.borderWidth = 2;
      cfg.borderColor = color;
      cfg.backgroundColor = color + (isStacked ? "44" : "22");
      cfg.hoverBackgroundColor = color + "55";
      cfg.hoverBorderColor = color;
      cfg.hoverBorderWidth = 2.5;
    }

    if (isPieType(chartType)) {
      cfg.backgroundColor = colors.slice(0, values.length).map((c) => c + "bb");
      cfg.borderColor = defaults.bgColor;
      cfg.borderWidth = 2;
      cfg.hoverBackgroundColor = colors.slice(0, values.length).map((c) => c + "ee");
      cfg.hoverOffset = 10;
      cfg.hoverBorderWidth = 0;
    }

    if (chartType === "scatter") {
      // Numeric first column (unchanged behaviour): x = first column.
      cfg.data = data.map((row) => ({ x: Number(row[labelKey]) || 0, y: Number(row[s.key]) || 0 }));
      cfg.pointRadius = 5;
      cfg.pointHoverRadius = 8;
      cfg.pointBackgroundColor = color + "cc";
      cfg.pointBorderColor = color;
      cfg.pointBorderWidth = 2;
    }
    return cfg;
  });

  const config = {
    type: chartType,
    data: { labels: chartType === "scatter" ? undefined : labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      devicePixelRatio: Math.ceil((typeof window !== "undefined" && window.devicePixelRatio) || 2),
      indexAxis: isHorizontal ? "y" : "x",
      interaction: {
        intersect: !(chartType === "line"),
        mode: chartType === "line" ? "index" : "nearest",
      },
      plugins: {
        legend: {
          display: datasets.length > 1 || isPieType(chartType),
          position: isPieType(chartType) ? "right" : "top",
          labels: legendLabels(defaults),
        },
        tooltip: {
          ...tooltipBase(defaults),
          callbacks: {
            title: (items) => (items.length ? items[0].label || "" : ""),
            label: (ctx) => {
              let val;
              if (isPieType(chartType)) val = ctx.parsed;
              else if (isHorizontal) val = ctx.parsed.x;
              else val = ctx.parsed.y;
              const dsLabel = ctx.dataset.label || "Value";
              const isCurr = keyIsCurrency(ctx.dataset._currencyKey ?? dsLabel);
              return ` ${dsLabel}: ${typeof val === "number" ? formatNum(val, isCurr) : String(val)}`;
            },
            afterLabel: (ctx) => {
              if (isPieType(chartType)) {
                const total = ctx.dataset.data.reduce((s, v) => s + (Number(v) || 0), 0);
                const val = Number(ctx.parsed) || 0;
                if (total > 0) return `  Share: ${((val / total) * 100).toFixed(1)}%`;
              }
              return "";
            },
          },
        },
      },
      scales: {},
      animation: { duration: 800, easing: "easeOutQuart" },
      onHover: (event, elements) => {
        if (event.native) event.native.target.style.cursor = elements.length ? "pointer" : "default";
      },
    },
  };

  if (!isPieType(chartType)) {
    const allNonCurrency = datasets.every((d) => !keyIsCurrency(d._currencyKey));
    const numFmtCallback = (val) => (typeof val !== "number" ? val : formatNum(val, !allNonCurrency));
    const truncatingLabel = (max) => function (val) {
      const label = this.getLabelForValue(val);
      if (typeof label === "string" && label.length > max) return label.substring(0, max - 2) + "…";
      return label;
    };
    const valueAxisKey = isHorizontal ? "x" : "y";
    const labelAxisKey = isHorizontal ? "y" : "x";
    const avgLabelLen = labels.reduce((s, l) => s + l.length, 0) / Math.max(labels.length, 1);
    const smartRotation = isHorizontal ? 0 : (avgLabelLen > 12 ? 45 : (labels.length > 8 ? 35 : 0));
    config.options.scales = {
      [valueAxisKey]: {
        grid: { color: defaults.gridColor, drawBorder: false },
        ticks: { color: defaults.textColor, font: { family: "'Figtree'", size: 11, weight: 500 }, callback: numFmtCallback, maxTicksLimit: 8, padding: 4 },
        title: axisTitle(isHorizontal ? chartSpec.x_label : chartSpec.y_label, defaults),
        stacked: isStacked, beginAtZero: true,
      },
      [labelAxisKey]: {
        grid: { color: isHorizontal ? "transparent" : defaults.gridColor, drawBorder: false },
        ticks: {
          color: defaults.textColor, font: { family: "'Figtree'", size: isHorizontal ? 11 : 10, weight: 500 },
          maxRotation: smartRotation, minRotation: smartRotation > 0 ? smartRotation - 10 : 0,
          autoSkip: true, autoSkipPadding: 8, maxTicksLimit: isHorizontal ? 20 : 14,
          // Horizontal bars previously passed `undefined` here, which replaced
          // Chart.js's default category formatter and printed row indexes.
          callback: truncatingLabel(isHorizontal ? 24 : 18),
        },
        title: axisTitle(isHorizontal ? chartSpec.y_label : chartSpec.x_label, defaults),
        stacked: isStacked,
      },
    };
  }

  return config;
}

function buildNamedScatter(chartSpec, data, nameKey, numCols, defaults, keyIsCurrency) {
  let xKey = bestColumnFor(chartSpec.x_label, numCols);
  let yKey = bestColumnFor(chartSpec.y_label, numCols.filter((c) => c !== xKey));
  if (!xKey || !yKey) { xKey = numCols[0]; yKey = numCols[1]; }

  const color = getColors(chartSpec.color_scheme, 1)[0];
  const xCurr = keyIsCurrency(xKey), yCurr = keyIsCurrency(yKey);
  const xTitle = chartSpec.x_label || formatColumnName(xKey);
  const yTitle = chartSpec.y_label || formatColumnName(yKey);
  const points = data
    .filter((r) => isNumeric(r[xKey]) && isNumeric(r[yKey]))
    .map((r) => ({ x: Number(r[xKey]), y: Number(r[yKey]), name: String(r[nameKey]) }));

  const axis = (title, curr) => ({
    type: "linear",
    grid: { color: defaults.gridColor, drawBorder: false },
    ticks: {
      color: defaults.textColor, font: { family: "'Figtree'", size: 11, weight: 500 },
      callback: (v) => (typeof v !== "number" ? v : formatNum(v, curr)), maxTicksLimit: 8, padding: 4,
    },
    title: axisTitle(title, defaults),
    beginAtZero: false,
  });

  return {
    type: "scatter",
    data: {
      datasets: [{
        label: chartSpec.title || `${yTitle} vs ${xTitle}`,
        data: points,
        backgroundColor: color + "cc",
        borderColor: color,
        borderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 8,
        pointBackgroundColor: color + "cc",
        pointBorderColor: color,
        pointBorderWidth: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      devicePixelRatio: Math.ceil((typeof window !== "undefined" && window.devicePixelRatio) || 2),
      interaction: { intersect: true, mode: "nearest" },
      plugins: {
        legend: { display: false, labels: legendLabels(defaults) },
        tooltip: {
          ...tooltipBase(defaults),
          callbacks: {
            title: (items) => (items.length ? items[0].raw?.name || "" : ""),
            label: (ctx) => [
              ` ${xTitle}: ${formatNum(ctx.parsed.x, xCurr)}`,
              ` ${yTitle}: ${formatNum(ctx.parsed.y, yCurr)}`,
            ],
          },
        },
      },
      scales: { x: axis(xTitle, xCurr), y: axis(yTitle, yCurr) },
      animation: { duration: 800, easing: "easeOutQuart" },
      onHover: (event, elements) => {
        if (event.native) event.native.target.style.cursor = elements.length ? "pointer" : "default";
      },
    },
    _scatter: { xKey, yKey, nameKey },
  };
}

function axisTitle(text, defaults) {
  return text ? {
    display: true, text,
    color: defaults.textColor, font: { family: "'Figtree'", size: 11, weight: 700 }, padding: { top: 8 },
  } : undefined;
}

function legendLabels(defaults) {
  return {
    color: defaults.textColor,
    font: { family: "'Figtree', sans-serif", size: 11, weight: 500 },
    padding: 12, usePointStyle: true, pointStyleWidth: 8, boxWidth: 8, boxHeight: 8,
  };
}

function tooltipBase(defaults) {
  const light = defaults.bgColor === "#ffffff";
  return {
    enabled: true,
    backgroundColor: light ? "rgba(15,23,42,0.96)" : "rgba(255,255,255,0.97)",
    titleColor: light ? "#f1f5f9" : "#0f172a",
    bodyColor: light ? "#e2e8f0" : "#334155",
    borderColor: light ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
    borderWidth: 1,
    padding: { top: 10, bottom: 10, left: 14, right: 14 },
    cornerRadius: 10, caretSize: 6, caretPadding: 8,
    titleFont: { family: "'Figtree', sans-serif", size: 12, weight: 700 },
    bodyFont: { family: "'Figtree', sans-serif", size: 11, weight: 500 },
    titleMarginBottom: 8, bodySpacing: 6, boxPadding: 6,
    displayColors: true, usePointStyle: true,
  };
}
