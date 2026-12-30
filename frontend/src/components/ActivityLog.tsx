
import { AlertTriangle, ArrowRight, CircleCheck, Radio } from "lucide-react";

export interface ActivityEvent {
  id: number;
  message: string;
  time: string;
  type: "success" | "warning" | "info";
}

interface ActivityLogProps {
  events: ActivityEvent[];
}

export default function ActivityLog({ events }: ActivityLogProps) {
  return (
    <div className="activity-card">
      <span className="section-label">ROVER OPERATIONS</span>
      <h3>Activity Log</h3>

      <div className="activity-list">
        {events.length === 0 && (
          <p className="empty-log">Waiting for rover activity...</p>
        )}

        {events.map((event) => (
          <div className="activity-item" key={event.id}>
            <div className={`activity-icon ${event.type}`}>
              {event.type === "warning" ? (
                <AlertTriangle size={17} />
              ) : event.type === "success" ? (
                <CircleCheck size={17} />
              ) : (
                <Radio size={17} />
              )}
            </div>

            <div className="activity-content">
              <strong>{event.message}</strong>
              <small>{event.time}</small>
            </div>

            <ArrowRight size={15} className="activity-arrow" />
          </div>
        ))}
      </div>
    </div>
  );
}
