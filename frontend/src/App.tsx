import { AlertTriangle, Radio, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import Header from "./components/layout/Header";
import MobileNav from "./components/layout/MobileNav";
import Sidebar from "./components/layout/Sidebar";
import { useTelemetry } from "./hooks/useTelemetry";
import ActivityPage from "./pages/ActivityPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import BinPage from "./pages/BinPage";
import OverviewPage from "./pages/OverviewPage";
import RoverPage from "./pages/RoverPage";
import SettingsPage from "./pages/SettingsPage";
import type { NavSection } from "./types/telemetry";
import "./App.css";

const VALID_SECTIONS: ReadonlyArray<NavSection> = [
  "overview",
  "rover",
  "bin",
  "analytics",
  "activity",
  "settings",
];

function getInitialSection(): NavSection {
  const hash = window.location.hash.replace("#", "") as NavSection;
  return VALID_SECTIONS.includes(hash) ? hash : "overview";
}

function App() {
  const telemetry = useTelemetry();
  const {
    data,
    error,
    loading,
    isConnected,
    lastUpdatedAt,
    sessionHistory,
    backendHistory,
    events,
    isPaused,
    clearActivityLog,
  } = telemetry;

  const [activeSection, setActiveSection] =
    useState<NavSection>(getInitialSection);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync URL hash for refresh-safe navigation without full-page reloads.
  useEffect(() => {
    const targetHash = `#${activeSection}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, "", targetHash);
    }
  }, [activeSection]);

  useEffect(() => {
    function handleHashChange() {
      setActiveSection(getInitialSection());
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  if (loading && !data) {
    return (
      <div className="fullscreen-state">
        <div className="fullscreen-card">
          <div className="fullscreen-icon">
            <Radio size={26} />
          </div>
          <h2>Connecting to RoadPulse</h2>
          <p>
            Establishing telemetry stream with Social Catalyst 1 backend at{" "}
            <span className="mono">localhost:5000</span>...
          </p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="fullscreen-state">
        <div className="fullscreen-card">
          <div className="fullscreen-icon error">
            <AlertTriangle size={26} />
          </div>
          <h2>Backend Unreachable</h2>
          <p>{error ?? "No telemetry received from the backend server."}</p>
          <p>
            Ensure the backend is running on port{" "}
            <span className="mono">5000</span>. RoadPulse will automatically
            recover once available.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void telemetry.refreshNow()}
          >
            <RefreshCw size={15} />
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  function renderActivePage() {
    if (!data) return null;

    switch (activeSection) {
      case "overview":
        return (
          <OverviewPage
            data={data}
            isConnected={isConnected}
            events={events}
            onNavigate={setActiveSection}
          />
        );
      case "rover":
        return <RoverPage data={data} isConnected={isConnected} />;
      case "bin":
        return <BinPage data={data} />;
      case "analytics":
        return (
          <AnalyticsPage
            data={data}
            sessionHistory={sessionHistory}
            backendHistory={backendHistory}
          />
        );
      case "activity":
        return (
          <ActivityPage events={events} onClearLog={clearActivityLog} />
        );
      case "settings":
        return <SettingsPage telemetry={telemetry} />;
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        data={data}
        isConnected={isConnected}
        eventCount={events.length}
      />

      <div className="main-workspace">
        <Header
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          source={data.source}
          isConnected={isConnected}
          isPaused={isPaused}
          lastUpdatedAt={lastUpdatedAt}
        />

        {error && (
          <div className="connection-banner" role="alert">
            <div className="connection-banner-main">
              <AlertTriangle size={18} />
              <div>
                <strong>
                  Backend Disconnected — Showing Last Received Data.
                </strong>
                <span className="connection-banner-sub">
                  Auto-recovery active ({error})
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-warning"
              onClick={() => void telemetry.refreshNow()}
            >
              <RefreshCw size={14} />
              Retry Now
            </button>
          </div>
        )}

        <main className="page-viewport">{renderActivePage()}</main>

        <footer className="app-footer">
          <span>ROADPULSE · SOCIAL CATALYST TEAM · MNIT JAIPUR</span>
          <span className="mono">
            SOURCE: {data.source.toUpperCase()} · POLL:{" "}
            {isPaused ? "PAUSED" : `${telemetry.pollingIntervalMs}ms`}
          </span>
        </footer>
      </div>

      <MobileNav
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />
    </div>
  );
}

export default App;