import type { TelemetryData } from "../types/telemetry";

// Temporary empty-bin distance reference matching existing backend/frontend logic.
export const BIN_EMPTY_REFERENCE_CM = 40;

// Hardware front obstacle threshold documented in HANDOFF.md.
export const FRONT_OBSTACLE_THRESHOLD_CM = 20;

export type FillSeverity =
  | "healthy"
  | "moderate"
  | "critical"
  | "unavailable";

export function getBinAverage(
  leftBin: number | null,
  rightBin: number | null
): number | null {
  if (leftBin === null || rightBin === null) {
    return null;
  }
  return (leftBin + rightBin) / 2;
}

export function calculateBinFill(
  leftBin: number | null,
  rightBin: number | null
): number | null {
  const average = getBinAverage(leftBin, rightBin);
  if (average === null) {
    return null;
  }

  const raw =
    ((BIN_EMPTY_REFERENCE_CM - average) / BIN_EMPTY_REFERENCE_CM) * 100;

  return Math.round(Math.max(0, Math.min(100, raw)));
}

export function getFillSeverity(fill: number | null): FillSeverity {
  if (fill === null) return "unavailable";
  if (fill >= 80) return "critical";
  if (fill >= 55) return "moderate";
  return "healthy";
}

export function formatDirectionLabel(
  direction: TelemetryData["rover"]["direction"]
): string {
  switch (direction) {
    case "straight":
      return "Moving Forward";
    case "turn_left":
      return "Turning Left";
    case "turn_right":
      return "Turning Right";
    case "stopped":
      return "Stopped";
  }
}

export function formatRoverStateLabel(
  state: TelemetryData["rover"]["state"]
): string {
  switch (state) {
    case "moving":
      return "Active Transit";
    case "idle":
      return "Standby / Idle";
    case "obstacle":
      return "Obstacle Hold";
  }
}

export function isValidIrArray(ir: number[]): boolean {
  return (
    Array.isArray(ir) &&
    ir.length === 5 &&
    ir.every((value) => value === 0 || value === 1)
  );
}

export function formatClockTime(value: string | number): string {
  const date = typeof value === "number" ? new Date(value) : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "--:--:--";
  }
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatDistance(value: number | null): string {
  if (value === null) return "--";
  return `${value.toFixed(1)} cm`;
}