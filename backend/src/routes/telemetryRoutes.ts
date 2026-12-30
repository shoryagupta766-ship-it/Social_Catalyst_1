
import { Router, Request, Response } from "express";

import {
  getLatestTelemetry,
  getAllMockTelemetry,
  updateLiveTelemetry,
  clearLiveTelemetry,
} from "../services/telemetryService.js";

import type { TelemetryData } from "../types/telemetry.js";

const router = Router();

// Helper: check whether a value is a valid finite number.
function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

// Validate the complete incoming ESP32 payload.
function isValidTelemetry(data: unknown): data is TelemetryData {
  if (!data || typeof data !== "object") return false;

  const payload = data as Record<string, any>;

  // Basic fields
  if (typeof payload.timestamp !== "string") return false;
  if (Number.isNaN(Date.parse(payload.timestamp))) return false;
  if (payload.source !== "esp32") return false;

  // Sensor validation
  const sensors = payload.sensors;

  if (!sensors || typeof sensors !== "object") return false;

  if (
    !Array.isArray(sensors.ir) ||
    sensors.ir.length !== 5 ||
    !sensors.ir.every((value: unknown) => value === 0 || value === 1)
  ) {
    return false;
  }

  const ultrasonic = sensors.ultrasonic;

  if (!ultrasonic || typeof ultrasonic !== "object") return false;

  const distances = [
    ultrasonic.front,
    ultrasonic.leftBin,
    ultrasonic.rightBin,
  ];

  if (
    !distances.every(
      (value: unknown) =>
        value === null || (isNumber(value) && value >= 0)
    )
  ) {
    return false;
  }

  // Rover validation
  const rover = payload.rover;

  if (!rover || typeof rover !== "object") return false;

  const validDirections = [
    "straight",
    "turn_left",
    "turn_right",
    "stopped",
  ];

  const validStates = ["moving", "idle", "obstacle"];

  if (!validDirections.includes(rover.direction)) return false;
  if (!validStates.includes(rover.state)) return false;
  if (typeof rover.obstacleDetected !== "boolean") return false;

  // Battery validation
  const battery = payload.battery;

  if (!battery || typeof battery !== "object") return false;

  if (!isNumber(battery.voltage) || battery.voltage < 0) return false;

  if (
    !isNumber(battery.percentage) ||
    battery.percentage < 0 ||
    battery.percentage > 100
  ) {
    return false;
  }

  // Weight validation
  const weight = payload.weight;

  if (!weight || typeof weight !== "object") return false;

  if (!isNumber(weight.kg) || weight.kg < 0) return false;

  return true;
}

// GET latest telemetry
router.get("/latest", (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: getLatestTelemetry(),
  });
});

// GET mock telemetry history
router.get("/history", (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: getAllMockTelemetry(),
  });
});

// POST telemetry received from ESP32
router.post("/", (req: Request, res: Response) => {
  const data: unknown = req.body;

  if (!isValidTelemetry(data)) {
    res.status(400).json({
      success: false,
      message: "Invalid telemetry payload.",
      details: "Check timestamp, sensor readings, rover state, battery and weight values.",
    });
    return;
  }

  updateLiveTelemetry(data);

  res.status(200).json({
    success: true,
    message: "ESP32 telemetry received successfully.",
    data,
  });
});

// Return to mock mode
router.post("/mock", (_req: Request, res: Response) => {
  clearLiveTelemetry();

  res.json({
    success: true,
    message: "Mock telemetry mode activated.",
  });
});

export default router;
