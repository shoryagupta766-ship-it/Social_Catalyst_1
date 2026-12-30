
import type { TelemetryData } from "../types/telemetry.js";

export const mockTelemetry: TelemetryData[] = [
  {
    timestamp: new Date().toISOString(),
    source: "mock",

    sensors: {
      ir: [1, 1, 0, 1, 1],

      ultrasonic: {
        front: 45.2,
        leftBin: 28.4,
        rightBin: 30.1,
      },
    },

    rover: {
      direction: "straight",
      state: "moving",
      obstacleDetected: false,
    },

    battery: {
      voltage: 11.8,
      percentage: 82,
    },

    weight: {
      kg: 4.5,
    },
  },

  {
    timestamp: new Date().toISOString(),
    source: "mock",

    sensors: {
      ir: [1, 0, 0, 1, 1],

      ultrasonic: {
        front: 32.5,
        leftBin: 25.2,
        rightBin: 27.6,
      },
    },

    rover: {
      direction: "turn_left",
      state: "moving",
      obstacleDetected: false,
    },

    battery: {
      voltage: 11.7,
      percentage: 80,
    },

    weight: {
      kg: 5.2,
    },
  },

  {
    timestamp: new Date().toISOString(),
    source: "mock",

    sensors: {
      ir: [1, 1, 0, 1, 1],

      ultrasonic: {
        front: 15.3,
        leftBin: 24.0,
        rightBin: 26.1,
      },
    },

    rover: {
      direction: "stopped",
      state: "obstacle",
      obstacleDetected: true,
    },

    battery: {
      voltage: 11.6,
      percentage: 78,
    },

    weight: {
      kg: 5.8,
    },
  }
];
