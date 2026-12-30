
import { mockTelemetry } from "./mockData.js";
import type { TelemetryData } from "../types/telemetry.js";

let mockIndex = 0;

let latestLiveTelemetry: TelemetryData | null = null;
let lastLiveReceivedAt: number | null = null;

// ESP32 is considered disconnected if no reading arrives for 5 seconds.
const LIVE_TIMEOUT_MS = 5000;

export function isLiveTelemetryFresh(): boolean {
  if (!latestLiveTelemetry || lastLiveReceivedAt === null) {
    return false;
  }

  return Date.now() - lastLiveReceivedAt <= LIVE_TIMEOUT_MS;
}

export function getLatestTelemetry(): TelemetryData {
  // Return live data only while it is fresh.
  if (isLiveTelemetryFresh() && latestLiveTelemetry) {
    return latestLiveTelemetry;
  }

  // Automatically fall back to mock data.
  const data = mockTelemetry[mockIndex];

  mockIndex = (mockIndex + 1) % mockTelemetry.length;

  return data;
}

export function getAllMockTelemetry(): TelemetryData[] {
  return mockTelemetry;
}

export function updateLiveTelemetry(
  data: TelemetryData
): TelemetryData {
  latestLiveTelemetry = data;
  lastLiveReceivedAt = Date.now();

  return latestLiveTelemetry;
}

export function clearLiveTelemetry(): void {
  latestLiveTelemetry = null;
  lastLiveReceivedAt = null;
}
