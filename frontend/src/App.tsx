import { Activity, Battery, Gauge, Radio, Wifi } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import SensorHistory from "./components/SensorHistory";
import ActivityLog, { type ActivityEvent } from "./components/ActivityLog";

import SensorCard from "./components/SensorCard";
import { useTelemetry } from "./hooks/useTelemetry";
import RoverVisualization from "./components/RoverVisualization";
import BinVisualization from "./components/BinVisualization";

import "./App.css";

function App() {

  const { data, error, loading } = useTelemetry();
  const [history, setHistory] = useState<number[]>([]);
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const previousState = useRef<string | null>(null);

  useEffect(() => {
    if (!data) return;

    const left = data.sensors.ultrasonic.leftBin;
    const right = data.sensors.ultrasonic.rightBin;

    if (left !== null && right !== null) {
      const average = (left + right) / 2;

      const fill = Math.round(
        Math.max(0, Math.min(100, ((40 - average) / 40) * 100))
      );

      setHistory((previous) => [...previous, fill].slice(-20));
    }

    const state = data.rover.state;
    const direction = data.rover.direction;
    const eventKey = `${state}-${direction}-${data.rover.obstacleDetected}`;

    if (previousState.current !== eventKey) {
      previousState.current = eventKey;

      const newEvent: ActivityEvent = {
        id: Date.now(),
        message: data.rover.obstacleDetected
          ? "Obstacle detected — rover stopped"
          : `Rover ${direction.replace("_", " ")}`,
        time: new Date(data.timestamp).toLocaleTimeString(),
        type: data.rover.obstacleDetected ? "warning" : "info",
      };

      setEvents((previous) => [newEvent, ...previous].slice(0, 8));
    }
  }, [data]);
  if (loading && !data) {
    return (
      <div className="loading-screen">
        Connecting to Social Catalyst 1...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="loading-screen error">
        {error ?? "No telemetry available"}
      </div>
    );
  }

  const directionLabel = {
    straight: "Moving Forward",
    turn_left: "Turning Left",
    turn_right: "Turning Right",
    stopped: "Stopped",
  }[data.rover.direction];
  const binAverage =
    ((data.sensors.ultrasonic.leftBin ?? 30) +
      (data.sensors.ultrasonic.rightBin ?? 30)) / 2;

  // Temporary visual calibration.
  // Replace with measured empty-bin reference later.
  const fillPercentage = Math.round(
    Math.max(0, Math.min(100, ((40 - binAverage) / 40) * 100))
  );
  return (
    <main className="dashboard">
      {error && (
        <div className="backend-warning">
          <span className="status-dot" />
          BACKEND DISCONNECTED — SHOWING LAST RECEIVED DATA
        </div>
      )}
      <header className="dashboard-header">
        <div>
          <div className="brand-label">SOCIAL CATALYST TEAM</div>
          <h1>Social Catalyst 1</h1>
          <p>Smart Waste Management · Rover Control Center</p>
        </div>

        <div
          className={`connection-status ${data.source === "esp32" ? "live" : "mock"
            }`}
        >
          <span className="status-dot" />
          <Wifi size={17} />

          {data.source === "esp32" ? "ESP32 LIVE" : "MOCK DATA"}
        </div>
      </header>

      <section className="overview">
        <div>
          <span className="section-label">ROVER STATUS</span>
          <h2>{directionLabel}</h2>
          <p>
            {data.rover.obstacleDetected
              ? "Obstacle detected"
              : "Path clear"}
          </p>
        </div>

        <div className="rover-indicator">
          <RoverVisualization
            direction={data.rover.direction}
            state={data.rover.state}
          />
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
      <section className="visual-grid">
        <BinVisualization
          fillPercentage={fillPercentage}
          weight={data.weight.kg}
        />
      </section>
      <section className="analytics-grid">
        <SensorHistory values={history} />
        <ActivityLog events={events} />
      </section>

      <footer>
        SOCIAL CATALYST 1 · TELEMETRY SOURCE: {data.source.toUpperCase()}
      </footer>
    </main>
  );
}

export default App;
