import { egoToXY } from "./coordinates";

function samplesOf(group) {
  if (Array.isArray(group)) return group;
  if (group && typeof group === "object") return [group];
  return [];
}

export function overlayTraces(messages, colorFor) {
  const groups = Array.isArray(messages)
    ? [["r4", messages]]
    : Object.entries(messages || {});
  const traces = [];

  for (const [radarId, group] of groups) {
    for (const sample of samplesOf(group)) {
      const { azimuthCenter, left, right, range } = sample || {};

      if (![azimuthCenter, left, right, range].every(Number.isFinite)) continue;
      if (left < 0 || right < 0 || range <= 0) continue;

      const start = azimuthCenter - left;
      const end = azimuthCenter + right;
      const steps = Math.max(12, Math.ceil((left + right) / 2));
      const x = [0];
      const y = [0];

      for (let i = 0; i <= steps; i++) {
        const point = egoToXY(range, start + ((end - start) * i) / steps);
        x.push(point.x);
        y.push(point.y);
      }

      x.push(0);
      y.push(0);

      const center = egoToXY(range, azimuthCenter);
      const color = colorFor(radarId);

      traces.push(
        {
          type: "scatter",
          mode: "lines",
          x,
          y,
          fill: "toself",
          fillcolor: "rgba(46, 8, 84, 0.72)",
          line: { color, width: 2 },
          showlegend: false,
        },
        {
          type: "scatter",
          mode: "lines",
          x: [0, center.x],
          y: [0, center.y],
          line: { color, width: 1.5 },
          hoverinfo: "skip",
          showlegend: false,
        },
      );
    }
  }

  return traces;
}
