import {
  Compass,
  Cpu,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  WifiOff,
} from "lucide-react";
import RoverVisualization from "../components/rover/RoverVisualization";
import type { TelemetryData } from "../types/telemetry";
import {
  FRONT_OBSTACLE_THRESHOLD_CM,
  formatDirectionLabel,
  formatDistance,
  formatRoverStateLabel,
  isValidIrArray,
} from "../utils/telemetryMath";
import "./RoverPage.css";

interface RoverPageProps {
  data: TelemetryData;
  isConnected: boolean;
}

const IR_GPIO_PINS = ["GPIO 34", "GPIO 35", "GPIO 33", "GPIO 13", "GPIO 14"];

export default function RoverPage({ data, isConnected }: RoverPageProps) {
  const { front, leftBin, rightBin } = data.sensors.ultrasonic;
  const irValid = isValidIrArray(data.sensors.ir);

  // Normalize front distance on an 80 cm visual scale (20 cm threshold = 25%).
  const proximityRatio =
    front !== null ? Math.max(0, Math.min(100, (front / 80) * 100)) : 0;

  const activeLineChannels = irValid
    ? data.sensors.ir
        .map((val, index) => (val === 0 ? `S${index + 1}` : null))
        .filter((label): label is string => label !== null)
    : [];

  return (
    <>
      <section className="rover-page-main">
        {/* Large Top-View 3D Rover */}
        <section className="card rover-stage-card">
          <div className="card-header" style={{ marginBottom: 0 }}>
            <div>
              <span className="card-eyebrow">LIVE KINEMATIC VIEW</span>
              <h2 className="card-title">Top-View Rover Telemetry</h2>
              <p className="card-subtitle">
                Two differential drive wheels, front HC-SR04 radar, bin sensors &
                5-channel IR nose array
              </p>
            </div>

            <span
              className={`badge ${
                data.source === "esp32" ? "accent" : "warning"
              }`}
            >
              {data.source === "esp32" ? "ESP32 LIVE" : "MOCK DATA"}
            </span>
          </div>

          <RoverVisualization
            direction={data.rover.direction}
            state={data.rover.state}
            obstacleDetected={data.rover.obstacleDetected}
            frontDistance={front}
            leftBinDistance={leftBin}
            rightBinDistance={rightBin}
            irSensors={data.sensors.ir}
            size="large"
            showCallouts
          />

          <div className="rover-legend-row">
            <div className="rover-legend-items">
              <span className="rover-legend-dot">
                <i style={{ background: "#34d399" }} />
                Active / Line Lock (IR = 0)
              </span>
              <span className="rover-legend-dot">
                <i style={{ background: "#f43f5e" }} />
                Obstacle Alert (&le; {FRONT_OBSTACLE_THRESHOLD_CM} cm)
              </span>
              <span className="rover-legend-dot">
                <i style={{ background: "#f59e0b" }} />
                Sensor Unavailable / Hold
              </span>
            </div>
            <span className="mono">TB6612FNG · 2WD DIFFERENTIAL</span>
          </div>
        </section>

        {/* Right Column: Drive State & Front Obstacle Radar */}
        <div className="rover-telemetry-stack">
          <section className="card">
            <div className="card-header">
              <div>
                <span className="card-eyebrow">NAVIGATION CONTROL</span>
                <h3 className="card-title">Movement & Obstacle Status</h3>
              </div>
              <Compass size={18} color="var(--accent-bright)" />
            </div>

            <div
              className={`rover-alert-panel ${
                data.rover.obstacleDetected ? "danger" : ""
              }`}
            >
              {data.rover.obstacleDetected ? (
                <ShieldAlert size={20} />
              ) : (
                <ShieldCheck size={20} />
              )}
              <div>
                <strong>
                  {data.rover.obstacleDetected
                    ? "Obstacle Detected — Rover Halted"
                    : "Forward Path Clear"}
                </strong>
                <p>
                  {data.rover.obstacleDetected
                    ? `Front clearance (${formatDistance(front)}) is within the ${FRONT_OBSTACLE_THRESHOLD_CM} cm safety stop zone.`
                    : `Rover is operating normally (${formatDirectionLabel(
                        data.rover.direction
                      )}).`}
                </p>
              </div>
            </div>

            <div className="rover-meta-grid" style={{ marginTop: "14px" }}>
              <div className="rover-meta-cell">
                <span>Movement Direction</span>
                <strong>{formatDirectionLabel(data.rover.direction)}</strong>
              </div>

              <div className="rover-meta-cell">
                <span>Rover State</span>
                <strong>{formatRoverStateLabel(data.rover.state)}</strong>
              </div>

              <div className="rover-meta-cell">
                <span>Telemetry Source</span>
                <strong
                  style={{
                    color:
                      data.source === "esp32"
                        ? "var(--accent-bright)"
                        : "var(--warning)",
                  }}
                >
                  {data.source === "esp32" ? "ESP32 Hardware" : "Mock Stream"}
                </strong>
              </div>

              <div className="rover-meta-cell">
                <span>API Connection</span>
                <strong
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    color: isConnected
                      ? "var(--accent-bright)"
                      : "var(--danger)",
                  }}
                >
                  {isConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
                  {isConnected ? "Connected" : "Disconnected"}
                </strong>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <span className="card-eyebrow">FRONT ULTRASONIC · HC-SR04</span>
                <h3 className="card-title">Obstacle Range Telemetry</h3>
                <p className="card-subtitle">
                  TRIG: GPIO 27 · ECHO: GPIO 26
                </p>
              </div>
              <Radar
                size={18}
                color={
                  data.rover.obstacleDetected
                    ? "var(--danger)"
                    : "var(--accent-bright)"
                }
              />
            </div>

            <div className="proximity-meter-box">
              <div className="proximity-meter-header">
                <span className="proximity-value mono">
                  {formatDistance(front)}
                </span>
                <span
                  className={`badge ${
                    front === null
                      ? "warning"
                      : data.rover.obstacleDetected
                        ? "danger"
                        : "accent"
                  }`}
                >
                  {front === null
                    ? "SENSOR OFFLINE"
                    : data.rover.obstacleDetected
                      ? "STOP ZONE"
                      : "SAFE CLEARANCE"}
                </span>
              </div>

              <div
                className="proximity-track"
                aria-label="Front ultrasonic distance gauge"
              >
                <div
                  className={`proximity-fill ${
                    data.rover.obstacleDetected ? "danger" : ""
                  }`}
                  style={{ width: `${proximityRatio}%` }}
                />
                <div
                  className="proximity-threshold-line"
                  title={`Obstacle threshold: ${FRONT_OBSTACLE_THRESHOLD_CM} cm`}
                />
              </div>

              <div className="proximity-scale mono">
                <span>0 cm</span>
                <span style={{ color: "var(--danger)" }}>
                  {FRONT_OBSTACLE_THRESHOLD_CM} cm threshold
                </span>
                <span>80+ cm</span>
              </div>
            </div>
          </section>
        </div>
      </section>

      {/* 5-Channel IR Sensor Array Breakdown */}
      <section className="card">
        <div className="card-header">
          <div>
            <span className="card-eyebrow">LINE-FOLLOWING ARRAY</span>
            <h3 className="card-title">Five-Channel IR Sensor Readings</h3>
            <p className="card-subtitle">
              Hardware logic: <span className="mono">0 = BLACK (Line)</span> ·{" "}
              <span className="mono">1 = WHITE (Surface)</span>
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Cpu size={16} color="var(--text-muted)" />
            <span className={`badge mono ${irValid ? "accent" : "danger"}`}>
              {!irValid
                ? "INVALID ARRAY"
                : activeLineChannels.length > 0
                  ? `LINE ON ${activeLineChannels.join(", ")}`
                  : "NO LINE DETECTED"}
            </span>
          </div>
        </div>

        <div className="ir-array-grid">
          {(irValid ? data.sensors.ir : [null, null, null, null, null]).map(
            (value, index) => {
              const isBlack = value === 0;
              return (
                <div
                  key={index}
                  className={`ir-channel-card ${isBlack ? "line-active" : ""}`}
                >
                  <div className="ir-channel-header mono">
                    <span>IR S{index + 1}</span>
                    <span className="ir-channel-dot" />
                  </div>

                  <strong className="ir-channel-bit mono">
                    {value === null ? "--" : value}
                  </strong>

                  <span className="ir-channel-label">
                    {value === null
                      ? "N/A"
                      : isBlack
                        ? "BLACK · LINE"
                        : "WHITE"}
                  </span>

                  <span className="ir-channel-pin mono">
                    {IR_GPIO_PINS[index]}
                  </span>
                </div>
              );
            }
          )}
        </div>
      </section>
    </>
  );
}