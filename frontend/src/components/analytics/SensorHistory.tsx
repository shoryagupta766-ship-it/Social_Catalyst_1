import { useId } from "react";
import "./Analytics.css";

export interface ChartSeries {
  id: string;
  label: string;
  color: string;
  values: Array<number | null>;
  areaFill?: boolean;
}

interface SensorHistoryProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeTone?: "accent" | "warning" | "neutral";
  series: ChartSeries[];
  minValue: number;
  maxValue: number;
  unit: string;
  referenceLine?: {
    value: number;
    label: string;
    color: string;
  };
  startLabel: string;
  endLabel: string;
  emptyMessage: string;
}

interface Point {
  x: number;
  y: number;
  value: number;
}

export default function SensorHistory({
  eyebrow,
  title,
  subtitle,
  badgeText,
  badgeTone = "neutral",
  series,
  minValue,
  maxValue,
  unit,
  referenceLine,
  startLabel,
  endLabel,
  emptyMessage,
}: SensorHistoryProps) {
  const uid = useId().replace(/:/g, "");

  const width = 580;
  const height = 190;
  const padLeft = 40;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 18;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const range = Math.max(1, maxValue - minValue);

  const sampleCount = Math.max(0, ...series.map((s) => s.values.length));
  const totalValidPoints = series.reduce(
    (sum, s) => sum + s.values.filter((v) => v !== null).length,
    0
  );

  function toX(index: number): number {
    if (sampleCount <= 1) return padLeft + plotWidth / 2;
    return padLeft + (index / (sampleCount - 1)) * plotWidth;
  }

  function toY(value: number): number {
    const clamped = Math.max(minValue, Math.min(maxValue, value));
    return padTop + plotHeight - ((clamped - minValue) / range) * plotHeight;
  }

  // Split each series into contiguous non-null segments so missing readings never plot fake zeros.
  function buildSegments(values: Array<number | null>): Point[][] {
    const segments: Point[][] = [];
    let current: Point[] = [];

    values.forEach((val, idx) => {
      if (val === null) {
        if (current.length > 0) {
          segments.push(current);
          current = [];
        }
      } else {
        current.push({ x: toX(idx), y: toY(val), value: val });
      }
    });

    if (current.length > 0) {
      segments.push(current);
    }

    return segments;
  }

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const val = minValue + ratio * range;
    return {
      val,
      label: Number.isInteger(val) ? `${val}` : val.toFixed(1),
      y: toY(val),
    };
  });

  const badgeClass =
    badgeTone === "accent"
      ? "badge accent mono"
      : badgeTone === "warning"
        ? "badge warning mono"
        : "badge mono";

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <span className="card-eyebrow">{eyebrow}</span>
          <h3 className="card-title">{title}</h3>
          <p className="card-subtitle">{subtitle}</p>
        </div>
        <span className={badgeClass}>{badgeText}</span>
      </div>

      <div className="chart-legend">
        {series.map((item) => {
          const latest = [...item.values]
            .reverse()
            .find((v): v is number => v !== null);
          return (
            <span className="chart-legend-item" key={item.id}>
              <span
                className="chart-legend-swatch"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.label}:</span>
              <strong className="mono" style={{ color: "var(--text-primary)" }}>
                {latest !== undefined
                  ? `${Number.isInteger(latest) ? latest : latest.toFixed(1)}${unit}`
                  : "--"}
              </strong>
            </span>
          );
        })}
      </div>

      {totalValidPoints === 0 ? (
        <div className="chart-empty">{emptyMessage}</div>
      ) : (
        <div className="chart-svg-wrap">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="chart-svg"
            role="img"
            aria-label={`${title} line chart`}
          >
            <defs>
              {series
                .filter((s) => s.areaFill)
                .map((s) => (
                  <linearGradient
                    key={s.id}
                    id={`area-${uid}-${s.id}`}
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={s.color} stopOpacity="0" />
                  </linearGradient>
                ))}
            </defs>

            {/* Horizontal Grid Lines & Y-Axis Ticks */}
            {yTicks.map((tick) => (
              <g key={tick.label}>
                <line
                  x1={padLeft}
                  y1={tick.y}
                  x2={width - padRight}
                  y2={tick.y}
                  stroke="rgba(148, 163, 184, 0.14)"
                  strokeDasharray="4 4"
                />
                <text
                  x={padLeft - 8}
                  y={tick.y + 3.5}
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="9.5"
                  fontFamily="var(--font-mono)"
                >
                  {tick.label}
                </text>
              </g>
            ))}

            {/* Optional Threshold Reference Line */}
            {referenceLine &&
              referenceLine.value >= minValue &&
              referenceLine.value <= maxValue && (
                <g>
                  <line
                    x1={padLeft}
                    y1={toY(referenceLine.value)}
                    x2={width - padRight}
                    y2={toY(referenceLine.value)}
                    stroke={referenceLine.color}
                    strokeWidth="1.3"
                    strokeDasharray="5 4"
                    opacity="0.85"
                  />
                  <text
                    x={width - padRight - 4}
                    y={toY(referenceLine.value) - 5}
                    textAnchor="end"
                    fill={referenceLine.color}
                    fontSize="9"
                    fontWeight="600"
                    fontFamily="var(--font-mono)"
                  >
                    {referenceLine.label}
                  </text>
                </g>
              )}

            {/* Series Area Fills, Polylines & Latest Markers */}
            {series.map((s) => {
              const segments = buildSegments(s.values);
              return (
                <g key={s.id}>
                  {segments.map((segment, segIdx) => {
                    const linePoints = segment
                      .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                      .join(" ");

                    const first = segment[0];
                    const last = segment[segment.length - 1];
                    const baseY = padTop + plotHeight;

                    return (
                      <g key={segIdx}>
                        {s.areaFill && segment.length > 1 && (
                          <polygon
                            points={`${first.x.toFixed(1)},${baseY} ${linePoints} ${last.x.toFixed(1)},${baseY}`}
                            fill={`url(#area-${uid}-${s.id})`}
                          />
                        )}

                        {segment.length > 1 && (
                          <polyline
                            points={linePoints}
                            fill="none"
                            stroke={s.color}
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}

                        {/* Plot point dots for sparse segments or final reading */}
                        {segment.length === 1 ? (
                          <circle
                            cx={first.x}
                            cy={first.y}
                            r="3.8"
                            fill={s.color}
                          />
                        ) : (
                          <circle
                            cx={last.x}
                            cy={last.y}
                            r="3.5"
                            fill={s.color}
                            stroke="#070c16"
                            strokeWidth="1.5"
                          />
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>

          <div className="chart-footer mono">
            <span>{startLabel}</span>
            <span>{sampleCount} samples</span>
            <span>{endLabel}</span>
          </div>
        </div>
      )}
    </section>
  );
}
