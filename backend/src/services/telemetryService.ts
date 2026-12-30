
import { mockTelemetry } from "./mockData.js";
import type { TelemetryData } from "../types/telemetry.js";

let currentIndex = 0;

export function getLatestTelemetry(): TelemetryData {

  const data = mockTelemetry[currentIndex];

  currentIndex = (currentIndex + 1) % mockTelemetry.length;

  return data;
}

export function getAllMockTelemetry(): TelemetryData[] {
  return mockTelemetry;
}
