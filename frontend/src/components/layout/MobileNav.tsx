import {
  History,
  LayoutDashboard,
  Navigation,
  Settings,
  Trash2,
  TrendingUp,
} from "lucide-react";
import type { NavSection } from "../../types/telemetry";

interface MobileNavProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
}

const MOBILE_TABS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "rover", label: "Rover", icon: Navigation },
  { id: "bin", label: "Bin", icon: Trash2 },
  { id: "analytics", label: "Charts", icon: TrendingUp },
  { id: "activity", label: "Logs", icon: History },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function MobileNav({
  activeSection,
  onSelectSection,
}: MobileNavProps) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
      {MOBILE_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeSection === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            className={`mobile-tab ${isActive ? "active" : ""}`}
            onClick={() => onSelectSection(tab.id)}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon size={18} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}