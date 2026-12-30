import { useCallback, useEffect, useRef, useState } from "react";
import {
  getLatestTelemetry,
  getTelemetryHistory,
  switchToMockMode,
} from "../services/telemetryApi";
import type {
  ActivityEvent,
  PollingIntervalMs,
  TelemetryData,
  TelemetrySample,
} from "../types/telemetry";
import {
  calculateBinFill,
  formatClockTime,
  formatDirectionLabel,
} from "../utils/telemetryMath";

const MAX_SESSION_SAMPLES = 60;
const MAX_ACTIVITY_EVENTS = 80;

export interface TelemetryController {
  data: TelemetryData | null;
  error: string | null;
  loading: boolean;
  isConnected: boolean;
  lastUpdatedAt: number | null;
  sessionHistory: TelemetrySample[];
  backendHistory: TelemetryData[];
  events: ActivityEvent[];
  pollingIntervalMs: PollingIntervalMs;
  isPaused: boolean;
  setPollingIntervalMs: (interval: PollingIntervalMs) => void;
  setIsPaused: (paused: boolean) => void;
  refreshNow: () => Promise<void>;
  activateMockMode: () => Promise<string>;
  clearActivityLog: () => void;
  clearSessionHistory: () => void;
}

export function useTelemetry(): TelemetryController {
  const [data, setData] = useState<TelemetryData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | null>(null);

  const [sessionHistory, setSessionHistory] = useState<TelemetrySample[]>([]);
  const [backendHistory, setBackendHistory] = useState<TelemetryData[]>([]);
  const [events, setEvents] = useState<ActivityEvent[]>([]);

  const [pollingIntervalMs, setPollingIntervalMs] =
    useState<PollingIntervalMs>(1000);
  const [isPaused, setIsPaused] = useState(false);

  const requestInProgressRef = useRef(false);
  const eventIdRef = useRef(1);
  const previousRoverKeyRef = useRef<string | null>(null);
  const previousSourceRef = useRef<"mock" | "esp32" | null>(null);
  const hadConnectionRef = useRef(false);
  const wasDisconnectedRef = useRef(false);

  const pushEvents = useCallback(
    (
      entries: Array<
        Omit<ActivityEvent, "id" | "time" | "timestampMs"> & {
          timestampMs?: number;
        }
      >
    ) => {
      if (entries.length === 0) return;

      const built: ActivityEvent[] = entries.map((entry) => {
        const ts = entry.timestampMs ?? Date.now();
        const id = eventIdRef.current++;
        return {
          id,
          message: entry.message,
          detail: entry.detail,
          type: entry.type,
          category: entry.category,
          timestampMs: ts,
          time: formatClockTime(ts),
        };
      });

      setEvents((previous) =>
        [...built.reverse(), ...previous].slice(0, MAX_ACTIVITY_EVENTS)
      );
    },
    []
  );

  const fetchBackendHistorySnapshot = useCallback(async () => {
    try {
      const history = await getTelemetryHistory();
      setBackendHistory(history);
    } catch {
      // Non-fatal: session history continues recording live samples.
    }
  }, []);

  const fetchTelemetry = useCallback(async () => {
    // Prevent overlapping API requests.
    if (requestInProgressRef.current) return;
    requestInProgressRef.current = true;

    try {
      const result = await getLatestTelemetry();
      const now = Date.now();

      setData(result);
      setError(null);
      setLastUpdatedAt(now);

      const newEvents: Array<
        Omit<ActivityEvent, "id" | "time" | "timestampMs"> & {
          timestampMs?: number;
        }
      > = [];

      // Log backend recovery if previously disconnected.
      if (wasDisconnectedRef.current) {
        wasDisconnectedRef.current = false;
        newEvents.push({
          message: "Backend connection restored",
          detail: `Telemetry stream resumed (${result.source.toUpperCase()})`,
          type: "success",
          category: "connection",
          timestampMs: now,
        });
      }
      hadConnectionRef.current = true;

      // Track telemetry source transitions (LIVE <-> MOCK).
      if (
        previousSourceRef.current !== null &&
        previousSourceRef.current !== result.source
      ) {
        newEvents.push(
          result.source === "esp32"
            ? {
                message: "Switched to ESP32 LIVE telemetry",
                detail: "Receiving real-time hardware payloads",
                type: "success",
                category: "source",
                timestampMs: now,
              }
            : {
                message: "Fell back to MOCK telemetry",
                detail: "ESP32 stale timeout (5s) or mock mode activated",
                type: "warning",
                category: "source",
                timestampMs: now,
              }
        );
      }
      previousSourceRef.current = result.source;

      // Track rover movement and obstacle transitions.
      const roverKey = `${result.rover.state}-${result.rover.direction}-${result.rover.obstacleDetected}`;
      if (previousRoverKeyRef.current !== roverKey) {
        previousRoverKeyRef.current = roverKey;

        if (result.rover.obstacleDetected) {
          const frontReading =
            result.sensors.ultrasonic.front !== null
              ? `Front ultrasonic: ${result.sensors.ultrasonic.front.toFixed(1)} cm`
              : "Front sensor triggered obstacle hold";
          newEvents.push({
            message: "Obstacle detected — rover stopped",
            detail: frontReading,
            type: "warning",
            category: "obstacle",
            timestampMs: now,
          });
        } else {
          newEvents.push({
            message: `Rover ${formatDirectionLabel(result.rover.direction).toLowerCase()}`,
            detail: `State: ${result.rover.state.toUpperCase()} · Source: ${result.source.toUpperCase()}`,
            type: "info",
            category: "rover",
            timestampMs: now,
          });
        }
      }

      pushEvents(newEvents);

      // Append actual telemetry sample to rolling session history.
      const fillPercentage = calculateBinFill(
        result.sensors.ultrasonic.leftBin,
        result.sensors.ultrasonic.rightBin
      );

      const sample: TelemetrySample = {
        receivedAt: now,
        source: result.source,
        fillPercentage,
        frontDistance: result.sensors.ultrasonic.front,
        leftBinDistance: result.sensors.ultrasonic.leftBin,
        rightBinDistance: result.sensors.ultrasonic.rightBin,
        ir: [...result.sensors.ir],
        batteryPercentage: result.battery.percentage,
        batteryVoltage: result.battery.voltage,
        weightKg: result.weight.kg,
        roverDirection: result.rover.direction,
        roverState: result.rover.state,
        obstacleDetected: result.rover.obstacleDetected,
      };

      setSessionHistory((previous) =>
        [...previous, sample].slice(-MAX_SESSION_SAMPLES)
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend";
      setError(message);

      if (hadConnectionRef.current && !wasDisconnectedRef.current) {
        wasDisconnectedRef.current = true;
        pushEvents([
          {
            message: "Backend connection lost",
            detail: `${message} — retaining last received telemetry`,
            type: "error",
            category: "connection",
          },
        ]);
      }
    } finally {
      requestInProgressRef.current = false;
      setLoading(false);
    }
  }, [pushEvents]);

  // Initial backend history fetch.
  useEffect(() => {
    void fetchBackendHistorySnapshot();
  }, [fetchBackendHistorySnapshot]);

  // Managed polling loop with pause support and clean teardown.
  useEffect(() => {
    if (isPaused) return;

    void fetchTelemetry();

    const intervalId = window.setInterval(() => {
      void fetchTelemetry();
    }, pollingIntervalMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [fetchTelemetry, pollingIntervalMs, isPaused]);

  const activateMockMode = useCallback(async () => {
    const message = await switchToMockMode();
    await fetchTelemetry();
    await fetchBackendHistorySnapshot();
    return message;
  }, [fetchTelemetry, fetchBackendHistorySnapshot]);

  const clearActivityLog = useCallback(() => {
    setEvents([]);
  }, []);

  const clearSessionHistory = useCallback(() => {
    setSessionHistory([]);
  }, []);

  return {
    data,
    error,
    loading,
    isConnected: error === null && data !== null,
    lastUpdatedAt,
    sessionHistory,
    backendHistory,
    events,
    pollingIntervalMs,
    isPaused,
    setPollingIntervalMs,
    setIsPaused,
    refreshNow: fetchTelemetry,
    activateMockMode,
    clearActivityLog,
    clearSessionHistory,
  };
}