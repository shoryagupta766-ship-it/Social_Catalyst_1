import {
  AlertTriangle,
  CircleCheck,
  CircleX,
  Gauge,
  Info,
  Radio,
  Trash2,
} from "lucide-react";
import BinVisualization from "../components/bin/BinVisualization";
import type { TelemetryData } from "../types/telemetry";
import {
  BIN_EMPTY_REFERENCE_CM,
  calculateBinFill,
  formatDistance,
  getBinAverage,
  getFillSeverity,
} from "../utils/telemetryMath";
import "./BinPage.css";

interface BinPageProps {
  data: TelemetryData;
}

export default function BinPage({ data }: BinPageProps) {
  const { leftBin, rightBin } = data.sensors.ultrasonic;
  const fillPercentage = calculateBinFill(leftBin, rightBin);
  const binAverage = getBinAverage(leftBin, rightBin);
  const severity = getFillSeverity(fillPercentage);

  const leftAvailable = leftBin !== null;
  const rightAvailable = rightBin !== null;
  const bothAvailable = leftAvailable && rightAvailable;

  // Map individual ultrasonic clearances to visual fill ratios against the 40 cm reference.
  const leftFillRatio =
    leftBin !== null
      ? Math.max(
          0,
          Math.min(
            100,
            ((BIN_EMPTY_REFERENCE_CM - leftBin) / BIN_EMPTY_REFERENCE_CM) * 100
          )
        )
      : 0;

  const rightFillRatio =
    rightBin !== null
      ? Math.max(
          0,
          Math.min(
            100,
            ((BIN_EMPTY_REFERENCE_CM - rightBin) / BIN_EMPTY_REFERENCE_CM) * 100
          )
        )
      : 0;

  return (
    <section className="bin-page-grid">
      {/* Left Column: Large Interactive 3D Transparent Smart Dustbin */}
      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div>
            <span className="card-eyebrow">INTERACTIVE 3D CONTAINER</span>
            <h2 className="card-title">Smart Dustbin Inspection</h2>
            <p className="card-subtitle">
              Hover on desktop or tap on touch devices to inspect real-time
              liquid-style waste fill
            </p>
          </div>
          <Trash2 size={18} color="var(--accent-bright)" />
        </div>

        <BinVisualization
          fillPercentage={fillPercentage}
          weightKg={data.weight.kg}
          source={data.source}
          leftBinDistance={leftBin}
          rightBinDistance={rightBin}
        />
      </section>

      {/* Right Column: Dual Ultrasonic Diagnostics, Weight & Sensor Availability */}
      <div className="bin-right-stack">
        <section className="card">
          <div className="card-header">
            <div>
              <span className="card-eyebrow">CAPACITY TELEMETRY</span>
              <h3 className="card-title">Fill & Load Breakdown</h3>
              <p className="card-subtitle">
                Computed strictly from live left and right bin ultrasonic sensors
              </p>
            </div>
            <span
              className={`badge ${
                severity === "critical"
                  ? "danger"
                  : severity === "moderate" || severity === "unavailable"
                    ? "warning"
                    : "accent"
              }`}
            >
              {fillPercentage === null
                ? "UNAVAILABLE"
                : severity === "critical"
                  ? "HIGH FILL"
                  : severity === "moderate"
                    ? "MODERATE"
                    : "NORMAL"}
            </span>
          </div>

          {!bothAvailable && (
            <div
              className="bin-unavailable-banner"
              role="alert"
              style={{ marginBottom: "14px" }}
            >
              <AlertTriangle size={18} />
              <div>
                <strong>Fill Estimate Cannot Be Calculated</strong>
                <p>
                  Both left and right bin ultrasonic sensors must return valid
                  readings to compute bin fill percentage. RoadPulse will not
                  substitute simulated values.
                </p>
              </div>
            </div>
          )}

          <div className="bin-metric-grid">
            <div
              className={`bin-metric-tile ${
                severity === "critical"
                  ? "danger"
                  : severity === "unavailable"
                    ? "warn"
                    : ""
              }`}
            >
              <div className="bin-metric-top">
                <span>Calculated Fill</span>
                <Trash2 size={14} color="var(--accent-bright)" />
              </div>
              <strong className="bin-metric-value mono">
                {fillPercentage !== null ? `${fillPercentage}%` : "N/A"}
              </strong>
              <span className="bin-metric-sub">
                {binAverage !== null
                  ? `Mean clearance: ${binAverage.toFixed(1)} cm`
                  : "Waiting for dual-sensor lock"}
              </span>
            </div>

            <div className="bin-metric-tile">
              <div className="bin-metric-top">
                <span>Waste Weight</span>
                <Gauge size={14} color="var(--accent-bright)" />
              </div>
              <strong className="bin-metric-value mono">
                {data.weight.kg.toFixed(1)} kg
              </strong>
              <span className="bin-metric-sub">
                Simulated load (pending load cell)
              </span>
            </div>

            <div className={`bin-metric-tile ${!leftAvailable ? "warn" : ""}`}>
              <div className="bin-metric-top">
                <span>Left Ultrasonic</span>
                <Radio size={14} color={leftAvailable ? "var(--accent-bright)" : "var(--warning)"} />
              </div>
              <strong className="bin-metric-value mono">
                {formatDistance(leftBin)}
              </strong>
              <span className="bin-metric-sub mono">
                TRIG GPIO 0 · ECHO GPIO 4
              </span>
            </div>

            <div className={`bin-metric-tile ${!rightAvailable ? "warn" : ""}`}>
              <div className="bin-metric-top">
                <span>Right Ultrasonic</span>
                <Radio size={14} color={rightAvailable ? "var(--accent-bright)" : "var(--warning)"} />
              </div>
              <strong className="bin-metric-value mono">
                {formatDistance(rightBin)}
              </strong>
              <span className="bin-metric-sub mono">
                TRIG GPIO 2 · ECHO GPIO 15
              </span>
            </div>
          </div>

          <div className="bin-sensor-compare" style={{ marginTop: "16px" }}>
            <div className="sensor-bar-row">
              <div className="sensor-bar-label">
                <span>Left Sensor Fill Profile</span>
                <strong className="mono">
                  {leftAvailable
                    ? `${Math.round(leftFillRatio)}% (${formatDistance(leftBin)})`
                    : "Unavailable"}
                </strong>
              </div>
              <div className="sensor-bar-track">
                <div
                  className={`sensor-bar-fill ${!leftAvailable ? "missing" : ""}`}
                  style={{ width: `${leftFillRatio}%` }}
                />
              </div>
            </div>

            <div className="sensor-bar-row">
              <div className="sensor-bar-label">
                <span>Right Sensor Fill Profile</span>
                <strong className="mono">
                  {rightAvailable
                    ? `${Math.round(rightFillRatio)}% (${formatDistance(rightBin)})`
                    : "Unavailable"}
                </strong>
              </div>
              <div className="sensor-bar-track">
                <div
                  className={`sensor-bar-fill ${!rightAvailable ? "missing" : ""}`}
                  style={{ width: `${rightFillRatio}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Sensor Availability & Calibration Transparency */}
        <section className="card">
          <div className="card-header">
            <div>
              <span className="card-eyebrow">SENSOR DIAGNOSTICS</span>
              <h3 className="card-title">Bin Sensor Availability</h3>
            </div>
            <span
              className={`badge mono ${bothAvailable ? "accent" : "warning"}`}
            >
              {Number(leftAvailable) + Number(rightAvailable)}/2 SENSORS READY
            </span>
          </div>

          <div className="bin-availability-list">
            <div className="bin-availability-row">
              <div className="bin-availability-left">
                <strong>Left Bin HC-SR04</strong>
                <span className="mono">GPIO 0 (TRIG) / GPIO 4 (ECHO)</span>
              </div>
              <span
                className={`bin-availability-status ${
                  leftAvailable ? "ok" : "bad"
                }`}
              >
                {leftAvailable ? (
                  <>
                    <CircleCheck size={15} />
                    AVAILABLE
                  </>
                ) : (
                  <>
                    <CircleX size={15} />
                    UNAVAILABLE
                  </>
                )}
              </span>
            </div>

            <div className="bin-availability-row">
              <div className="bin-availability-left">
                <strong>Right Bin HC-SR04</strong>
                <span className="mono">GPIO 2 (TRIG) / GPIO 15 (ECHO)</span>
              </div>
              <span
                className={`bin-availability-status ${
                  rightAvailable ? "ok" : "bad"
                }`}
              >
                {rightAvailable ? (
                  <>
                    <CircleCheck size={15} />
                    AVAILABLE
                  </>
                ) : (
                  <>
                    <CircleX size={15} />
                    UNAVAILABLE
                  </>
                )}
              </span>
            </div>

            <div className="bin-availability-row">
              <div className="bin-availability-left">
                <strong>Weight Load Sensor</strong>
                <span>Telemetry field: weight.kg</span>
              </div>
              <span className="bin-availability-status warn">
                <Info size={15} />
                SIMULATED
              </span>
            </div>
          </div>

          <div className="bin-calibration-note">
            <Info size={16} />
            <span>
              Fill percentage currently uses the temporary{" "}
              <strong className="mono">{BIN_EMPTY_REFERENCE_CM} cm</strong>{" "}
              empty-bin reference height (
              <span className="mono">((40 - avg) / 40) × 100</span>). Physical
              container calibration will update this reference during hardware
              integration.
            </span>
          </div>
        </section>
      </div>
    </section>
  );
}