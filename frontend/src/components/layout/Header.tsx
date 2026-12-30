import { CirclePause, Clock, Menu, Wifi, WifiOff } from "lucide-react";
import type { NavSection, TelemetryData } from "../../types/telemetry";
import { formatClockTime } from "../../utils/telemetryMath";

interface HeaderProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  source: TelemetryData["source"];
  isConnected: boolean;
  isPaused: boolean;
  lastUpdatedAt: number | null;
}

const SECTION_META: Record<
  NavSection,
  { title: string; subtitle: string }
> = {
  overview: {
    title: "System Overview",
    subtitle: "Real-time waste rover telemetry, bin capacity & system health",
  },
  rover: {
    title: "Rover Monitoring",
    subtitle: "Top-view navigation telemetry, obstacle radar & 5-channel IR array",
  },
  bin: {
    title: "Bin Monitoring",
    subtitle: "Interactive 3D smart container, ultrasonic fill & load diagnostics",
  },
  analytics: {
    title: "Sensor Analytics",
    subtitle: "Session trends for bin capacity, ultrasonic range, IR & battery",
  },
  activity: {
    title: "Activity History",
    subtitle: "Timestamped rover navigation, obstacle & backend link events",
  },
  settings: {
    title: "System Settings",
    subtitle: "Polling cadence, mock fallback control & API diagnostics",
  },
};

export default function Header({
  activeSection,
  onOpenMobileMenu,
  source,
  isConnected,
  isPaused,
  lastUpdatedAt,
}: HeaderProps) {
  const meta = SECTION_META[activeSection];

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>

        <div className="header-title-block">
          <h1>{meta.title}</h1>
          <p>{meta.subtitle}</p>
        </div>
      </div>

      <div className="header-right">
        {isPaused && (
          <div className="status-pill paused">
            <CirclePause size={14} />
            <span>PAUSED</span>
          </div>
        )}

        <div
          className={`status-pill ${source === "esp32" ? "live" : "mock"}`}
          title={
            source === "esp32"
              ? "Receiving live hardware telemetry from ESP32"
              : "Using backend mock telemetry stream"
          }
        >
          <span className={`status-dot ${source === "esp32" ? "pulse" : ""}`} />
          <span>{source === "esp32" ? "ESP32 LIVE" : "MOCK MODE"}</span>
        </div>

        <div
          className={`status-pill ${isConnected ? "live" : "offline"}`}
          title={
            isConnected
              ? "Backend API reachable at localhost:5000"
              : "Backend unreachable — displaying last received telemetry"
          }
        >
          {isConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{isConnected ? "API ONLINE" : "API OFFLINE"}</span>
        </div>

        <div className="sync-meta mono" title="Last telemetry packet received">
          <Clock size={13} />
          <span>{lastUpdatedAt ? formatClockTime(lastUpdatedAt) : "--:--:--"}</span>
        </div>
      </div>
    </header>
  );
}