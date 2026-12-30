
import { useEffect, useState } from "react";
import { getLatestTelemetry } from "../services/telemetryApi";
import type { TelemetryData } from "../types/telemetry";

export function useTelemetry() {
  const [data, setData] = useState<TelemetryData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchTelemetry() {
      try {
        const result = await getLatestTelemetry();

        if (active) {
          setData(result);
          setError(null);
        }
      } catch {
        if (active) {
          setError("Unable to connect to the backend");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchTelemetry();

    const interval = window.setInterval(fetchTelemetry, 1000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return { data, error, loading };
}
