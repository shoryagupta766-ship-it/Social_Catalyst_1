import type { BackendHealth, TelemetryData } from "../types/telemetry";

export const API_BASE_URL = "http://localhost:5000/api";

interface TelemetryResponse {
  success: boolean;
  data: TelemetryData;
}

interface TelemetryHistoryResponse {
  success: boolean;
  data: TelemetryData[];
}

interface MockSwitchResponse {
  success: boolean;
  message: string;
}

export async function getLatestTelemetry(): Promise<TelemetryData> {
  const response = await fetch(`${API_BASE_URL}/telemetry/latest`);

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

export async function getTelemetryHistory(): Promise<TelemetryData[]> {
  const response = await fetch(`${API_BASE_URL}/telemetry/history`);

  if (!response.ok) {
    throw new Error(`History endpoint returned HTTP ${response.status}`);
  }

  const result: TelemetryHistoryResponse = await response.json();

  if (!result.success || !Array.isArray(result.data)) {
    throw new Error("Invalid telemetry history response from backend");
  }

  return result.data;
}

export async function switchToMockMode(): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/telemetry/mock`, {
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(`Failed to activate mock mode (HTTP ${response.status})`);
  }

  const result: MockSwitchResponse = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Mock mode switch rejected by backend");
  }

  return result.message;
}

export async function getBackendHealth(): Promise<BackendHealth> {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error(`Health endpoint returned HTTP ${response.status}`);
  }

  const result: BackendHealth = await response.json();

  if (!result.success) {
    throw new Error("Backend reported unhealthy status");
  }

  return result;
}