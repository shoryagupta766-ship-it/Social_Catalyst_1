import { Eye, EyeOff, Scale } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { TelemetryData } from "../../types/telemetry";
import { getFillSeverity } from "../../utils/telemetryMath";
import "./BinVisualization.css";

interface BinVisualizationProps {
  fillPercentage: number | null;
  weightKg: number | null;
  source: TelemetryData["source"];
  leftBinDistance: number | null;
  rightBinDistance: number | null;
}

const CAVITY_BOTTOM_Y = 334;
const CAVITY_TOP_Y = 112;
const HIDDEN_LIQUID_Y = 362;

const SEVERITY_PALETTE = {
  healthy: {
    bodyTop: "#2dd4bf",
    bodyMid: "#10b981",
    bodyDeep: "#047857",
    waveFront: "#34d399",
    waveBack: "#0d9488",
    meniscus: "#99f6e4",
    led: "#34d399",
    label: "Capacity Normal",
  },
  moderate: {
    bodyTop: "#fbbf24",
    bodyMid: "#f59e0b",
    bodyDeep: "#b45309",
    waveFront: "#fcd34d",
    waveBack: "#d97706",
    meniscus: "#fef08a",
    led: "#fbbf24",
    label: "Moderate Fill",
  },
  critical: {
    bodyTop: "#fb7185",
    bodyMid: "#f43f5e",
    bodyDeep: "#9f1239",
    waveFront: "#fda4af",
    waveBack: "#e11d48",
    meniscus: "#ffe4e6",
    led: "#f43f5e",
    label: "Near Full",
  },
  unavailable: {
    bodyTop: "#64748b",
    bodyMid: "#475569",
    bodyDeep: "#334155",
    waveFront: "#64748b",
    waveBack: "#475569",
    meniscus: "#94a3b8",
    led: "#f59e0b",
    label: "Sensor Unavailable",
  },
} as const;

export default function BinVisualization({
  fillPercentage,
  weightKg,
  source,
  leftBinDistance,
  rightBinDistance,
}: BinVisualizationProps) {
  const uid = useId().replace(/:/g, "");

  // Separate hover (desktop mouse) and tap/keyboard toggle (mobile & a11y).
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchRevealed, setIsTouchRevealed] = useState(false);
  const lastPointerTypeRef = useRef<string>("mouse");

  const isRevealed = isHovered || isTouchRevealed;

  const hasValidFill = fillPercentage !== null;
  const clampedFill = hasValidFill
    ? Math.max(0, Math.min(100, fillPercentage))
    : 0;

  const severity = getFillSeverity(fillPercentage);
  const palette = SEVERITY_PALETTE[severity];

  // Exact Y position for bottom-up liquid fill animation.
  const targetSurfaceY =
    CAVITY_BOTTOM_Y - (clampedFill / 100) * (CAVITY_BOTTOM_Y - CAVITY_TOP_Y);

  const liquidTranslateY =
    isRevealed && hasValidFill ? targetSurfaceY : HIDDEN_LIQUID_Y;

  // Meniscus ellipse scales smoothly to match the tapered 3D vessel width at fill height.
  const meniscusRx = 72 + (clampedFill / 100) * 15;
  const meniscusRy = 12 + (clampedFill / 100) * 3.5;

  function handlePointerEnter(e: PointerEvent<HTMLDivElement>) {
    lastPointerTypeRef.current = e.pointerType;
    if (e.pointerType === "mouse") {
      setIsHovered(true);
    }
  }

  function handlePointerLeave(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse") {
      setIsHovered(false);
      setIsTouchRevealed(false);
    }
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    lastPointerTypeRef.current = e.pointerType;
  }

  function handleClick() {
    if (lastPointerTypeRef.current !== "mouse") {
      setIsTouchRevealed((prev) => !prev);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsTouchRevealed((prev) => !prev);
    } else if (e.key === "Escape") {
      setIsTouchRevealed(false);
      setIsHovered(false);
    }
  }

  return (
    <div className="bin-stage">
      {/* Top Stage Header */}
      <div className="bin-stage-top">
        <span className="bin-stage-label">3D SMART CONTAINER · SC-01</span>
        <span
          className={`badge ${source === "esp32" ? "accent" : "warning"}`}
        >
          {source === "esp32" ? "ESP32 LIVE" : "MOCK STREAM"}
        </span>
      </div>

      {/* Interactive 3D Transparent Smart Dustbin */}
      <div
        className={`bin-vessel-trigger ${isRevealed ? "revealed" : ""}`}
        role="button"
        tabIndex={0}
        aria-pressed={isRevealed}
        aria-label={
          isRevealed
            ? hasValidFill
              ? `Smart dustbin interior revealed: ${clampedFill}% full`
              : "Smart dustbin interior revealed: fill estimate unavailable due to missing sensors"
            : "Smart dustbin closed view. Hover or tap to inspect internal waste fill level."
        }
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        <div className="bin-3d-rig">
          <svg viewBox="0 0 320 390" className="bin-svg" aria-hidden="true">
            <defs>
              {/* Tapered 3D inner cavity clip boundary */}
              <clipPath id={`bin-cavity-${uid}`}>
                <path d="M 72 104 A 88 18 0 0 1 248 104 L 233 324 A 73 16 0 0 1 87 324 Z" />
              </clipPath>

              {/* Translucent polycarbonate glass shell gradient */}
              <linearGradient
                id={`glass-shell-${uid}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="rgba(186, 230, 253, 0.24)" />
                <stop offset="16%" stopColor="rgba(148, 163, 184, 0.08)" />
                <stop offset="50%" stopColor="rgba(15, 23, 42, 0.14)" />
                <stop offset="84%" stopColor="rgba(148, 163, 184, 0.09)" />
                <stop offset="100%" stopColor="rgba(186, 230, 253, 0.22)" />
              </linearGradient>

              {/* Recessed back interior wall gradient */}
              <linearGradient
                id={`glass-back-${uid}`}
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(30, 41, 59, 0.42)" />
                <stop offset="100%" stopColor="rgba(7, 12, 22, 0.72)" />
              </linearGradient>

              {/* Front glass specular reflection streak */}
              <linearGradient
                id={`specular-left-${uid}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.26)" />
                <stop offset="55%" stopColor="rgba(255, 255, 255, 0.07)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>

              <linearGradient
                id={`specular-right-${uid}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0)" />
                <stop offset="100%" stopColor="rgba(226, 232, 240, 0.18)" />
              </linearGradient>

              {/* Smart metallic lid gradients */}
              <linearGradient
                id={`lid-collar-${uid}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="30%" stopColor="#334155" />
                <stop offset="68%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              <linearGradient
                id={`lid-cap-${uid}`}
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#142033" />
              </linearGradient>

              {/* Dynamic liquid depth gradient */}
              <linearGradient
                id={`liquid-body-${uid}`}
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop
                  offset="0%"
                  stopColor={palette.bodyTop}
                  stopOpacity="0.86"
                />
                <stop
                  offset="45%"
                  stopColor={palette.bodyMid}
                  stopOpacity="0.88"
                />
                <stop
                  offset="100%"
                  stopColor={palette.bodyDeep}
                  stopOpacity="0.95"
                />
              </linearGradient>

              {/* Cylindrical side shading across liquid for 3D roundness */}
              <linearGradient
                id={`liquid-cyl-shade-${uid}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="rgba(2, 6, 23, 0.34)" />
                <stop offset="22%" stopColor="rgba(255, 255, 255, 0.14)" />
                <stop offset="55%" stopColor="rgba(255, 255, 255, 0)" />
                <stop offset="100%" stopColor="rgba(2, 6, 23, 0.38)" />
              </linearGradient>

              {/* Floor contact shadow */}
              <radialGradient
                id={`floor-shadow-${uid}`}
                cx="50%"
                cy="50%"
                r="50%"
              >
                <stop offset="0%" stopColor="rgba(2, 6, 23, 0.85)" />
                <stop offset="65%" stopColor="rgba(2, 6, 23, 0.35)" />
                <stop offset="100%" stopColor="rgba(2, 6, 23, 0)" />
              </radialGradient>
            </defs>

            {/* Ambient Ground Shadow */}
            <ellipse
              cx="160"
              cy="358"
              rx="98"
              ry="20"
              fill={`url(#floor-shadow-${uid})`}
              className="bin-floor-shadow"
            />

            {/* Recessed Base Foot Ring */}
            <path
              d="M 84 328 A 76 17 0 0 0 236 328 L 233 340 A 73 16 0 0 1 87 340 Z"
              fill="#0f172a"
              stroke="rgba(148, 163, 184, 0.25)"
              strokeWidth="1.2"
            />

            {/* Back Wall of Transparent Container */}
            <path
              d="M 66 96 A 94 20 0 0 1 254 96 L 237 327 A 77 17 0 0 1 83 327 Z"
              fill={`url(#glass-back-${uid})`}
            />

            {/* Internal Base Ellipse Floor (3D Depth Cue) */}
            <ellipse
              cx="160"
              cy="325"
              rx="73"
              ry="15"
              fill="rgba(15, 23, 42, 0.65)"
              stroke="rgba(148, 163, 184, 0.2)"
              strokeWidth="1"
            />

            {/* INTERNAL LIQUID LAYER — STRICTLY HIDDEN UNTIL HOVER / TAP */}
            <g clipPath={`url(#bin-cavity-${uid})`}>
              <g
                className={`bin-liquid-rig ${hasValidFill ? "has-data" : ""}`}
                style={{ transform: `translateY(${liquidTranslateY}px)` }}
              >
                {/* Back Phase-Shifted Surface Wave */}
                <path
                  className="liquid-wave-back"
                  d="M 0 -2 Q 35 -10 70 -2 T 140 -2 T 210 -2 T 280 -2 T 350 -2 T 420 -2 T 490 -2 L 490 270 L 0 270 Z"
                  fill={palette.waveBack}
                  fillOpacity="0.58"
                />

                {/* Main Translucent Liquid Body + Front Surface Wave */}
                <path
                  className="liquid-wave-front"
                  d="M 0 0 Q 35 -8 70 0 T 140 0 T 210 0 T 280 0 T 350 0 T 420 0 T 490 0 L 490 270 L 0 270 Z"
                  fill={`url(#liquid-body-${uid})`}
                />

                {/* Cylindrical 3D Depth Shading Over Fluid */}
                <rect
                  x="60"
                  y="-12"
                  width="200"
                  height="282"
                  fill={`url(#liquid-cyl-shade-${uid})`}
                />

                {/* Elliptical 3D Liquid Meniscus Top Surface */}
                <ellipse
                  cx="160"
                  cy="0"
                  rx={meniscusRx}
                  ry={meniscusRy}
                  fill={palette.meniscus}
                  fillOpacity="0.34"
                  stroke={palette.meniscus}
                  strokeOpacity="0.72"
                  strokeWidth="1.4"
                  className="liquid-meniscus"
                />

                {/* Subtle Meniscus Specular Crescent */}
                <path
                  d={`M ${160 - meniscusRx * 0.65} 1 Q 160 ${
                    meniscusRy * 0.85
                  } ${160 + meniscusRx * 0.65} 1`}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* FRONT TRANSPARENT GLASS SHELL & MATERIAL REFLECTIONS */}
            <path
              d="M 66 96 L 83 327 A 77 17 0 0 0 237 327 L 254 96 A 94 20 0 0 1 66 96 Z"
              fill={`url(#glass-shell-${uid})`}
              stroke="rgba(203, 213, 225, 0.34)"
              strokeWidth="1.6"
            />

            {/* Primary Left Specular Glass Highlight */}
            <path
              className="bin-idle-sheen"
              d="M 80 116 L 94 316 Q 108 321 118 322 L 106 118 Q 92 117 80 116 Z"
              fill={`url(#specular-left-${uid})`}
            />

            {/* Secondary Thin Crisp Glass Glint */}
            <path
              d="M 116 122 L 125 322"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Right Curved Edge Rim Highlight */}
            <path
              d="M 225 117 L 213 321 Q 225 318 231 314 L 243 114 Q 235 116 225 117 Z"
              fill={`url(#specular-right-${uid})`}
            />

            {/* Subtle Capacity Graduation Ticks Etched on Glass Wall */}
            <g className="bin-scale-marks" stroke="rgba(226, 232, 240, 0.6)">
              {[
                { pct: "75%", y: 168, xRight: 238 },
                { pct: "50%", y: 223, xRight: 234 },
                { pct: "25%", y: 278, xRight: 230 },
              ].map((tick) => (
                <g key={tick.pct}>
                  <line
                    x1={tick.xRight - 14}
                    y1={tick.y}
                    x2={tick.xRight - 4}
                    y2={tick.y}
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                  <text
                    x={tick.xRight - 18}
                    y={tick.y + 3}
                    textAnchor="end"
                    fill="rgba(203, 213, 225, 0.72)"
                    stroke="none"
                    fontSize="8"
                    fontFamily="var(--font-mono)"
                  >
                    {tick.pct}
                  </text>
                </g>
              ))}
            </g>

            {/* Front Lower Rim Reflection Arc */}
            <path
              d="M 96 332 A 68 13 0 0 0 224 332"
              fill="none"
              stroke="rgba(255, 255, 255, 0.24)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />

            {/* 3D SMART LID & DUAL ULTRASONIC SENSOR COLLAR */}
            <g className="bin-lid-assembly">
              {/* Under-lid Dual Bin Ultrasonic Sensor Indicators */}
              <g opacity="0.9">
                <rect
                  x="96"
                  y="99"
                  width="18"
                  height="7"
                  rx="3"
                  fill="#0b1322"
                  stroke={leftBinDistance === null ? "#f59e0b" : "#34d399"}
                  strokeWidth="1.1"
                />
                <rect
                  x="206"
                  y="99"
                  width="18"
                  height="7"
                  rx="3"
                  fill="#0b1322"
                  stroke={rightBinDistance === null ? "#f59e0b" : "#34d399"}
                  strokeWidth="1.1"
                />
              </g>

              {/* Outer Collar Skirt */}
              <path
                d="M 59 77 L 59 95 A 101 22 0 0 0 261 95 L 261 77 Z"
                fill={`url(#lid-collar-${uid})`}
                stroke="rgba(148, 163, 184, 0.36)"
                strokeWidth="1.4"
              />

              {/* Collar Top Lip Ellipse */}
              <ellipse
                cx="160"
                cy="77"
                rx="101"
                ry="22"
                fill="#1e293b"
                stroke="rgba(203, 213, 225, 0.34)"
                strokeWidth="1.3"
              />

              {/* Stepped Smart Lid Dome Cap */}
              <path
                d="M 74 74 C 78 52, 242 52, 246 74 A 86 17 0 0 1 74 74 Z"
                fill={`url(#lid-cap-${uid})`}
                stroke="rgba(148, 163, 184, 0.28)"
                strokeWidth="1.2"
              />

              {/* Lid Center Recessed Handle Bar */}
              <rect
                x="132"
                y="57"
                width="56"
                height="9"
                rx="4.5"
                fill="#0b1322"
                stroke="rgba(148, 163, 184, 0.35)"
                strokeWidth="1.2"
              />

              {/* Smart Lid Front Status LED Strip */}
              <path
                d="M 122 98 Q 160 105 198 98"
                fill="none"
                stroke={palette.led}
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity={isRevealed ? 1 : 0.65}
              />
            </g>
          </svg>

          {/* INTERNAL REVEAL HUD — HIDDEN BY DEFAULT, SHOWN ONLY ON HOVER / TAP */}
          <div className={`bin-reveal-hud ${severity}`} aria-hidden={!isRevealed}>
            {hasValidFill ? (
              <>
                <span className="bin-reveal-percent mono">{clampedFill}%</span>
                <span className="bin-reveal-caption">{palette.label}</span>

                {weightKg !== null && (
                  <div className="bin-reveal-weight mono">
                    <Scale size={12} color="var(--accent-bright)" />
                    <span>{weightKg.toFixed(1)} kg</span>
                    <small>(sim)</small>
                  </div>
                )}
              </>
            ) : (
              <>
                <span className="bin-reveal-percent mono">UNAVAILABLE</span>
                <span className="bin-reveal-caption">
                  Missing bin ultrasonic sensor
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Interaction Cue + Mobile Tap Control */}
      <div className="bin-stage-footer">
        <span className={`bin-interaction-cue ${isRevealed ? "active" : ""}`}>
          {isRevealed ? <Eye size={14} /> : <EyeOff size={14} />}
          <span className="bin-cue-desktop">
            {isRevealed
              ? "Inspecting live fill level — move pointer away to hide"
              : "Hover over dustbin to reveal live liquid fill level"}
          </span>
          <span className="bin-cue-touch">
            {isRevealed
              ? "Interior revealed — tap bin again to hide"
              : "Tap dustbin to reveal live liquid fill level"}
          </span>
        </span>

        <button
          type="button"
          className="btn bin-mobile-toggle-btn"
          onClick={() => setIsTouchRevealed((prev) => !prev)}
        >
          {isRevealed ? "Hide Fill" : "Reveal Fill"}
        </button>
      </div>
    </div>
  );
}