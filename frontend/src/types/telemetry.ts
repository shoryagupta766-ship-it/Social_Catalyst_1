export interface TelemetryData {
  timestamp: string;
  source: "mock" | "esp32";

  sensors: {
    ir: number[];

    ultrasonic: {
      front: number | null;
      leftBin: number | null;
      rightBin: number | null;
    };
  };

  rover: {
    direction: "straight" | "turn_left" | "turn_right" | "stopped";
    state: "moving" | "idle" | "obstacle";
    obstacleDetected: boolean;
  };

  battery: {
    voltage: number;
    percentage: number;
  };

  weight: {
    kg: number;
  };
}

export type NavSection =
  | "overview"
  | "rover"
  | "bin"
  | "analytics"
  | "activity"
  | "settings";

export type ActivityEventType = "info" | "warning" | "success" | "error";

export type ActivityCategory =
  | "rover"
  | "obstacle"
  | "connection"
  | "source";

export interface ActivityEvent {
  id: number;
  message: string;
  detail?: string;
  time: string;
  timestampMs: number;
  type: ActivityEventType;
  category: ActivityCategory;
}

export interface TelemetrySample {
  receivedAt: number;
  source: "mock" | "esp32";
  fillPercentage: number | null;
  frontDistance: number | null;
  leftBinDistance: number | null;
  rightBinDistance: number | null;
  ir: number[];
  batteryPercentage: number;
  batteryVoltage: number;
  weightKg: number;
  roverDirection: TelemetryData["rover"]["direction"];
  roverState: TelemetryData["rover"]["state"];
  obstacleDetected: boolean;
}

export interface BackendHealth {
  success: boolean;
  status: string;
  project: string;
  timestamp: string;
}

export type PollingIntervalMs = 500 | 1000 | 2000 | 5000;