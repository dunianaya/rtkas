import React from 'react';

/**
 * DonutChart: grafik donat SVG murni.
 * props:
 *  - data: [{ label, value, color }]
 *  - size, thickness
 *  - centerLabel, centerValue
 */
const DonutChart = ({
  data = [],
  size = 176,
  thickness = 26,
  centerLabel = 'Total',
  centerValue = 0,
}) => {
  const total = data.reduce((acc, d) => acc + (Number(d.value) || 0), 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const cx = size / 2;
  const cy = size / 2;

  let offset = 0;
  const segments = data.map((d) => {
    const value = Number(d.value) || 0;
    const fraction = total > 0 ? value / total : 0;
    const dash = fraction * circumference;
    const segment = (
      <circle
        key={d.label}
        cx={cx}
        cy={cy}
        r={radius}
        fill="none"
        stroke={d.color}
        strokeWidth={thickness}
        strokeDasharray={`${dash} ${Math.max(circumference - dash, 0)}`}
        strokeDashoffset={-offset}
        transform={`rotate(-90 ${cx} ${cy})`}
      >
        <title>{`${d.label}: ${value}`}</title>
      </circle>
    );
    offset += dash;
    return segment;
  });

  return (
    <div className="donut-wrapper">
      <div className="donut-box" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Grafik donat">
          <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={thickness} />
          {total > 0 && segments}
        </svg>
        <div className="donut-center">
          <span className="donut-center-value">{centerValue}</span>
          <span className="donut-center-label">{centerLabel}</span>
        </div>
      </div>

      <div className="donut-legend">
        {data.map((d) => (
          <div key={d.label} className="donut-legend-item">
            <span className="donut-legend-left">
              <span className="legend-dot" style={{ backgroundColor: d.color }}></span>
              {d.label}
            </span>
            <strong>{d.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DonutChart;