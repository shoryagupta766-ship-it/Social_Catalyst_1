import {
  AlertTriangle,
  ArrowRight,
  Battery,
  CircleCheck,
  CircleX,
  Gauge,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";
import SensorCard from "../components/dashboard/SensorCard";
import RoverVisualization from "../components/rover/RoverVisualization";
import type {
  ActivityEvent,
  NavSection,
  TelemetryData,
} from "../types/telemetry";
import {
  BIN_EMPTY_REFERENCE_CM,
  FRONT_OBSTACLE_THRESHOLD_CM,
  calculateBinFill,
  formatDirectionLabel,
  formatDistance,
  formatRoverStateLabel,
  getFillSeverity,
} from "../utils/telemetryMath";
import "../components/dashboard/Dashboard.css";

interface OverviewPageProps {
  data: TelemetryData;
  isConnected: boolean;
  events: ActivityEvent[];
  onNavigate: (section: NavSection) => void;
}

export default function OverviewPage({
  data,
  isConnected,
  events,
  onNavigate,
}: OverviewPageProps) {
  const { front, leftBin, rightBin } = data.sensors.ultrasonic;
  const fillPercentage = calculateBinFill(leftBin, rightBin);
  const fillSeverity = getFillSeverity(fillPercentage);

  const directionLabel = formatDirectionLabel(data.rover.direction);
  const roverStateLabel = formatRoverStateLabel(data.rover.state);
  const latestEvent = events[0] ?? null;

  const fillCardStatus =
    fillSeverity === "critical"
      ? "danger"
      : fillSeverity === "moderate" || fillSeverity === "unavailable"
        ? "warning"
        : "accent";

  const batteryStatus =
    data.battery.percentage <= 20
      ? "danger"
      : data.battery.percentage <= 40
        ? "warning"
        : "accent";

  const frontStatus =
    front === null
      ? "warning"
      : data.rover.obstacleDetected
        ? "danger"
        : "accent";

  return (
    <>
      {/* Hero Command Card + Compact Top-View 3D Rover */}
      <section className="card overview-hero">
        <div className="overview-hero-left">
          <div>
            <div className="overview-brand-row">
              <span className="badge accent">
                SOCIAL CATALYST 1 · MNIT JAIPUR
              </span>
              <span
                className={`badge ${
                  data.source === "esp32" ? "accent" : "warning"
                }`}
              >
                {data.source === "esp32" ? "ESP32 LIVE" : "MOCK TELEMETRY"}
              </span>
              <span className={`badge ${isConnected ? "accent" : "danger"}`}>
                {isConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
                {isConnected ? "BACKEND CONNECTED" : "DISCONNECTED"}
              </span>
            </div>

            <h2 className="overview-hero-title">
              RoadPulse Autonomous Waste Rover
            </h2>
            <p className="overview-hero-desc">
              Executive overview of live rover movement, obstacle status, bin
              capacity, power, and load telemetry.
            </p>
          </div>

          <div className="overview-status-strip">
            <div
              className={`overview-mini-stat ${
                data.rover.obstacleDetected ? "danger" : "accent"
              }`}
            >
              <span>Rover State</span>
              <strong>{directionLabel}</strong>
            </div>

            <div
              className={`overview-mini-stat ${
                data.rover.obstacleDetected ? "danger" : "accent"
              }`}
            >
              <span>Obstacle Status</span>
              <strong>
                {data.rover.obstacleDetected ? (
                  <>
                    <ShieldAlert size={15} />
                    Obstacle Detected
                  </>
                ) : (
                  <>
                    <ShieldCheck size={15} />
                    Path Clear
                  </>
                )}
              </strong>
            </div>

            <div className="overview-mini-stat">
              <span>Drive Mode</span>
              <strong>{roverStateLabel}</strong>
            </div>
          </div>

          <div className="overview-hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate("rover")}
            >
              Open Rover Monitor
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onNavigate("bin")}
            >
              Inspect 3D Smart Bin
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* Compact Top-View 3D Rover */}
        <div className="overview-rover-slot">
          <RoverVisualization
            direction={data.rover.direction}
            state={data.rover.state}
            obstacleDetected={data.rover.obstacleDetected}
            frontDistance={front}
            leftBinDistance={leftBin}
            rightBinDistance={rightBin}
            irSensors={data.sensors.ir}
            size="compact"
            showCallouts={false}
          />
        </div>
      </section>

      {/* Primary KPI Metrics Row */}
      <section className="grid-4" aria-label="Core telemetry metrics">
        <SensorCard
          title="Bin Fill Summary"
          value={fillPercentage !== null ? `${fillPercentage}%` : "N/A"}
          subtitle={
            fillPercentage !== null
              ? `Ref: ${BIN_EMPTY_REFERENCE_CM} cm · Click for 3D Bin`
              : "Missing bin sensor reading"
          }
          icon={<Trash2 size={17} />}
          status={fillCardStatus}
          badge={
            fillPercentage === null
              ? "UNAVAILABLE"
              : fillSeverity === "critical"
                ? "HIGH"
                : fillSeverity === "moderate"
                  ? "MEDIUM"
                  : "NORMAL"
          }
          onClick={() => onNavigate("bin")}
        />

        <SensorCard
          title="Battery Level"
          value={`${data.battery.percentage}%`}
          subtitle={`${data.battery.voltage.toFixed(1)} V · Simulated`}
          icon={<Battery size={17} />}
          status={batteryStatus}
          badge="SIMULATED"
          onClick={() => onNavigate("analytics")}
        />

        <SensorCard
          title="Waste Weight"
          value={`${data.weight.kg.toFixed(1)} kg`}
          subtitle="Load cell · Simulated"
          icon={<Gauge size={17} />}
          status="neutral"
          badge="SIMULATED"
          onClick={() => onNavigate("bin")}
        />

        <SensorCard
          title="Front Obstacle Sensor"
          value={formatDistance(front)}
          subtitle={`Alert threshold: ≤ ${FRONT_OBSTACLE_THRESHOLD_CM} cm`}
          icon={<Radio size={17} />}
          status={frontStatus}
          badge={
            front === null
              ? "OFFLINE"
              : data.rover.obstacleDetected
                ? "OBSTACLE"
                : "CLEAR"
          }
          onClick={() => onNavigate("rover")}
        />
      </section>

      {/* Compact Single-Line Latest Activity Bar */}
      <section className="card overview-activity-bar">
        <div className="overview-activity-main">
          <span className="badge accent">LATEST ACTIVITY</span>

          {latestEvent ? (
            <>
              {latestEvent.type === "warning" && (
                <AlertTriangle size={15} color="var(--warning)" />
              )}
              {latestEvent.type === "error" && (
                <CircleX size={15} color="var(--danger)" />
              )}
              {latestEvent.type === "success" && (
                <CircleCheck size={15} color="var(--accent-bright)" />
              )}
              {latestEvent.type === "info" && (
                <Radio size={15} color="var(--info)" />
              )}
              <strong className="overview-activity-msg">
                {latestEvent.message}
              </strong>
              <span className="overview-activity-time mono">
                {latestEvent.time}
              </span>
            </>
          ) : (
            <span className="overview-activity-empty">
              Waiting for rover activity events...
            </span>
          )}
        </div>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => onNavigate("activity")}
        >
          Activity History ({events.length})
          <ArrowRight size={14} />
        </button>
      </section>
    </>
  );
}