import React from 'react';

/**
 * Membulatkan nilai maksimum ke angka "cantik" agar skala sumbu Y rapi.
 */
const niceMax = (val) => {
  if (!val || val <= 0) return 1;
  const magnitude = Math.pow(10, Math.floor(Math.log10(val)));
  const normalized = val / magnitude;
  let nice = 10;
  if (normalized <= 1) nice = 1;
  else if (normalized <= 2) nice = 2;
  else if (normalized <= 2.5) nice = 2.5;
  else if (normalized <= 5) nice = 5;
  return nice * magnitude;
};

/**
 * Format angka ringkas untuk label sumbu, contoh: 1250000 -> "1.3 jt"
 */
export const formatCompact = (val) => {
  const v = Number(val) || 0;
  const abs = Math.abs(v);
  if (abs >= 1e9) return `${(v / 1e9).toFixed(1)} M`;
  if (abs >= 1e6) return `${(v / 1e6).toFixed(1)} jt`;
  if (abs >= 1e3) return `${Math.round(v / 1e3)} rb`;
  return `${Math.round(v)}`;
};

/**
 * BarChart: grafik batang SVG murni (mendukung multi-series/grouped bars).
 * props:
 *  - labels: string[]  -> label sumbu X
 *  - series: [{ name, color, data: number[] }]
 *  - height: number
 *  - yFormatter: (value) => string
 */
const BarChart = ({ labels = [], series = [], height = 250, yFormatter = formatCompact }) => {
  const width = 640;
  const padLeft = 58;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 34;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const allValues = series.flatMap((s) => s.data || []);
  const max = niceMax(Math.max(...allValues, 0));

  const groupW = chartW / Math.max(labels.length, 1);
  const barW = Math.min(28, (groupW * 0.62) / Math.max(series.length, 1));
  const ticks = 4;

  const yFor = (value) => padTop + chartH - (value / max) * chartH;

  if (labels.length === 0) {
    return <p className="chart-empty">Data belum tersedia untuk ditampilkan.</p>;
  }

  return (
    <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Grafik batang">
      {/* Garis bantu & label sumbu Y */}
      {Array.from({ length: ticks + 1 }).map((_, i) => {
        const value = (max / ticks) * i;
        const y = yFor(value);
        return (
          <g key={`tick-${i}`}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
            <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">
              {yFormatter(value)}
            </text>
          </g>
        );
      })}

      {/* Batang per grup */}
      {labels.map((label, i) => {
        const groupStart = padLeft + groupW * i + (groupW - barW * series.length) / 2;
        return (
          <g key={label}>
            {series.map((s, si) => {
              const value = (s.data || [])[i] || 0;
              const barH = value > 0 ? Math.max((value / max) * chartH, 3) : 0;
              const x = groupStart + si * barW;
              return (
                <rect
                  key={s.name}
                  x={x}
                  y={padTop + chartH - barH}
                  width={Math.max(barW - 3, 4)}
                  height={barH}
                  rx="3"
                  fill={s.color}
                >
                  <title>{`${s.name} ${label}: ${yFormatter(value)}`}</title>
                </rect>
              );
            })}
            <text
              x={padLeft + groupW * i + groupW / 2}
              y={height - 12}
              textAnchor="middle"
              fontSize="10.5"
              fill="#64748b"
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export default BarChart;