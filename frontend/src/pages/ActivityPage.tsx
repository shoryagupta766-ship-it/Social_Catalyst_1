import { Trash2 } from "lucide-react";
import { useState } from "react";
import ActivityLog from "../components/activity/ActivityLog";
import type { ActivityCategory, ActivityEvent } from "../types/telemetry";
import "./ActivityPage.css";

interface ActivityPageProps {
  events: ActivityEvent[];
  onClearLog: () => void;
}

type CategoryFilter = "all" | ActivityCategory;

const FILTER_OPTIONS: Array<{ id: CategoryFilter; label: string }> = [
  { id: "all", label: "All Events" },
  { id: "rover", label: "Rover Movement" },
  { id: "obstacle", label: "Obstacles" },
  { id: "connection", label: "Connection" },
  { id: "source", label: "Source Switches" },
];

export default function ActivityPage({
  events,
  onClearLog,
}: ActivityPageProps) {
  const [filter, setFilter] = useState<CategoryFilter>("all");

  const filteredEvents =
    filter === "all"
      ? events
      : events.filter((event) => event.category === filter);

  const obstacleCount = events.filter((e) => e.category === "obstacle").length;
  const roverCount = events.filter((e) => e.category === "rover").length;
  const connectionCount = events.filter(
    (e) => e.category === "connection"
  ).length;

  return (
    <>
      <section className="card">
        <div className="activity-controls-bar">
          <div className="filter-pills" role="group" aria-label="Filter activity events">
            {FILTER_OPTIONS.map((option) => {
              const count =
                option.id === "all"
                  ? events.length
                  : events.filter((e) => e.category === option.id).length;

              return (
                <button
                  key={option.id}
                  type="button"
                  className={`filter-pill ${
                    filter === option.id ? "active" : ""
                  }`}
                  onClick={() => setFilter(option.id)}
                >
                  <span>{option.label}</span>
                  <span className="mono" style={{ opacity: 0.8 }}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="btn"
            disabled={events.length === 0}
            onClick={onClearLog}
          >
            <Trash2 size={14} />
            Clear Log
          </button>
        </div>

        <div className="activity-summary-grid">
          <div className="activity-summary-tile">
            <span>Total Recorded</span>
            <strong className="mono">{events.length}</strong>
          </div>
          <div className="activity-summary-tile">
            <span>Movement Changes</span>
            <strong className="mono" style={{ color: "var(--info)" }}>
              {roverCount}
            </strong>
          </div>
          <div className="activity-summary-tile">
            <span>Obstacle Alerts</span>
            <strong className="mono" style={{ color: "var(--warning)" }}>
              {obstacleCount}
            </strong>
          </div>
          <div className="activity-summary-tile">
            <span>Link Events</span>
            <strong className="mono" style={{ color: "var(--accent-bright)" }}>
              {connectionCount}
            </strong>
          </div>
        </div>
      </section>

      <ActivityLog
        events={filteredEvents}
        eyebrow="TIMESTAMPED EVENT RECORD"
        title={
          filter === "all"
            ? "Complete Activity History"
            : `Filtered Activity — ${
                FILTER_OPTIONS.find((f) => f.id === filter)?.label ?? ""
              }`
        }
        subtitle="Only events observed from actual backend telemetry and connection state transitions"
      />
    </>
  );
}