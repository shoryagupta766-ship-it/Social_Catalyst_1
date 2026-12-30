import {
  History,
  LayoutDashboard,
  Navigation,
  Radio,
  Settings,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import type { NavSection, TelemetryData } from "../../types/telemetry";
import { calculateBinFill } from "../../utils/telemetryMath";

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  data: TelemetryData;
  isConnected: boolean;
  eventCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "rover", label: "Rover Monitoring", icon: Navigation },
  { id: "bin", label: "Bin Monitoring", icon: Trash2 },
  { id: "analytics", label: "Sensor Analytics", icon: TrendingUp },
  { id: "activity", label: "Activity History", icon: History },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  data,
  isConnected,
  eventCount,
}: SidebarProps) {
  const fill = calculateBinFill(
    data.sensors.ultrasonic.leftBin,
    data.sensors.ultrasonic.rightBin
  );

  function handleSelect(section: NavSection) {
    onSelectSection(section);
    onCloseMobile();
  }

  return (
    <>
      <div
        className={`sidebar-overlay ${mobileOpen ? "open" : ""}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${mobileOpen ? "open" : ""}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-brand">
          <div className="brand-mark-group">
            <div className="brand-logo" aria-hidden="true">
              <Radio size={20} />
            </div>
            <div className="brand-text">
              <span className="brand-name">RoadPulse</span>
              <span className="brand-sub">Social Catalyst 1 · MNIT</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Monitoring Console</span>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            let badgeText: string | null = null;
            let badgeVariant: "danger" | "warning" | "neutral" = "neutral";

            if (item.id === "rover" && data.rover.obstacleDetected) {
              badgeText = "ALERT";
              badgeVariant = "danger";
            } else if (item.id === "bin") {
              if (fill === null) {
                badgeText = "N/A";
                badgeVariant = "warning";
              } else if (fill >= 80) {
                badgeText = `${fill}%`;
                badgeVariant = "danger";
              } else {
                badgeText = `${fill}%`;
                badgeVariant = "neutral";
              }
            } else if (item.id === "activity" && eventCount > 0) {
              badgeText = String(eventCount);
              badgeVariant = "neutral";
            }

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? "active" : ""}`}
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="nav-item-main">
                  <Icon size={17} />
                  <span>{item.label}</span>
                </span>

                {badgeText && (
                  <span className={`nav-alert-pill ${badgeVariant} mono`}>
                    {badgeText}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-telemetry-box">
            <div className="sidebar-telemetry-row">
              <span>Telemetry Source</span>
              <strong
                style={{
                  color:
                    data.source === "esp32"
                      ? "var(--accent-bright)"
                      : "var(--warning)",
                }}
              >
                {data.source === "esp32" ? "ESP32 LIVE" : "MOCK STREAM"}
              </strong>
            </div>
            <div className="sidebar-telemetry-row">
              <span>Backend Link</span>
              <strong
                style={{
                  color: isConnected
                    ? "var(--accent-bright)"
                    : "var(--danger)",
                }}
              >
                {isConnected ? "CONNECTED" : "OFFLINE"}
              </strong>
            </div>
            <div className="sidebar-telemetry-row">
              <span>Unit ID</span>
              <strong className="mono">SC-01 · ESP32</strong>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}