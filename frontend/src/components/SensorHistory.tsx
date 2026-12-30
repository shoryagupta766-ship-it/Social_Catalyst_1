
interface SensorHistoryProps {
  values: number[];
}

export default function SensorHistory({ values }: SensorHistoryProps) {
  const width = 600;
  const height = 160;

  const points = values.map((value, index) => {
    const x = values.length <= 1
      ? width / 2
      : (index / (values.length - 1)) * width;

    const y = height - Math.max(0, Math.min(100, value)) / 100 * height;

    return `${x},${y}`;
  }).join(" ");

  return (
    <div className="history-card">
      <div className="history-heading">
        <div>
          <span className="section-label">TELEMETRY ANALYTICS</span>
          <h3>Bin Fill History</h3>
        </div>
        <span className="history-live">MOCK PLAYBACK</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="history-chart"
        role="img"
        aria-label="Bin fill percentage history"
      >
        {[25, 50, 75].map((level) => (
          <line
            key={level}
            x1="0"
            y1={height - level / 100 * height}
            x2={width}
            y2={height - level / 100 * height}
            stroke="#29384d"
            strokeDasharray="5 5"
          />
        ))}

        {values.length > 1 && (
          <polyline
            points={points}
            fill="none"
            stroke="#38d9a9"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>

      <div className="history-footer">
        <span>Earlier readings</span>
        <span>Latest readings</span>
      </div>
    </div>
  );
}
