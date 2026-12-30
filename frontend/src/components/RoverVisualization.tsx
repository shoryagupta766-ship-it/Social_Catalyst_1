
import "../rover/RoverVisualization.css";

interface RoverVisualizationProps {
  direction: "straight" | "turn_left" | "turn_right" | "stopped";
  state: "moving" | "idle" | "obstacle";
}

export default function RoverVisualization({
  direction,
  state,
}: RoverVisualizationProps) {
  return (
    <div className="rover-stage">
      <div className="rover-grid" />

      <div className={`rover-model direction-${direction}`}>
        <div className="rover-front">
          <span className="rover-sensor" />
          <span className="rover-sensor" />
        </div>

        <div className="rover-body">
          <div className="rover-top-label">SC-01</div>
          <div className="rover-center">
            <div className="rover-core" />
          </div>
          <div className="rover-bottom-label">ROADPULSE</div>
        </div>

        <div className="rover-wheel wheel-left-front" />
        <div className="rover-wheel wheel-right-front" />
        <div className="rover-wheel wheel-left-back" />
        <div className="rover-wheel wheel-right-back" />
      </div>

      <div className="rover-state">
        <span className={state === "obstacle" ? "danger-dot" : "live-dot"} />
        {state.toUpperCase()}
      </div>

      <div className="rover-direction-label">
        {direction.replace("_", " ").toUpperCase()}
      </div>
    </div>
  );
}
