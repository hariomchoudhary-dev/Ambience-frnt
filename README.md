# Ambiance — Frontend (`Ambience-frnt`)

> **Protecting What Matters Most** — Client-side SPA for India-centric pharmaceutical & cold-chain climate governance, Digital Twin tracking, address-based warehouse matching, and real-time thermal excursion monitoring.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-CDN-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-Telemetry-FF6384?style=flat-square&logo=chartdotjs&logoColor=white)
![Region](https://img.shields.io/badge/Region-India_Corridors-10B981?style=flat-square)

![Ambiance Frontend Showcase](./assets/ambiance-frontend-banner.jpg)

---

## 🌟 Overview

The **Ambiance Frontend** is a zero-build, enterprise-grade Single Page Application (SPA) designed for managing temperature-sensitive shipments—including vaccines, monoclonal antibodies, insulin cartridges, biologics, fresh perishables, and precision semiconductor optics—across India's pharmaceutical and logistics corridors.

It operates seamlessly in **two modes**:
1. **Live Python API Mode**: Automatically detects `/api/status` and syncs live telemetry, bookings, SAP audit logs, and SQLite state with [`Ambience-bknd`](https://github.com/hariomchoudhary-dev/Ambience-bknd).
2. **Client Prototype Mode (Offline / Standalone)**: Automatically initializes with a pre-seeded India-centric dataset (`fallbackState`) and in-memory Haversine + climate matching logic when opened directly or hosted statically without a backend.

---

## 📂 Project Structure

```text
frontend/
├── assets/
│   └── ambiance-frontend-banner.jpg   # UI & telemetry visual showcase banner
├── index.html                         # Complete 7-tab SPA layout (Tailwind CSS + Lucide + Chart.js)
├── app.js                             # State management, API client, India geocoder, charts & simulators
├── styles.css                         # Custom styling, status badges, dark-slate scrollbars & print CSS
├── .gitignore                         # Ignores OS/editor artifacts & node_modules
└── README.md                          # Repository documentation
```

---

## 🧭 Key Features & UI Modules

| Tab | Module | Capabilities & Key Points |
| :--- | :--- | :--- |
| **Tab 1** | **12-Step Architecture** | Interactive switcher for **Diagrams 1 to 6** (System Stack, Data Flow Diagram, Sensor-to-Alert Pipeline, SAP OData Handshake, Database ERD, and Batch Status Lifecycle). |
| **Tab 2** | **Batches & Digital Twins** | Status filtering (`All`, `Registered`, `Booked`, `In transit`, `In storage`, `At risk`, `Delivered`), modal Digital Twin inspection, and one-click lifecycle stage transitions. |
| **Tab 3** | **AI Storage Specs (Steps 1–3)** | Automated climate threshold prediction (WHO PQS, CDSCO GDP, IP 2022, SEMI E78) + animated 6-step **SAP S/4HANA OData** batch registration handshake. |
| **Tab 4** | **Warehouse Matching (Steps 4–6)** | **India Address-Based Allocation**: Healthcare hub presets + Custom City, 6-digit PIN Code (`11xxxx`–`85xxxx`), or GPS coordinates (`lat, lon`). Ranks 8 Indian metro cold hubs by Haversine distance, transit corridor, and climate match, then reserves an **SAP EWM** bin. |
| **Tab 5** | **IoT Telemetry & Risk (Steps 7–11)** | Live **Chart.js** time-series graph (Temperature, Safe Limits, Humidity), **"Memory of Every Mile"** cumulative heat exposure (`°C·min`) & Arrhenius **MKT** monitor, interactive spike/recovery simulator, and Auto Stream toggle. |
| **Tab 6** | **SAP BTP & S/4HANA (Diag 4)** | Live OData v4 payload/response console for `/API_BATCH_SRV/Batch` and `/API_EWM_BIN_SRV/StorageBinReservation`. |
| **Tab 7** | **Compliance Report (Step 12)** | Printable Good Distribution Practice (GDP) & FDA 21 CFR Part 11 release certificate with SHA-256 tamper-proof custody logs and Qualified Person (QP) sign-off. |

---

## 🏗️ Frontend Architecture & Mode Switching

```mermaid
flowchart LR
    A[Browser loads index.html] --> B[app.js initializes]
    B --> C{GET /api/status}
    C -- HTTP 200 OK --> D[Live Python API Mode]
    C -- Offline / 404 --> E[Client Prototype Mode]
    D --> F[Sync Batches, Vendors, Alerts & Telemetry via REST]
    E --> G[Load Pre-Seeded India Dataset & In-Memory Matching]
    F --> H[Render 7-Tab UI + Chart.js + Geolocation Engine]
    G --> H
```

---

## 🇮🇳 India Geolocation & Custom Location Engine

Built into `app.js` (`resolveClientCoordinates()`), Tab 4 supports:
- **Healthcare & Pharma Hub Presets**: AIIMS New Delhi, Tata Memorial Mumbai, Apollo Chennai, Manipal Bengaluru, Yashoda Hyderabad, Medanta Gurugram, Ruby Hall Pune, Zydus Ahmedabad, Nagpur MIHAN, Kolkata, Jaipur, Indore, Baddi, Kochi, and Visakhapatnam.
- **Custom City & Industrial Zone Lookup (`INDIA_GEO_COORDS`)**: Resolves 55+ Indian cities, hospitals, and pharma SEZs (e.g., *Genome Valley*, *Chakan MIDC*, *Pithampur*, *Sriperumbudur*, *Baddi*, *Hoskote*).
- **6-Digit Indian Postal PIN Routing**: Maps postal prefixes (`11xxxx` Delhi NCR up to `85xxxx` East India) to regional coordinates.
- **Direct GPS Input**: Accepts `lat, lon` strings within India bounds (e.g., `22.57, 88.36`).
- **Radius Filtering**: Filter hubs by `< 50 km`, `< 250 km`, `< 600 km`, or `All India Network`.

---

## 🚀 Quick Start

### Option 1: Standalone Static Mode (Zero Dependencies)
Simply open `index.html` in any modern browser or serve with any static server:
```bash
# Example using Python static server
python -m http.server 3000
```
Then visit `http://localhost:3000`. It will automatically run in **Client Prototype Mode**.

### Option 2: Full-Stack Mode (With `Ambience-bknd`)
1. Run the Python backend from [`Ambience-bknd`](https://github.com/hariomchoudhary-dev/Ambience-bknd) (which serves `frontend/` on `http://localhost:8000` by default).
2. Or, if hosting frontend and backend on **separate domains** (e.g., Vercel/GitHub Pages + Render), update the relative `fetch("/api/...")` calls in `app.js` to point to your deployed backend base URL.

---

## 🛠️ Tech Stack

- **Markup & Layout:** HTML5 + Tailwind CSS (CDN)
- **Scripting:** Vanilla JavaScript (ES6+, async/await, Fetch API)
- **Data Visualization:** Chart.js
- **Icons & Typography:** Lucide Icons, `Plus Jakarta Sans`, `JetBrains Mono`

---

*Ambiance — Protecting What Matters Most.*
