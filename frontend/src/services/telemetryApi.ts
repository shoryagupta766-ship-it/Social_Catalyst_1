
import type { TelemetryData } from "../types/telemetry";

const API_URL = "http://localhost:5000/api";

export async function getLatestTelemetry(): Promise<TelemetryData> {
  const response = await fetch(`${API_URL}/telemetry/latest`);

  if (!response.ok) {
    throw new Error("Failed to fetch rover telemetry");
  }

  const result = await response.json();

  return result.data;
}
