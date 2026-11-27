import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";
import { buildChartConfig } from "./chartConfig.js";

// Renders one chart spec via Chart.js, managing the canvas lifecycle.
// - `spec` is the chart spec (type, color_scheme, x_label, y_label, ...).
// - `data` (optional) overrides spec.data — used by the per-chart filter drawer.
// - `onReady(instance, idx)` exposes the live Chart.js instance to the parent
//   (used for PDF image export + per-chart downloads).
export default function ChartView({ spec, data: dataOverride, theme, onReady, chartIdx, wide }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const rows = dataOverride || (spec && spec.data) || [];

  useEffect(() => {
    if (!canvasRef.current || !spec || !Array.isArray(rows) || rows.length === 0) return;

    const instance = buildChart(canvasRef.current, spec, rows, theme);
    chartRef.current = instance;
    if (instance && onReadyRef.current) onReadyRef.current(instance, chartIdx);

    return () => {
      if (chartRef.current) {
        try { chartRef.current.destroy(); } catch { /* */ }
        chartRef.current = null;
      }
      if (onReadyRef.current) onReadyRef.current(null, chartIdx);
    };
    // Re-render when the data reference, type, scheme or theme changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, theme, spec.type, spec.color_scheme, spec.x_label, spec.y_label]);

  if (!spec || !Array.isArray(rows) || rows.length === 0) {
    return <div style={{ color: "#94a3b8", fontSize: "0.85rem", padding: "1rem" }}>No data for this chart.</div>;
  }
  return (
    <div style={{ position: "relative", height: wide ? 310 : 270 }}>
      <canvas ref={canvasRef} />
    </div>
  );
}

// Config building lives in chartConfig.js (pure, testable in Node); this only
// adds the canvas background plugin and instantiates Chart.js.
function buildChart(canvas, chartSpec, data, theme) {
  const config = buildChartConfig(chartSpec, data, theme);
  if (!config) return null;
  const bgColor = theme === "dark" ? "#161b22" : "#ffffff";
  const canvasBgPlugin = {
    id: "canvasBackground",
    beforeDraw(chart) {
      const ctx = chart.ctx;
      ctx.save();
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = bgColor === "#ffffff" ? "rgba(255,255,255,0.94)" : "rgba(22,27,34,0.94)";
      ctx.fillRect(0, 0, chart.width, chart.height);
      ctx.restore();
    },
  };
  config.plugins = [canvasBgPlugin];
  return new Chart(canvas, config);
}
