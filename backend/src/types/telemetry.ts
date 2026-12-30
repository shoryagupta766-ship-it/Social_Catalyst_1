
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
    direction:
      | "straight"
      | "turn_left"
      | "turn_right"
      | "stopped";

    state:
      | "moving"
      | "idle"
      | "obstacle";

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
