
import type { ReactNode } from "react";

interface SensorCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: ReactNode;
}

export default function SensorCard({
  title,
  value,
  subtitle,
  icon,
}: SensorCardProps) {
  return (
    <div className="sensor-card">
      <div className="sensor-card-top">
        <span>{title}</span>
        {icon}
      </div>

      <div className="sensor-value">{value}</div>

      <div className="sensor-subtitle">{subtitle}</div>
    </div>
  );
}
