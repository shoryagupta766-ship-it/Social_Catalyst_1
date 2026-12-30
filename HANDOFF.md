# SOCIAL CATALYST 1 — ROADPULSE
## Project Handoff & Development Status

**Project:** RoadPulse — Smart Waste Management Rover  
**Team:** Social Catalyst Team  
**Institution:** MNIT Jaipur  
**Repository:** https://github.com/shoryagupta766-ship-it/Social_Catalyst_1

---

## 1. Project Objective

Build a smart waste management system consisting of:
- Sensor-equipped smart garbage bins.
- A mobile rover that can navigate and detect obstacles.
- A backend to receive and process telemetry.
- A web dashboard to monitor rover and bin conditions.

The software is being developed with mock telemetry first. ESP32 hardware integration will follow.

## 2. Technology Stack

### Frontend
- React
- Vite
- TypeScript
- CSS
- Lucide React

### Backend
- Node.js
- Express.js
- TypeScript
- CORS
- dotenv
- tsx

### Hardware
- ESP32 DevKit V1
- HC-SR04 ultrasonic sensors
- IR sensor array
- TB6612FNG motor driver
- DC motors

## 3. Current Project Structure

```text
Social_Catalyst_1/
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── SensorCard.tsx
│       │   ├── RoverVisualization.tsx
│       │   ├── RoverVisualization.css
│       │   ├── BinVisualization.tsx
│       │   ├── BinVisualization.css
│       │   ├── SensorHistory.tsx
│       │   └── ActivityLog.tsx
│       ├── hooks/
│       │   └── useTelemetry.ts
│       ├── services/
│       │   └── telemetryApi.ts
│       ├── types/
│       │   └── telemetry.ts
│       ├── App.tsx
│       ├── App.css
│       └── index.css
├── backend/
│   └── src/
│       ├── routes/
│       │   └── telemetryRoutes.ts
│       ├── services/
│       │   ├── mockData.ts
│       │   └── telemetryService.ts
│       ├── types/
│       │   └── telemetry.ts
│       └── server.ts
├── data/
│   └── mock/
├── docs/
├── README.md
├── HANDOFF.md
└── .gitignore
```

## 4. Completed Development

### Phase 1 — Project Setup
- Created frontend and backend folders.
- Initialized React + Vite + TypeScript.
- Initialized Node.js + Express + TypeScript.
- Configured Git repository.

### Phase 2 — Backend Foundation
- Express server configured.
- Health endpoint created.
- Telemetry routes configured.
- Mock telemetry service created.

### Phase 3 — Frontend Foundation
- Dashboard layout created.
- Dark UI theme configured.
- Reusable sensor cards created.

### Phase 4 — Mock Telemetry
- Frontend connected to backend.
- Mock telemetry fetched through HTTP.
- Automatic refresh configured at approximately one-second intervals.

### Phase 5 — Rover and Bin Visualization
- Rover top-view visualization.
- Direction and movement status indicators.
- Bin visualization with estimated fill percentage.
- Dashboard integration completed.

### Phase 6 — Analytics and Activity
- Sensor history chart.
- Activity log.
- State transition tracking.
- Analytics dashboard section.

## Phase 7 — ESP32 Integration Preparation

**Status: Completed**

### 7.1 ESP32 Telemetry API
- Added POST `/api/telemetry`.
- Backend accepts ESP32 telemetry in the existing TelemetryData format.
- Latest ESP32 reading is stored in backend memory.
- Added POST `/api/telemetry/mock` to return to mock mode.

### 7.2 LIVE / MOCK Source Indicator
- Dashboard identifies the telemetry source.
- LIVE indicator for ESP32-source readings.
- MOCK indicator for simulated readings.

### 7.3 Stale Telemetry Detection
- Backend tracks the time of the latest ESP32 reading.
- Live telemetry expires after 5 seconds without a new reading.
- Backend automatically falls back to mock telemetry.

### 7.4 Payload Validation
- Validates timestamp and telemetry source.
- Validates five IR sensor readings.
- Validates ultrasonic distances.
- Validates rover direction and state.
- Validates battery voltage and percentage.
- Validates waste weight.
- Rejects invalid payloads with HTTP 400.

### 7.5 Frontend Connection Monitoring
- Improved API response checking.
- Prevents overlapping polling requests.
- Retains the last successfully received telemetry during backend outages.
- Displays a backend-disconnected warning.
- Automatically recovers when the backend becomes reachable again.

### Current Architecture

ESP32 → Wi-Fi HTTP POST → Express Backend → Telemetry API → React Dashboard

Mock telemetry remains available for development and testing.

### Important Limitations
- Live telemetry is currently stored in backend memory, not a persistent database.
- ESP32 connectivity has been simulated using PowerShell.
- Physical ESP32 integration remains pending.
- Battery and weight readings remain simulated until corresponding hardware is integrated.
- Bin fill percentage still requires physical calibration.

### Next Phase
Phase 8 — Final Dashboard Improvements and Integration Readiness.

Before physical hardware integration, verify production builds, API behaviour and frontend recovery.


## 5. Current Telemetry Design

Telemetry currently includes:

- IR sensor readings.
- Front ultrasonic distance.
- Left and right bin ultrasonic distances.
- Rover direction.
- Rover state.
- Obstacle detection.
- Battery voltage and percentage.
- Weight in kilograms.
- Timestamp and telemetry source.

**Important:** Battery and weight values are currently simulated. Bin fill percentage uses a temporary 40 cm reference and must be calibrated using the physical bin. Rover direction is inferred from telemetry, not measured using encoders or an IMU.

## 6. Hardware Pin Configuration

### Ultrasonic Sensors

| Sensor | TRIG | ECHO |
|---|---:|---:|
| Front | GPIO 27 | GPIO 26 |
| Left bin | GPIO 0 | GPIO 4 |
| Right bin | GPIO 2 | GPIO 15 |

### IR Sensors

| Sensor | ESP32 Pin |
|---|---:|
| S1 | GPIO 34 |
| S2 | GPIO 35 |
| S3 | GPIO 33 |
| S4 | GPIO 13 |
| S5 | GPIO 14 |

### TB6612FNG Motor Driver

| Signal | ESP32 Pin |
|---|---:|
| PWMA | GPIO 23 |
| AIN1 | GPIO 22 |
| AIN2 | GPIO 21 |
| PWMB | GPIO 19 |
| BIN1 | GPIO 18 |
| BIN2 | GPIO 16 |
| STBY | GPIO 17 |

**Hardware notes:**
- HC-SR04 ECHO requires a voltage divider before connecting to ESP32 GPIO.
- GPIO 0, GPIO 2 and GPIO 15 are boot-strapping pins; verify boot behaviour.
- IR sensor working logic: BLACK_STATE = LOW.
- Front obstacle threshold: 20 cm.

## 7. Current Backend Behaviour

- Backend runs on port 5000.
- `GET /api/health` checks server availability.
- `GET /api/telemetry/latest` returns the next mock telemetry sample.
- `GET /api/telemetry/history` returns mock telemetry history.
- Frontend polls the latest endpoint approximately every second.

## 8. Pending Development

### Phase 7 — ESP32 Integration Preparation
- Add a POST endpoint for incoming ESP32 telemetry.
- Validate incoming telemetry payloads.
- Keep mock mode available.
- Prepare the backend to accept Wi-Fi HTTP requests from ESP32.

### Phase 8 — Dashboard Improvements
- Improve error and connection states.
- Add clear mock/live telemetry indicators.
- Improve sensor status and data presentation.

### Phase 9 — Hardware Integration
- Connect ESP32 to backend over Wi-Fi.
- Replace mock readings with actual sensor readings.
- Test obstacle detection and rover movement.
- Calibrate bin fill percentage.
- Implement actual battery monitoring if the required sensor hardware is installed.

### Phase 10 — Final Testing
- Run frontend production build.
- Run backend production build.
- Test API endpoints.
- Test mock and hardware modes.
- Update documentation and push final changes to GitHub.

## 9. Development Rules

1. Keep frontend and backend separate.
2. Use TypeScript.
3. Do not hardcode live sensor readings in frontend components.
4. All telemetry should pass through the backend API.
5. Keep mock mode available for development.
6. Never label simulated values as actual hardware readings.
7. Update this HANDOFF.md after every major milestone.

## 10. Current Status

**Completed:** Phases 1–6, subject to final build verification.  
**Next:** Phase 7 — ESP32 integration preparation.  
**Hardware status:** Physical ESP32 integration pending.

---

End of handoff.
