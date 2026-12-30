import { useState } from "react";
import SensorHistory from "../components/analytics/SensorHistory";
import type { TelemetryData, TelemetrySample } from "../types/telemetry";
import {
  FRONT_OBSTACLE_THRESHOLD_CM,
  calculateBinFill,
  formatClockTime,
  isValidIrArray,
} from "../utils/telemetryMath";
import "../components/analytics/Analytics.css";

interface AnalyticsPageProps {
  data: TelemetryData;
  sessionHistory: TelemetrySample[];
  backendHistory: TelemetryData[];
}

type HistorySourceMode = "session" | "backend";

export default function AnalyticsPage({
  data,
  sessionHistory,
  backendHistory,
}: AnalyticsPageProps) {
  const [mode, setMode] = useState<HistorySourceMode>("session");

  // Convert GET /api/telemetry/history snapshot to the unified TelemetrySample shape without fabricating timestamps.
  const normalizedBackend: TelemetrySample[] = backendHistory.map(
    (item, idx) => ({
      receivedAt: idx,
      source: item.source,
      fillPercentage: calculateBinFill(
        item.sensors.ultrasonic.leftBin,
        item.sensors.ultrasonic.rightBin
      ),
      frontDistance: item.sensors.ultrasonic.front,
      leftBinDistance: item.sensors.ultrasonic.leftBin,
      rightBinDistance: item.sensors.ultrasonic.rightBin,
      ir: [...item.sensors.ir],
      batteryPercentage: item.battery.percentage,
      batteryVoltage: item.battery.voltage,
      weightKg: item.weight.kg,
      roverDirection: item.rover.direction,
      roverState: item.rover.state,
      obstacleDetected: item.rover.obstacleDetected,
    })
  );

  const activeSamples = mode === "session" ? sessionHistory : normalizedBackend;

  const startLabel =
    mode === "session" && activeSamples.length > 0
      ? formatClockTime(activeSamples[0].receivedAt)
      : "Sample #1";

  const endLabel =
    mode === "session" && activeSamples.length > 0
      ? formatClockTime(activeSamples[activeSamples.length - 1].receivedAt)
      : `Sample #${activeSamples.length}`;

  // Dynamic ultrasonic Y-axis ceiling based on actual recorded values (minimum 60 cm).
  const allDistances = activeSamples
    .flatMap((s) => [s.frontDistance, s.leftBinDistance, s.rightBinDistance])
    .filter((v): v is number => v !== null);
  const maxUltrasonic = Math.max(
    60,
    Math.ceil((Math.max(0, ...allDistances) + 5) / 10) * 10
  );

  const fillValues = activeSamples.map((s) => s.fillPercentage);
  const validFills = fillValues.filter((v): v is number => v !== null);
  const avgFill =
    validFills.length > 0
      ? Math.round(validFills.reduce((a, b) => a + b, 0) / validFills.length)
      : null;

  const recentIrSamples = activeSamples.slice(-24);

  return (
    <>
      {/* Source Mode Toolbar */}
      <section className="card">
        <div className="analytics-toolbar">
          <div>
            <span className="card-eyebrow">TELEMETRY DATASET</span>
            <h2 className="card-title">Historical Sensor Streams</h2>
            <p className="card-subtitle">
              Visualizing strictly received telemetry packets — missing sensors
              leave clean gaps and are never fabricated.
            </p>
          </div>

          <div className="analytics-segmented" role="tablist" aria-label="History source">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "session"}
              className={`segment-btn ${mode === "session" ? "active" : ""}`}
              onClick={() => setMode("session")}
            >
              Live Session ({sessionHistory.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "backend"}
              className={`segment-btn ${mode === "backend" ? "active" : ""}`}
              onClick={() => setMode("backend")}
            >
              Backend /history ({backendHistory.length})
            </button>
          </div>
        </div>

        <div className="analytics-stats-strip">
          <div className="analytics-stat-box">
            <span>Active Source</span>
            <strong
              style={{
                color:
                  data.source === "esp32"
                    ? "var(--accent-bright)"
                    : "var(--warning)",
              }}
            >
              {data.source === "esp32" ? "ESP32 LIVE" : "MOCK STREAM"}
            </strong>
          </div>
          <div className="analytics-stat-box">
            <span>Session Average Fill</span>
            <strong className="mono">
              {avgFill !== null ? `${avgFill}%` : "N/A"}
            </strong>
          </div>
          <div className="analytics-stat-box">
            <span>Samples Recorded</span>
            <strong className="mono">{activeSamples.length}</strong>
          </div>
        </div>
      </section>

      {/* Primary Charts Grid: Bin Fill + Ultrasonic Trends */}
      <section className="grid-2">
        <SensorHistory
          eyebrow="CONTAINER CAPACITY"
          title="Bin Fill History"
          subtitle="Calculated from dual ultrasonic readings (40 cm temporary reference)"
          badgeText={data.source === "esp32" ? "ESP32 LIVE" : "MOCK STREAM"}
          badgeTone={data.source === "esp32" ? "accent" : "warning"}
          series={[
            {
              id: "fill",
              label: "Fill Level",
              color: "#34d399",
              values: fillValues,
              areaFill: true,
            },
          ]}
          minValue={0}
          maxValue={100}
          unit="%"
          referenceLine={{
            value: 80,
            label: "80% High Alert",
            color: "#f59e0b",
          }}
          startLabel={startLabel}
          endLabel={endLabel}
          emptyMessage="No valid dual-sensor bin fill readings recorded yet."
        />

        <SensorHistory
          eyebrow="HC-SR04 ULTRASONIC TELEMETRY"
          title="Ultrasonic Distance Trends"
          subtitle="Front obstacle sensor alongside left and right bin sensors"
          badgeText="DISTANCE (CM)"
          badgeTone="accent"
          series={[
            {
              id: "front",
              label: "Front",
              color: "#38bdf8",
              values: activeSamples.map((s) => s.frontDistance),
            },
            {
              id: "left-bin",
              label: "Left Bin",
              color: "#34d399",
              values: activeSamples.map((s) => s.leftBinDistance),
            },
            {
              id: "right-bin",
              label: "Right Bin",
              color: "#fbbf24",
              values: activeSamples.map((s) => s.rightBinDistance),
            },
          ]}
          minValue={0}
          maxValue={maxUltrasonic}
          unit=" cm"
          referenceLine={{
            value: FRONT_OBSTACLE_THRESHOLD_CM,
            label: `${FRONT_OBSTACLE_THRESHOLD_CM} cm Obstacle Limit`,
            color: "#f43f5e",
          }}
          startLabel={startLabel}
          endLabel={endLabel}
          emptyMessage="No ultrasonic distance samples available yet."
        />
      </section>

      {/* Secondary Row: IR Sensor Timeline + Battery Trend */}
      <section className="grid-2">
        <section className="card">
          <div className="card-header">
            <div>
              <span className="card-eyebrow">LINE-FOLLOWING MATRIX</span>
              <h3 className="card-title">5-Channel IR Sensor History</h3>
              <p className="card-subtitle">
                Emerald = BLACK line (0) · Slate = WHITE surface (1) across the
                latest {recentIrSamples.length} packets
              </p>
            </div>
            <span className="badge mono">S1 – S5</span>
          </div>

          {recentIrSamples.length === 0 ? (
            <div className="chart-empty">
              Waiting for incoming IR array packets...
            </div>
          ) : (
            <div className="ir-history-table">
              {[0, 1, 2, 3, 4].map((channelIdx) => {
                const currentVal = isValidIrArray(data.sensors.ir)
                  ? data.sensors.ir[channelIdx]
                  : null;

                return (
                  <div className="ir-history-row" key={channelIdx}>
                    <span className="ir-history-channel mono">
                      IR S{channelIdx + 1}
                    </span>

                    <div className="ir-history-strip">
                      {recentIrSamples.map((sample, sIdx) => {
                        const val = isValidIrArray(sample.ir)
                          ? sample.ir[channelIdx]
                          : -1;
                        return (
                          <div
                            key={sIdx}
                            className={`ir-history-cell ${
                              val === 0
                                ? "black"
                                : val === -1
                                  ? "invalid"
                                  : ""
                            }`}
                            title={`S${channelIdx + 1}: ${
                              val === 0
                                ? "BLACK (0)"
                                : val === 1
                                  ? "WHITE (1)"
                                  : "INVALID"
                            }`}
                          />
                        );
                      })}
                    </div>

                    <span
                      className={`ir-history-now mono ${
                        currentVal === 0 ? "black" : "white"
                      }`}
                    >
                      {currentVal === null
                        ? "N/A"
                        : currentVal === 0
                          ? "BLACK"
                          : "WHITE"}
                    </span>
                  </div>
                );
              })}

              <div className="chart-footer mono" style={{ marginTop: "6px" }}>
                <span>Older packets</span>
                <span>Current packet</span>
              </div>
            </div>
          )}
        </section>

        <SensorHistory
          eyebrow="POWER TELEMETRY"
          title="Battery Level Trend"
          subtitle="Recorded from actual telemetry packets (battery readings are simulated)"
          badgeText="SIMULATED"
          badgeTone="warning"
          series={[
            {
              id: "battery-pct",
              label: "Charge",
              color: "#f59e0b",
              values: activeSamples.map((s) => s.batteryPercentage),
              areaFill: true,
            },
          ]}
          minValue={0}
          maxValue={100}
          unit="%"
          referenceLine={{
            value: 20,
            label: "20% Low Battery",
            color: "#f43f5e",
          }}
          startLabel={startLabel}
          endLabel={endLabel}
          emptyMessage="No historical battery telemetry received yet."
        />
      </section>
    </>
  );
}