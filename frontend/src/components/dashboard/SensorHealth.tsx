import { AlertTriangle, CircleCheck, CircleX } from "lucide-react";
import type { TelemetryData } from "../../types/telemetry";
import { formatDistance, isValidIrArray } from "../../utils/telemetryMath";
import "./Dashboard.css";

interface SensorHealthProps {
  data: TelemetryData;
  columns?: 2 | 4;
}

interface HealthItem {
  id: string;
  label: string;
  reading: string;
  statusLabel: string;
  tone: "ok" | "warn" | "bad";
}

export default function SensorHealth({
  data,
  columns = 2,
}: SensorHealthProps) {
  const { front, leftBin, rightBin } = data.sensors.ultrasonic;
  const irValid = isValidIrArray(data.sensors.ir);

  const items: HealthItem[] = [
    {
      id: "front",
      label: "Front Ultrasonic",
      reading: formatDistance(front),
      statusLabel:
        front === null
          ? "UNAVAILABLE"
          : data.rover.obstacleDetected
            ? "OBSTACLE"
            : "AVAILABLE",
      tone:
        front === null ? "bad" : data.rover.obstacleDetected ? "warn" : "ok",
    },
    {
      id: "left-bin",
      label: "Left Bin Sensor",
      reading: formatDistance(leftBin),
      statusLabel: leftBin === null ? "UNAVAILABLE" : "AVAILABLE",
      tone: leftBin === null ? "bad" : "ok",
    },
    {
      id: "right-bin",
      label: "Right Bin Sensor",
      reading: formatDistance(rightBin),
      statusLabel: rightBin === null ? "UNAVAILABLE" : "AVAILABLE",
      tone: rightBin === null ? "bad" : "ok",
    },
    {
      id: "ir-array",
      label: "5-Ch IR Array",
      reading: irValid ? data.sensors.ir.join(" ") : "Invalid",
      statusLabel: irValid ? "AVAILABLE" : "INVALID DATA",
      tone: irValid ? "ok" : "bad",
    },
  ];

  const availableCount = items.filter((item) => item.tone !== "bad").length;

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <span className="card-eyebrow">HARDWARE DIAGNOSTICS</span>
          <h3 className="card-title">Sensor Health</h3>
          <p className="card-subtitle">
            Live availability of incoming ESP32 sensor channels
          </p>
        </div>

        <span
          className={`badge mono ${
            availableCount === items.length ? "accent" : "warning"
          }`}
        >
          {availableCount}/{items.length} ONLINE
        </span>
      </div>

      <div className={`health-list ${columns === 4 ? "four-col" : ""}`}>
        {items.map((item) => (
          <div className="health-tile" key={item.id}>
            <div className="health-tile-top">
              <span className="health-tile-name">{item.label}</span>
              <span className="health-tile-reading mono">{item.reading}</span>
            </div>

            <div className={`health-state-row ${item.tone}`}>
              {item.tone === "ok" && <CircleCheck size={14} />}
              {item.tone === "warn" && <AlertTriangle size={14} />}
              {item.tone === "bad" && <CircleX size={14} />}
              <span>{item.statusLabel}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}