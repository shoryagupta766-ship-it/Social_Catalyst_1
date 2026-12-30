import {
  CircleCheck,
  CirclePause,
  CircleX,
  Play,
  RefreshCw,
  RotateCcw,
  Server,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import SensorHealth from "../components/dashboard/SensorHealth";
import type { TelemetryController } from "../hooks/useTelemetry";
import { API_BASE_URL, getBackendHealth } from "../services/telemetryApi";
import type { BackendHealth, PollingIntervalMs } from "../types/telemetry";
import {
  BIN_EMPTY_REFERENCE_CM,
  FRONT_OBSTACLE_THRESHOLD_CM,
  formatClockTime,
} from "../utils/telemetryMath";
import "./SettingsPage.css";

interface SettingsPageProps {
  telemetry: TelemetryController;
}

const POLL_OPTIONS: ReadonlyArray<PollingIntervalMs> = [500, 1000, 2000, 5000];

export default function SettingsPage({ telemetry }: SettingsPageProps) {
  const {
    data,
    isConnected,
    pollingIntervalMs,
    isPaused,
    setPollingIntervalMs,
    setIsPaused,
    refreshNow,
    activateMockMode,
    clearActivityLog,
    clearSessionHistory,
    sessionHistory,
    events,
  } = telemetry;

  const [mockFeedback, setMockFeedback] = useState<{
    tone: "ok" | "err";
    text: string;
  } | null>(null);
  const [mockBusy, setMockBusy] = useState(false);

  const [healthInfo, setHealthInfo] = useState<BackendHealth | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [healthBusy, setHealthBusy] = useState(false);

  async function handleActivateMock() {
    setMockBusy(true);
    setMockFeedback(null);
    try {
      const msg = await activateMockMode();
      setMockFeedback({ tone: "ok", text: msg });
    } catch (err) {
      setMockFeedback({
        tone: "err",
        text: err instanceof Error ? err.message : "Failed to switch mode",
      });
    } finally {
      setMockBusy(false);
    }
  }

  async function handleCheckHealth() {
    setHealthBusy(true);
    setHealthError(null);
    try {
      const res = await getBackendHealth();
      setHealthInfo(res);
    } catch (err) {
      setHealthInfo(null);
      setHealthError(
        err instanceof Error ? err.message : "Health check failed"
      );
    } finally {
      setHealthBusy(false);
    }
  }

  return (
    <>
      <section className="grid-2">
        {/* Telemetry Stream & Polling Controls */}
        <section className="card">
          <div className="card-header">
            <div>
              <span className="card-eyebrow">DASHBOARD PREFERENCES</span>
              <h3 className="card-title">Telemetry Polling Controls</h3>
              <p className="card-subtitle">
                Configure live frontend refresh cadence and local session buffers
              </p>
            </div>
            <span className={`badge ${isPaused ? "info" : "accent"}`}>
              {isPaused ? "PAUSED" : `${pollingIntervalMs} ms`}
            </span>
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <strong>Polling Interval</strong>
              <span>Non-overlapping HTTP polling frequency for latest telemetry</span>
            </div>
            <div className="interval-group">
              {POLL_OPTIONS.map((ms) => (
                <button
                  key={ms}
                  type="button"
                  className={`interval-btn mono ${
                    pollingIntervalMs === ms ? "active" : ""
                  }`}
                  onClick={() => setPollingIntervalMs(ms)}
                >
                  {ms >= 1000 ? `${ms / 1000}s` : `${ms}ms`}
                </button>
              ))}
            </div>
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <strong>Stream Playback</strong>
              <span>Pause automatic polling to inspect a single reading</span>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                className={isPaused ? "btn btn-primary" : "btn"}
                onClick={() => setIsPaused(!isPaused)}
              >
                {isPaused ? <Play size={14} /> : <CirclePause size={14} />}
                {isPaused ? "Resume Stream" : "Pause Stream"}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => void refreshNow()}
              >
                <RefreshCw size={14} />
                Fetch Now
              </button>
            </div>
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <strong>Session Buffers</strong>
              <span>
                {sessionHistory.length} chart samples · {events.length} activity
                logs in memory
              </span>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn"
                disabled={sessionHistory.length === 0}
                onClick={clearSessionHistory}
              >
                <Trash2 size={14} />
                Clear Charts
              </button>
              <button
                type="button"
                className="btn"
                disabled={events.length === 0}
                onClick={clearActivityLog}
              >
                <Trash2 size={14} />
                Clear Logs
              </button>
            </div>
          </div>
        </section>

        {/* Backend Controls & Health Diagnostics */}
        <section className="card">
          <div className="card-header">
            <div>
              <span className="card-eyebrow">BACKEND TELEMETRY CONTROL</span>
              <h3 className="card-title">Source & Server Diagnostics</h3>
              <p className="card-subtitle">
                Connected API: <span className="mono">{API_BASE_URL}</span>
              </p>
            </div>
            <Server
              size={18}
              color={isConnected ? "var(--accent-bright)" : "var(--danger)"}
            />
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <strong>Return to Mock Telemetry</strong>
              <span>
                Calls <span className="mono">POST /api/telemetry/mock</span> to
                clear live ESP32 cache immediately (5s auto-fallback stays active)
              </span>
            </div>
            <button
              type="button"
              className="btn btn-warning"
              disabled={mockBusy}
              onClick={() => void handleActivateMock()}
            >
              <RotateCcw size={14} />
              {mockBusy ? "Switching..." : "Activate Mock Mode"}
            </button>
          </div>

          {mockFeedback && (
            <div className={`settings-feedback ${mockFeedback.tone}`}>
              {mockFeedback.tone === "ok" ? (
                <CircleCheck size={15} />
              ) : (
                <CircleX size={15} />
              )}
              <span>{mockFeedback.text}</span>
            </div>
          )}

          <div className="settings-row">
            <div className="settings-row-info">
              <strong>Backend Health Probe</strong>
              <span>
                Verifies live response from <span className="mono">GET /api/health</span>
              </span>
            </div>
            <button
              type="button"
              className="btn"
              disabled={healthBusy}
              onClick={() => void handleCheckHealth()}
            >
              <RefreshCw size={14} />
              {healthBusy ? "Checking..." : "Run Health Check"}
            </button>
          </div>

          {healthInfo && (
            <div className="settings-feedback ok mono">
              <CircleCheck size={15} />
              <span>
                {healthInfo.project} · {healthInfo.status.toUpperCase()} ·{" "}
                {formatClockTime(healthInfo.timestamp)}
              </span>
            </div>
          )}

          {healthError && (
            <div className="settings-feedback err">
              <CircleX size={15} />
              <span>{healthError}</span>
            </div>
          )}
        </section>
      </section>

      {/* Full Hardware Sensor Health Panel */}
      {data && <SensorHealth data={data} columns={4} />}

      {/* Read-Only API Contract & Hardware Calibration Reference */}
      <section className="grid-2">
        <section className="card">
          <div className="card-header">
            <div>
              <span className="card-eyebrow">API CONTRACT</span>
              <h3 className="card-title">Active Telemetry Endpoints</h3>
              <p className="card-subtitle">
                Read-only contract reference (no backend secrets exposed)
              </p>
            </div>
          </div>

          <div className="endpoint-list mono">
            <div className="endpoint-item">
              <div>
                <span className="endpoint-method get">GET</span>
                /api/telemetry/latest
              </div>
              <span style={{ color: "var(--text-muted)" }}>
                Live / 5s Mock Fallback
              </span>
            </div>
            <div className="endpoint-item">
              <div>
                <span className="endpoint-method get">GET</span>
                /api/telemetry/history
              </div>
              <span style={{ color: "var(--text-muted)" }}>
                Telemetry Snapshot
              </span>
            </div>
            <div className="endpoint-item">
              <div>
                <span className="endpoint-method post">POST</span>
                /api/telemetry
              </div>
              <span style={{ color: "var(--text-muted)" }}>ESP32 Ingest</span>
            </div>
            <div className="endpoint-item">
              <div>
                <span className="endpoint-method post">POST</span>
                /api/telemetry/mock
              </div>
              <span style={{ color: "var(--text-muted)" }}>
                Force Mock Stream
              </span>
            </div>
            <div className="endpoint-item">
              <div>
                <span className="endpoint-method get">GET</span>
                /api/health
              </div>
              <span style={{ color: "var(--text-muted)" }}>Server Health</span>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <span className="card-eyebrow">ESP32 DEVKIT V1 SPEC</span>
              <h3 className="card-title">Hardware Reference & Thresholds</h3>
              <p className="card-subtitle">
                Active firmware mapping and temporary calibration constants
              </p>
            </div>
          </div>

          <div className="table-scroll">
            <table className="pin-table">
              <thead>
                <tr>
                  <th>Subsystem</th>
                  <th>ESP32 GPIO</th>
                  <th>Parameter</th>
                </tr>
              </thead>
              <tbody className="mono">
                <tr>
                  <td>
                    <strong>Front HC-SR04</strong>
                  </td>
                  <td>TRIG 27 · ECHO 26</td>
                  <td>Stop &le; {FRONT_OBSTACLE_THRESHOLD_CM} cm</td>
                </tr>
                <tr>
                  <td>
                    <strong>Left Bin HC-SR04</strong>
                  </td>
                  <td>TRIG 0 · ECHO 4</td>
                  <td>Ref: {BIN_EMPTY_REFERENCE_CM} cm</td>
                </tr>
                <tr>
                  <td>
                    <strong>Right Bin HC-SR04</strong>
                  </td>
                  <td>TRIG 2 · ECHO 15</td>
                  <td>Ref: {BIN_EMPTY_REFERENCE_CM} cm</td>
                </tr>
                <tr>
                  <td>
                    <strong>5-Ch IR Array</strong>
                  </td>
                  <td>34, 35, 33, 13, 14</td>
                  <td>BLACK = LOW (0)</td>
                </tr>
                <tr>
                  <td>
                    <strong>Stale Timeout</strong>
                  </td>
                  <td>Backend Memory</td>
                  <td>5000 ms → Mock</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </>
  );
}