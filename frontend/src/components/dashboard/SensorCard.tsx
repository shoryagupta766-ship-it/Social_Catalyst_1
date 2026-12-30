import type { ReactNode } from "react";
import "./Dashboard.css";

interface SensorCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: ReactNode;
  status?: "neutral" | "accent" | "warning" | "danger";
  badge?: string;
  onClick?: () => void;
}

export default function SensorCard({
  title,
  value,
  subtitle,
  icon,
  status = "neutral",
  badge,
  onClick,
}: SensorCardProps) {
  const badgeClass =
    status === "danger"
      ? "badge danger"
      : status === "warning"
        ? "badge warning"
        : status === "accent"
          ? "badge accent"
          : "badge";

  const cardClass = `kpi-card status-${status}${onClick ? " clickable" : ""}`;

  if (onClick) {
    return (
      <button type="button" className={cardClass} onClick={onClick}>
        <div className="kpi-card-top">
          <span className="kpi-title">{title}</span>
          <span className="kpi-icon-box" aria-hidden="true">
            {icon}
          </span>
        </div>

        <div className="kpi-value-row">
          <span className="kpi-value mono">{value}</span>
        </div>

        <div className="kpi-footer">
          <span className="kpi-subtitle">{subtitle}</span>
          {badge && <span className={badgeClass}>{badge}</span>}
        </div>
      </button>
    );
  }

  return (
    <div className={cardClass}>
      <div className="kpi-card-top">
        <span className="kpi-title">{title}</span>
        <span className="kpi-icon-box" aria-hidden="true">
          {icon}
        </span>
      </div>

      <div className="kpi-value-row">
        <span className="kpi-value mono">{value}</span>
      </div>

      <div className="kpi-footer">
        <span className="kpi-subtitle">{subtitle}</span>
        {badge && <span className={badgeClass}>{badge}</span>}
      </div>
    </div>
  );
}