
import {
  Activity,
  Battery,
  Gauge,
  Radio,
  Wifi,
} from "lucide-react";

import SensorCard from "./components/SensorCard";
import { useTelemetry } from "./hooks/useTelemetry";

import "./App.css";

function App() {
  const { data, error, loading } = useTelemetry();

  if (loading) {
    return <div className="loading-screen">Connecting to Social Catalyst 1...</div>;
  }

  if (error || !data) {
    return <div className="loading-screen error">{error ?? "No telemetry available"}</div>;
  }

  const directionLabel = {
    straight: "Moving Forward",
    turn_left: "Turning Left",
    turn_right: "Turning Right",
    stopped: "Stopped",
  }[data.rover.direction];

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <div className="brand-label">SOCIAL CATALYST TEAM</div>
          <h1>Social Catalyst 1</h1>
          <p>Smart Waste Management · Rover Control Center</p>
        </div>

        <div className="connection-status">
          <span className="status-dot" />
          <Wifi size={17} />
          MOCK DATA CONNECTED
        </div>
      </header>

      <section className="overview">
        <div>
          <span className="section-label">ROVER STATUS</span>
          <h2>{directionLabel}</h2>
          <p>{data.rover.obstacleDetected ? "Obstacle detected" : "Path clear"}</p>
        </div>

        <div className="rover-indicator">
          <div className={`rover-icon direction-${data.rover.direction}`}>
            <Activity size={54} />
          </div>
          <span>ROVER LIVE VIEW</span>
        </div>
      </section>

      <section className="sensor-grid">
        <SensorCard
          title="Battery"
          value={`${data.battery.percentage}%`}
          subtitle={`${data.battery.voltage} V · Simulated`}
          icon={<Battery />}
        />

        <SensorCard
          title="Waste Weight"
          value={`${data.weight.kg.toFixed(1)} kg`}
          subtitle="Simulated load"
          icon={<Gauge />}
        />

        <SensorCard
          title="Front Distance"
          value={data.sensors.ultrasonic.front === null ? "--" : `${data.sensors.ultrasonic.front.toFixed(1)} cm`}
          subtitle="Obstacle sensor"
          icon={<Radio />}
        />

        <SensorCard
          title="Bin Fill Sensors"
          value={`${data.sensors.ultrasonic.leftBin ?? "--"} / ${data.sensors.ultrasonic.rightBin ?? "--"}`}
          subtitle="Left / Right · cm"
          icon={<Activity />}
        />
      </section>

      <section className="panel">
        <h2>IR Sensor Array</h2>
        <p>Raw digital readings from all five sensors</p>

        <div className="ir-grid">
          {data.sensors.ir.map((value, index) => (
            <div className="ir-item" key={index}>
              <span>IR {index + 1}</span>
              <strong>{value}</strong>
              <small>{value === 0 ? "BLACK" : "WHITE"}</small>
            </div>
          ))}
        </div>
      </section>

      <footer>
        SOCIAL CATALYST 1 · TELEMETRY SOURCE: {data.source.toUpperCase()}
      </footer>
    </main>
  );
}

export default App;
