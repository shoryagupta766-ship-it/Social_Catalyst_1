
import type { TelemetryData } from "../types/telemetry";

const API_URL = "http://localhost:5000/api";

interface TelemetryResponse {
  success: boolean;
  data: TelemetryData;
}

export async function getLatestTelemetry(): Promise<TelemetryData> {
  const response = await fetch(`${API_URL}/telemetry/latest`);

  if (!response.ok) {
    throw new Error(`Backend returned HTTP ${response.status}`);
  }

  const result: TelemetryResponse = await response.json();

  if (
    !result.success ||
    !result.data ||
    (result.data.source !== "mock" && result.data.source !== "esp32")
  ) {
    throw new Error("Invalid telemetry response from backend");
  }

  return result.data;
}
