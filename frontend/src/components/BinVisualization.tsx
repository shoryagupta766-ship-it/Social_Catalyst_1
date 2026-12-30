
import "../bin/BinVisualization.css";

interface BinVisualizationProps {
  fillPercentage: number;
  weight: number;
}

export default function BinVisualization({
  fillPercentage,
  weight,
}: BinVisualizationProps) {
  const fill = Math.max(0, Math.min(100, fillPercentage));

  return (
    <div className="bin-card">
      <div className="bin-heading">
        <div>
          <span className="bin-label">WASTE CONTAINER</span>
          <h3>Smart Bin</h3>
        </div>

        <span className="bin-badge">SIMULATED</span>
      </div>

      <div className="bin-visual-area">
        <div className="bin-3d">
          <div className="bin-lid" />
          <div className="bin-front">
            <div
              className="bin-fill"
              style={{ height: `${fill}%` }}
            />
          </div>
          <div className="bin-side" />
        </div>
      </div>

      <div className="bin-stat-row">
        <div>
          <span>FILL LEVEL</span>
          <strong>{fill}%</strong>
        </div>

        <div>
          <span>WEIGHT</span>
          <strong>{weight.toFixed(1)} kg</strong>
        </div>
      </div>

      <div className="bin-progress">
        <div style={{ width: `${fill}%` }} />
      </div>
    </div>
  );
}
