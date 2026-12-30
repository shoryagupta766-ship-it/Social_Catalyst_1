
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import telemetryRoutes from "./routes/telemetryRoutes.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/telemetry", telemetryRoutes);

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Social Catalyst 1 API is running!",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    status: "healthy",
    project: "Social Catalyst 1",
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`Social Catalyst 1 backend running on port ${PORT}`);
});
