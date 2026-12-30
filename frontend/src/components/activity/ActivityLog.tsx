import {
  AlertTriangle,
  ArrowRight,
  CircleCheck,
  CircleX,
  Radio,
} from "lucide-react";
import type { ActivityEvent } from "../../types/telemetry";
import "../dashboard/Dashboard.css";

interface ActivityLogProps {
  events: ActivityEvent[];
  maxItems?: number;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  onViewAll?: () => void;
}

export default function ActivityLog({
  events,
  maxItems,
  eyebrow = "OPERATIONS STREAM",
  title = "Recent Activity",
  subtitle = "Rover movement, obstacle alerts & backend events",
  onViewAll,
}: ActivityLogProps) {
  const visibleEvents =
    typeof maxItems === "number" ? events.slice(0, maxItems) : events;

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <span className="card-eyebrow">{eyebrow}</span>
          <h3 className="card-title">{title}</h3>
          <p className="card-subtitle">{subtitle}</p>
        </div>

        <span className="badge mono">{events.length} LOGS</span>
      </div>

      {visibleEvents.length === 0 ? (
        <div className="activity-empty">
          Waiting for rover state changes or telemetry events...
        </div>
      ) : (
        <div className="activity-feed">
          {visibleEvents.map((event) => (
            <div className="activity-row" key={event.id}>
              <div className={`activity-badge-icon ${event.type}`}>
                {event.type === "warning" && <AlertTriangle size={15} />}
                {event.type === "success" && <CircleCheck size={15} />}
                {event.type === "error" && <CircleX size={15} />}
                {event.type === "info" && <Radio size={15} />}
              </div>

              <div className="activity-body">
                <div className="activity-title-line">
                  <span className="activity-message">{event.message}</span>
                  <span className="activity-time mono">{event.time}</span>
                </div>

                <div className="activity-detail-line">
                  <span className="activity-category-tag">
                    {event.category}
                  </span>
                  {event.detail && (
                    <span className="activity-detail">{event.detail}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {onViewAll && (
        <div className="card-footer-action">
          <span className="kpi-subtitle">
            Showing {visibleEvents.length} of {events.length} recorded events
          </span>
          <button type="button" className="btn btn-ghost" onClick={onViewAll}>
            Full Activity History
            <ArrowRight size={14} />
          </button>
        </div>
      )}
    </section>
  );
}