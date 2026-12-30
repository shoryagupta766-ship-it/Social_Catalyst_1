
import { Router } from "express";

import {
  getLatestTelemetry,
  getAllMockTelemetry
} from "../services/telemetryService.js";

const router = Router();

// Get latest telemetry
router.get("/latest", (_req, res) => {

  res.json({
    success: true,
    data: getLatestTelemetry()
  });

});

// Get complete mock dataset
router.get("/history", (_req, res) => {

  res.json({
    success: true,
    data: getAllMockTelemetry()
  });

});

export default router;
