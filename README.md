# UrbanLens AI

> **An agentic civic operations platform for urban road issue management.**
> 
> Workflow: **Citizen Report, Agentic Validation, Municipality Triage, Contractor Repair, AI Verification, and Closure**

Created for **Agentic AI Day at Vignan University**.

UrbanLens AI connects citizens, municipal officers, and contractors through a traceable workflow for reporting, validating, prioritizing, repairing, and verifying urban road issues.

## Team

- **G Surya Prakash**
- **T Sada Siva Rao**
- **B Sri Lakshmi Sivani**
- **V Hasitha Sai Laksmi**

## Technology Stack

| Area | Technology | Role |
| :--- | :--- | :--- |
| Application framework | Next.js 14 | Full-stack React application and API routes |
| Language | TypeScript | Typed application and domain logic |
| UI | React 18 and Tailwind CSS | Interactive dashboards and styling |
| Maps | Leaflet and OpenStreetMap | Incident maps and location selection |
| UI utilities | Lucide React, clsx, tailwind-merge | Icons and class composition |
| Persistence | JSON-backed local data store | Local development data persistence |
| AI services | Local agent and heuristic modules | Analysis, duplicates, priority, and verification |
| Tooling | Node.js, npm, PostCSS, Autoprefixer | Development and CSS processing |

Optional external services are configured through `.env.local`; built-in fallbacks allow local execution without paid APIs.

---

## 🔐 Role Authentication & Access Control

To protect municipal operations from unauthorized public tampering, the platform enforces strict access boundaries:

| Portal | Access Level | Login Credentials | Features |
| :--- | :--- | :--- | :--- |
| 👤 **Citizen Portal** | **Public** (No Login) | Open Access | Defect reporting, live AI pre-screen, GPS picker, and Public Issue Tracker by Complaint ID (`#PTH-XXXX`). |
| 🏛️ **Municipality Hub** | **Restricted Officer** | **ID:** `officer@gunturmunicipal.gov.in`<br>**Password:** `admin` | GPS-resolved officer and hub, GIS incident map, KPI triage matrix, duplicate alerts, priority ranking, automatic contractor dispatch, and audit logs. |
| 🚜 **Contractor Hub** | **Authorized Contractor** | **ID:** `contractor@gunturroadcare.in`<br>**Password:** `apex` | GPS-assigned work order queue, repair state management, fresh completion photo upload, and AI surface verification. |

---

## 📸 Screenshots & Visual Walkthrough

### 1. Citizen Portal — Mobile-First Defect Reporting & AI Pre-Screen
Citizens can capture or drop photos, view real-time neural bounding box detection with severity estimation and confidence (~96%), and pin their GPS location.
![Citizen Portal](./screenshots/01_citizen_portal.png)

---

### 2. Autonomous Multi-Agent Swarm Validation
When a complaint is submitted, 4 parallel AI agents autonomously validate the report without human delay:
- 👁️ **Vision AI Agent**: Analyzes asphalt deformation and bounding box contours.
- 📍 **GIS Agent**: Resolves the pinned GPS location to the correct municipal officer and hub.
- 🛡️ **Planner Agent**: Checks duplicate reports and nearby incidents within 100 meters.
- ⚡ **Dispatcher Agent**: Assigns the respected Guntur contractor and computes the priority score.
![Multi-Agent Validation](./screenshots/02_multi_agent_validation.png)

---

### 3. Public Issue Tracking — Real-Time Lifecycle Stepper
Public citizens can look up any complaint by ID (e.g. `#PTH-1042`) or phone number to track its real-time 6-stage lifecycle progress:
Lifecycle stages: `Submitted`, `Under Review`, `Approved`, `Assigned`, `Repairing`, and `Completed`.
![Public Issue Tracker](./screenshots/03_public_issue_tracking.png)

---

### 4. Municipal Officer Login & Security Gate
Public citizens cannot enter the administrative or contractor dashboard without official credentials.
![Municipal Login](./screenshots/04_login_authentication.png)

---

### 5. Municipality Command Center — GIS Incident Matrix Map
Municipal engineers get a unified geographic overview of city-wide road defects with color-coded severity pins (🟢 Low, 🟡 Medium, 🔴 High, 💧 Waterlogging) and real-time KPI metrics.
![Municipality Command Center](./screenshots/05_municipality_command.png)

---

### 6. Incident Detail Triage, Duplicate Alert & Officer Audit Trail
Detailed complaint inspector displaying AI natural language reasoning, duplicate proximity warning, transparent 0–100 priority score calculation, contractor assignment, and full timestamped audit logs.
![Incident Detail Triage](./screenshots/06_incident_detail_triage.png)

---

### 7. Contractor Field Dispatch Hub — Active Work Orders
Authorized road contractors view assigned work orders with defect details, road location, and workflow actions (`Accept`, `Start Repair`, and `Upload Completion Photo`).
![Contractor Portal](./screenshots/07_contractor_portal.png)

---

### 8. AI Before / After Repair Verification & Surface Smoothness Rating
Side-by-side computer vision inspection comparing the original defect photo with the field completion photo, evaluating asphalt compaction and seam leveling to output `VERIFIED`.
![Repair Verification Modal](./screenshots/08_repair_verification.png)

---

## 🏛️ System Architecture

```text
Presentation: Citizen, Municipality, and Contractor dashboards
API:         Complaints, work orders, contractors, stats, geocoding, and AI routes
Services:    AI analysis, duplicate detection, priority scoring, maps, and verification
Data:        Typed domain entities backed by the local JSON database
Security:    Role-based access for public, municipality, and contractor workflows
```

---

## Quickstart

UrbanLens AI requires no external database installation or paid API setup for local development. It includes fallbacks for maps, geocoding, and AI-assisted analysis.

### 1. Clone the repository
```bash
git clone https://github.com/sada2006/UrbanLens_AI.git
cd UrbanLens
```

### 2. Install dependencies
```bash
npm install
```

### 3. Initialize database
```bash
npm run seed
```

### 4. Start local development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Environment Configuration (`.env.example`)

To connect external cloud services, copy `.env.example` to `.env.local` and add your keys:

```bash
cp .env.example .env.local
```

### Supported API Variables

| Variable | Provider | Purpose | Fallback when omitted |
| :--- | :--- | :--- | :--- |
| `GOOGLE_MAPS_API_KEY` | Google Cloud | Interactive map layers | OpenStreetMap Carto tiles |
| `GOOGLE_GEOCODING_API_KEY` | Google Maps | Coordinate to human address | OSM Nominatim & Local resolver |
| `GOOGLE_ROADS_API_KEY` | Google Maps | Snapping points to nearest road | Local geometric road matcher |
| `AI_API_KEY` | Vision API | High-volume remote neural vision | Built-in heuristic vision engine |
| `WEATHER_API_KEY` | Weather API | Precipitation drainage correlation | Open-Meteo API (free/open) |
| `DATABASE_URL` | PostgreSQL | Production relational database | Embedded JSON/SQLite storage |

---

## End-to-End Workflow

1. **Step 1 (Citizen)**: Open Citizen Portal, upload a road photograph, detect or pin the GPS location, and click **Submit Road Complaint**. Watch the four-agent validation identify the municipal officer and contractor. Receive Complaint ID `#PTH-XXXX`.
2. **Step 2 (Public Issue Tracking)**: Click **Public Issue Tracker** tab, search your Complaint ID, and see the live 6-stage lifecycle status stepper.
3. **Step 3 (Municipality Login & Triage)**: Switch to Municipality Hub. Authenticate with `officer@gunturmunicipal.gov.in` / `admin` (or click *Autofill*). Inspect the GPS-resolved officer, hub, priority score, and automatically assigned contractor.
4. **Step 4 (Contractor Execution)**: Switch to Contractor Hub. Authenticate with `contractor@gunturroadcare.in` / `apex`. Open the assigned work order, click **Start Repair**, upload a fresh clean road-surface photo, and click **Run AI Verification**.
5. **Step 5 (AI Verification & Closure)**: Observe side-by-side Before/After verification showing **VERIFIED** status (96/100 smoothness score).
6. **Step 6 (Citizen Verification)**: Return to the Public Citizen Portal and open *Public Issue Tracker* to see **Completed & Verified**.

---

## 🎨 Design Philosophy: Minimal Neo-Brutalist

- **Crisp High-Contrast Typography**: Inter & JetBrains Mono
- **Solid Borders & Flat Offsets**: 2px/3px black borders with brutalist drop shadows (`box-shadow: 4px 4px 0px #111`)
- **Restrained Civic Palette**: Clean white/off-white canvas with semantic Green (Success), Amber (Warning), Crimson (Critical), and Electric Blue (Waterlogging).
- **No Overengineered Gimmicks**: Zero unnecessary microservices, blockchain, or distracting sci-fi animations.

---

## License

MIT License. Copyright 2026 UrbanLens AI Team.
