import { AlertTriangle } from "lucide-react";
import { useId } from "react";
import type { TelemetryData } from "../../types/telemetry";
import {
  formatDirectionLabel,
  formatDistance,
  isValidIrArray,
} from "../../utils/telemetryMath";
import "./RoverVisualization.css";

interface RoverVisualizationProps {
  direction: TelemetryData["rover"]["direction"];
  state: TelemetryData["rover"]["state"];
  obstacleDetected: boolean;
  frontDistance: number | null;
  leftBinDistance: number | null;
  rightBinDistance: number | null;
  irSensors: number[];
  size?: "compact" | "large";
  showCallouts?: boolean;
}

export default function RoverVisualization({
  direction,
  state,
  obstacleDetected,
  frontDistance,
  leftBinDistance,
  rightBinDistance,
  irSensors,
  size = "large",
  showCallouts = true,
}: RoverVisualizationProps) {
  const uid = useId().replace(/:/g, "");

  const isStopped = direction === "stopped" || state === "obstacle" || state === "idle";
  const isMoving = !isStopped && state === "moving";

  // Differential drive wheel speeds inferred strictly from telemetry direction.
  const leftWheelClass = isStopped
    ? ""
    : direction === "turn_left"
      ? "wheel-reverse"
      : direction === "turn_right"
        ? "wheel-forward"
        : "wheel-forward";

  const rightWheelClass = isStopped
    ? ""
    : direction === "turn_right"
      ? "wheel-reverse"
      : direction === "turn_left"
        ? "wheel-forward"
        : "wheel-forward";

  const accentStroke = obstacleDetected
    ? "#f43f5e"
    : direction === "stopped"
      ? "#f59e0b"
      : "#34d399";

  const radarColor =
    frontDistance === null
      ? "#64748b"
      : obstacleDetected
        ? "#f43f5e"
        : "#34d399";

  const validIr = isValidIrArray(irSensors);
  const irValues = validIr ? irSensors : [-1, -1, -1, -1, -1];
  const irXPositions = [118, 139, 160, 181, 202];

  return (
    <div
      className={`rover-viz-stage ${size === "compact" ? "compact" : ""} ${
        isMoving ? "is-moving" : ""
      } ${obstacleDetected ? "has-obstacle" : ""}`}
      role="img"
      aria-label={`Top-view RoadPulse rover visualization: ${formatDirectionLabel(
        direction
      )}, state ${state}${obstacleDetected ? ", obstacle detected" : ""}`}
    >
      <div className="rover-viz-grid" aria-hidden="true" />

      {/* Top HUD */}
      <div className="rover-viz-hud-top">
        <span className="rover-orientation-tag">▲ FRONT BOW</span>

        {obstacleDetected ? (
          <span className="rover-obstacle-banner">
            <AlertTriangle size={13} />
            OBSTACLE HOLD · {formatDistance(frontDistance)}
          </span>
        ) : (
          <span className="rover-orientation-tag mono">
            {formatDirectionLabel(direction).toUpperCase()}
          </span>
        )}
      </div>

      {/* Sensor Callouts (Desktop / Large Mode) */}
      {size === "large" && showCallouts && (
        <>
          <div
            className={`rover-callout callout-front ${
              obstacleDetected
                ? "warn"
                : frontDistance === null
                  ? "missing"
                  : ""
            }`}
          >
            <span>Front HC-SR04</span>
            <strong className="mono">{formatDistance(frontDistance)}</strong>
          </div>

          <div
            className={`rover-callout callout-left ${
              leftBinDistance === null ? "missing" : ""
            }`}
          >
            <span>Left Bin Sensor</span>
            <strong className="mono">{formatDistance(leftBinDistance)}</strong>
          </div>

          <div
            className={`rover-callout callout-right ${
              rightBinDistance === null ? "missing" : ""
            }`}
          >
            <span>Right Bin Sensor</span>
            <strong className="mono">{formatDistance(rightBinDistance)}</strong>
          </div>
        </>
      )}

      {/* 3D Top-View Rover Rig */}
      <div className="rover-viz-viewport">
        <div className={`rover-viz-rig dir-${direction}`}>
          <svg
            viewBox="0 0 320 340"
            className="rover-svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={`chassis-${uid}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#263954" />
                <stop offset="52%" stopColor="#152236" />
                <stop offset="100%" stopColor="#0c1524" />
              </linearGradient>

              <linearGradient
                id={`bay-${uid}`}
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#102033" />
                <stop offset="100%" stopColor="#091321" />
              </linearGradient>

              <linearGradient
                id={`wheel-${uid}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#090e17" />
                <stop offset="50%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#090e17" />
              </linearGradient>

              <radialGradient
                id={`radar-${uid}`}
                cx="50%"
                cy="100%"
                r="100%"
              >
                <stop
                  offset="0%"
                  stopColor={radarColor}
                  stopOpacity={obstacleDetected ? 0.34 : 0.2}
                />
                <stop offset="100%" stopColor={radarColor} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Front Ultrasonic Radar Cone */}
            <g>
              <path
                d="M 160 88 L 96 18 A 96 96 0 0 1 224 18 Z"
                fill={`url(#radar-${uid})`}
                opacity={frontDistance === null ? 0.12 : 1}
              />

              {/* Ultrasonic Wave Arcs */}
              <path
                d="M 134 62 A 38 38 0 0 1 186 62"
                fill="none"
                stroke={radarColor}
                strokeWidth="1.8"
                strokeLinecap="round"
                className={`ultrasonic-arc arc-1 ${
                  frontDistance !== null ? "active-scan" : ""
                }`}
              />
              <path
                d="M 118 44 A 60 60 0 0 1 202 44"
                fill="none"
                stroke={radarColor}
                strokeWidth="1.5"
                strokeLinecap="round"
                className={`ultrasonic-arc arc-2 ${
                  frontDistance !== null ? "active-scan" : ""
                }`}
              />
              <path
                d="M 103 26 A 84 84 0 0 1 217 26"
                fill="none"
                stroke={radarColor}
                strokeWidth="1.2"
                strokeDasharray="5 5"
                strokeLinecap="round"
                className={`ultrasonic-arc arc-3 ${
                  frontDistance !== null ? "active-scan" : ""
                }`}
              />

              {/* Active Obstacle Warning Barrier */}
              {obstacleDetected && (
                <g className="obstacle-barrier-arc">
                  <path
                    d="M 106 38 A 74 74 0 0 1 214 38"
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <rect
                    x="123"
                    y="10"
                    width="74"
                    height="18"
                    rx="9"
                    fill="rgba(244, 63, 94, 0.24)"
                    stroke="#f43f5e"
                    strokeWidth="1.2"
                  />
                  <text
                    x="160"
                    y="22"
                    textAnchor="middle"
                    fill="#ffe4e6"
                    fontSize="8.5"
                    fontWeight="700"
                    fontFamily="var(--font-mono)"
                  >
                    OBSTACLE
                  </text>
                </g>
              )}
            </g>

            {/* Left & Right Drive Axle Mounts */}
            <rect x="64" y="164" width="24" height="16" rx="4" fill="#1e293b" />
            <rect x="232" y="164" width="24" height="16" rx="4" fill="#1e293b" />

            {/* LEFT DIFFERENTIAL DRIVE WHEEL */}
            <g className={leftWheelClass}>
              <rect
                x="44"
                y="132"
                width="26"
                height="80"
                rx="8"
                fill={`url(#wheel-${uid})`}
                stroke="#475569"
                strokeWidth="1.6"
              />
              <line
                x1="52"
                y1="140"
                x2="52"
                y2="204"
                stroke="#64748b"
                strokeWidth="2.5"
                className="wheel-tread-lines"
              />
              <line
                x1="62"
                y1="140"
                x2="62"
                y2="204"
                stroke="#64748b"
                strokeWidth="2.5"
                className="wheel-tread-lines"
              />
              <rect
                x="47"
                y="167"
                width="4"
                height="10"
                rx="2"
                fill={accentStroke}
                opacity={isStopped ? 0.35 : 0.9}
              />
            </g>

            {/* RIGHT DIFFERENTIAL DRIVE WHEEL */}
            <g className={rightWheelClass}>
              <rect
                x="250"
                y="132"
                width="26"
                height="80"
                rx="8"
                fill={`url(#wheel-${uid})`}
                stroke="#475569"
                strokeWidth="1.6"
              />
              <line
                x1="258"
                y1="140"
                x2="258"
                y2="204"
                stroke="#64748b"
                strokeWidth="2.5"
                className="wheel-tread-lines"
              />
              <line
                x1="268"
                y1="140"
                x2="268"
                y2="204"
                stroke="#64748b"
                strokeWidth="2.5"
                className="wheel-tread-lines"
              />
              <rect
                x="269"
                y="167"
                width="4"
                height="10"
                rx="2"
                fill={accentStroke}
                opacity={isStopped ? 0.35 : 0.9}
              />
            </g>

            {/* Rear Support Caster Housing */}
            <rect
              x="146"
              y="282"
              width="28"
              height="18"
              rx="9"
              fill="#0f172a"
              stroke="#475569"
              strokeWidth="1.4"
            />
            <circle cx="160" cy="291" r="4" fill="#64748b" />

            {/* Outer Chassis Base Plate (Depth Rim) */}
            <path
              d="M 102 88 L 218 88 Q 238 88 238 108 L 238 262 Q 238 286 214 286 L 106 286 Q 82 286 82 262 L 82 108 Q 82 88 102 88 Z"
              fill="#0a1220"
              stroke="#334155"
              strokeWidth="2"
            />

            {/* Main Sculpted Upper Chassis */}
            <path
              d="M 110 94 L 210 94 Q 230 94 230 114 L 230 256 Q 230 278 208 278 L 112 278 Q 90 278 90 256 L 90 114 Q 90 94 110 94 Z"
              fill={`url(#chassis-${uid})`}
              stroke={accentStroke}
              strokeWidth="1.8"
            />

            {/* Front Direction Nose Chevron & Headlights */}
            <path
              d="M 150 105 L 160 97 L 170 105"
              fill="none"
              stroke={accentStroke}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="101"
              y="95"
              width="16"
              height="4"
              rx="2"
              fill={direction === "turn_left" ? "#fbbf24" : "#34d399"}
              opacity={direction === "stopped" ? 0.45 : 1}
            />
            <rect
              x="203"
              y="95"
              width="16"
              height="4"
              rx="2"
              fill={direction === "turn_right" ? "#fbbf24" : "#34d399"}
              opacity={direction === "stopped" ? 0.45 : 1}
            />

            {/* Front HC-SR04 Ultrasonic Sensor Module */}
            <g>
              <rect
                x="132"
                y="76"
                width="56"
                height="16"
                rx="4"
                fill="#112236"
                stroke={radarColor}
                strokeWidth="1.5"
              />
              <circle
                cx="145"
                cy="84"
                r="5.2"
                fill="#07111e"
                stroke={radarColor}
                strokeWidth="1.5"
              />
              <circle
                cx="175"
                cy="84"
                r="5.2"
                fill="#07111e"
                stroke={radarColor}
                strokeWidth="1.5"
              />
              <circle cx="160" cy="84" r="2" fill={radarColor} />
            </g>

            {/* 5-Channel IR Line-Following Sensor Array (S1 - S5) */}
            <g>
              <rect
                x="107"
                y="112"
                width="106"
                height="24"
                rx="6"
                fill="#09111f"
                stroke="#334155"
                strokeWidth="1.2"
              />
              {irXPositions.map((cx, idx) => {
                const value = irValues[idx];
                const isLineDetected = value === 0;
                const isInvalid = value === -1;
                return (
                  <g key={idx}>
                    <circle
                      cx={cx}
                      cy="122"
                      r="5.5"
                      fill={
                        isInvalid
                          ? "#334155"
                          : isLineDetected
                            ? "#34d399"
                            : "#1e293b"
                      }
                      stroke={
                        isInvalid
                          ? "#64748b"
                          : isLineDetected
                            ? "#a7f3d0"
                            : "#475569"
                      }
                      strokeWidth="1.3"
                    />
                    <text
                      x={cx}
                      y="133.5"
                      textAnchor="middle"
                      fill={isLineDetected ? "#6ee7b7" : "#64748b"}
                      fontSize="6.5"
                      fontFamily="var(--font-mono)"
                      fontWeight="600"
                    >
                      S{idx + 1}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Center Waste Bin Bay + Left/Right Ultrasonic Bin Sensors */}
            <g>
              <rect
                x="108"
                y="147"
                width="104"
                height="86"
                rx="12"
                fill={`url(#bay-${uid})`}
                stroke="#2c415e"
                strokeWidth="1.4"
              />

              {/* Left Bin Ultrasonic Pod */}
              <rect
                x="96"
                y="176"
                width="14"
                height="28"
                rx="4"
                fill="#0d1b2d"
                stroke={leftBinDistance === null ? "#f59e0b" : "#14b8a6"}
                strokeWidth="1.5"
              />
              <circle
                cx="103"
                cy="184"
                r="2.4"
                fill={leftBinDistance === null ? "#f59e0b" : "#34d399"}
              />
              <circle
                cx="103"
                cy="196"
                r="2.4"
                fill={leftBinDistance === null ? "#f59e0b" : "#34d399"}
              />

              {/* Right Bin Ultrasonic Pod */}
              <rect
                x="210"
                y="176"
                width="14"
                height="28"
                rx="4"
                fill="#0d1b2d"
                stroke={rightBinDistance === null ? "#f59e0b" : "#14b8a6"}
                strokeWidth="1.5"
              />
              <circle
                cx="217"
                cy="184"
                r="2.4"
                fill={rightBinDistance === null ? "#f59e0b" : "#34d399"}
              />
              <circle
                cx="217"
                cy="196"
                r="2.4"
                fill={rightBinDistance === null ? "#f59e0b" : "#34d399"}
              />

              {/* Onboard ESP32 / Core Module Emblem */}
              <rect
                x="130"
                y="165"
                width="60"
                height="50"
                rx="9"
                fill="#0b1525"
                stroke={accentStroke}
                strokeWidth="1.2"
                strokeOpacity="0.65"
              />
              <circle
                cx="160"
                cy="185"
                r="8.5"
                fill={accentStroke}
                fillOpacity="0.2"
                stroke={accentStroke}
                strokeWidth="1.6"
              />
              <circle cx="160" cy="185" r="3.6" fill={accentStroke} />
              <text
                x="160"
                y="207"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="7.5"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                letterSpacing="1"
              >
                SC-01
              </text>
            </g>

            {/* Rear Deck & Taillights */}
            <rect
              x="120"
              y="244"
              width="80"
              height="19"
              rx="6"
              fill="#0b1322"
              stroke="#24344c"
              strokeWidth="1"
            />
            <text
              x="160"
              y="256.5"
              textAnchor="middle"
              fill="#64748b"
              fontSize="7.5"
              fontWeight="700"
              fontFamily="var(--font-mono)"
              letterSpacing="1.5"
            >
              ROADPULSE
            </text>

            <rect
              x="102"
              y="272"
              width="20"
              height="4"
              rx="2"
              fill={isStopped ? "#f43f5e" : "#7f1d1d"}
            />
            <rect
              x="198"
              y="272"
              width="20"
              height="4"
              rx="2"
              fill={isStopped ? "#f43f5e" : "#7f1d1d"}
            />
          </svg>
        </div>
      </div>

      {/* Bottom HUD */}
      <div className="rover-viz-hud-bottom">
        <span className={`rover-state-chip ${state}`}>
          <span className="status-dot" />
          STATE: {state.toUpperCase()}
        </span>

        <span className="rover-rear-marker">REAR STERN ▼</span>
      </div>
    </div>
  );
}