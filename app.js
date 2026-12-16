/**
 * AMBIANCE - Intelligent Cold-Chain & Climate Governance Platform
 * Reference Prototype Client Application
 * Maps directly to PPT System Architecture, DFD, Pipeline, SAP Integration, ERD & Lifecycle.
 */

// Runtime Environment Config (populated from .env via /env.js or standalone env.js)
const ENV_CONFIG = Object.freeze({
  API_BASE_URL: ((window.__AMBIANCE_ENV__ && window.__AMBIANCE_ENV__.API_BASE_URL) || "").replace(/\/+$/, ""),
  API_PREFIX: ((window.__AMBIANCE_ENV__ && window.__AMBIANCE_ENV__.API_PREFIX) || "/api").replace(/\/+$/, ""),
  APP_ENV: (window.__AMBIANCE_ENV__ && window.__AMBIANCE_ENV__.APP_ENV) || "standalone",
  QP_ROLE_LABEL: (window.__AMBIANCE_ENV__ && window.__AMBIANCE_ENV__.QP_ROLE_LABEL) || "Certified Qualified Person (QP) / S/4HANA Quality Lead",
  DEFAULT_BATCH_ID: (window.__AMBIANCE_ENV__ && window.__AMBIANCE_ENV__.DEFAULT_BATCH_ID) || "BAT-IN-VAX01",
  DEFAULT_COMPANY_ID: (window.__AMBIANCE_ENV__ && window.__AMBIANCE_ENV__.DEFAULT_COMPANY_ID) || "CMP-IN-101"
});

function apiUrl(endpoint) {
  const cleanPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${ENV_CONFIG.API_BASE_URL}${ENV_CONFIG.API_PREFIX}${cleanPath}`;
}

// Application Global State
const state = {
  isLiveApi: false,
  activeTab: "tab-overview",
  currentCompany: ENV_CONFIG.DEFAULT_COMPANY_ID,
  batches: [],
  selectedBatchId: ENV_CONFIG.DEFAULT_BATCH_ID,
  vendors: [],
  bookings: [],
  alerts: [],
  sapAuditLogs: [],
  telemetryChart: null,
  autoStreamInterval: null,
  currentDiagram: 1,
};

// Fallback seed state for standalone browser execution (file:/// protocol or offline mode)
const fallbackState = {
  batches: [
    {
      batch_id: "BAT-IN-VAX01",
      company_id: "CMP-IN-101",
      company_name: "Bharat BioTherapeutics Ltd (Hyderabad)",
      name: "Covaxin-Adjuvanted Bivalent Inactivated Vaccine",
      quantity: 50000,
      unit: "vials",
      mfg_date: "2026-11-14",
      storage_spec: {
        temp_min: 2.0,
        temp_max: 8.0,
        humidity_min: 40.0,
        humidity_max: 65.0,
        light_max_lux: 80,
        pressure_min_kpa: 85.0,
        pressure_max_kpa: 115.0,
        mkt_threshold: 8.0,
        standards_ref: "CDSCO Good Distribution Practices, WHO PQS E003, IP 2022",
        digital_twin_id: "DT-COV-HYD01"
      },
      status: "In transit",
      previous_status: "Booked",
      sap_batch_id: "SAP-BCH-IN-7011",
      origin_address: "Bharat Bio Plant, Genome Valley, Hyderabad",
      destination_address: "AIIMS New Delhi, Ansari Nagar, New Delhi 110029",
      current_location: "Reefer Freight NH-44: Nagpur-Bhopal Transit Leg",
      created_at: new Date(Date.now() - 48 * 3600 * 1000).toISOString()
    },
    {
      batch_id: "BAT-IN-MAB02",
      company_id: "CMP-IN-102",
      company_name: "Serovax LifeSciences Pvt Ltd (Pune)",
      name: "Trastuzumab Bio-Similar Monoclonal Antibody",
      quantity: 15000,
      unit: "units",
      mfg_date: "2026-11-08",
      storage_spec: {
        temp_min: 2.0,
        temp_max: 8.0,
        humidity_min: 35.0,
        humidity_max: 60.0,
        light_max_lux: 50,
        pressure_min_kpa: 90.0,
        pressure_max_kpa: 110.0,
        mkt_threshold: 8.0,
        standards_ref: "CDSCO Biosimilar Guidelines, Schedule M, USP <1150>",
        digital_twin_id: "DT-TRAST-PUN02"
      },
      status: "At risk",
      previous_status: "In storage",
      sap_batch_id: "SAP-BCH-IN-7012",
      origin_address: "Hadapsar BioPlant, Pune",
      destination_address: "Tata Memorial Hospital, Parel, Mumbai 400012",
      current_location: "Chakan BioPark Vault Bay 4 (Heat Excursion Logged)",
      created_at: new Date(Date.now() - 36 * 3600 * 1000).toISOString()
    },
    {
      batch_id: "BAT-IN-INS03",
      company_id: "CMP-IN-103",
      company_name: "Biocrest Integrated Pharma (Bengaluru)",
      name: "Recombinant Human Glargine Insulin Cartridges",
      quantity: 30000,
      unit: "cartridges",
      mfg_date: "2026-11-16",
      storage_spec: {
        temp_min: 2.0,
        temp_max: 8.0,
        humidity_min: 40.0,
        humidity_max: 65.0,
        light_max_lux: 100,
        pressure_min_kpa: 88.0,
        pressure_max_kpa: 112.0,
        mkt_threshold: 8.0,
        standards_ref: "Indian Pharmacopoeia (IP 2022), CDSCO Cold-Chain Norms",
        digital_twin_id: "DT-INS-BLR03"
      },
      status: "In storage",
      previous_status: "Booked",
      sap_batch_id: "SAP-BCH-IN-7013",
      origin_address: "Biocrest Park, Electronic City, Bengaluru",
      destination_address: "Apollo Hospitals, Greams Road, Chennai 600006",
      current_location: "Hoskote Bio-Corridor Cold Chamber #2",
      created_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    },
    {
      batch_id: "BAT-IN-SEMI04",
      company_id: "CMP-IN-103",
      company_name: "Biocrest Integrated Pharma (Bengaluru)",
      name: "Precision Micro-Optic Optical Bio-Sensors",
      quantity: 2000,
      unit: "wafers",
      mfg_date: "2026-10-31",
      storage_spec: {
        temp_min: 18.0,
        temp_max: 22.0,
        humidity_min: 30.0,
        humidity_max: 40.0,
        light_max_lux: 30,
        pressure_min_kpa: 98.0,
        pressure_max_kpa: 104.0,
        mkt_threshold: 23.0,
        standards_ref: "SEMI E78 Cleanroom Standards, ISO 14644-1",
        digital_twin_id: "DT-SENS-3NM"
      },
      status: "Delivered",
      previous_status: "In transit",
      sap_batch_id: "SAP-BCH-IN-7014",
      origin_address: "Whitefield Cleanroom Lab, Bengaluru",
      destination_address: "IIT Madras Research Park Cleanroom, Chennai",
      current_location: "Delivered at Client Receiving Cleanroom Dock",
      created_at: new Date(Date.now() - 120 * 3600 * 1000).toISOString()
    }
  ],
  vendors: [
    {
      vendor_id: "VND-IN-HYD-01",
      name: "Snowman Cold Logistics — Hyderabad Genome Valley Hub",
      location: "Plot 22, Genome Valley Phase-II, Shameerpet, Hyderabad, Telangana 500078",
      city: "Hyderabad",
      state: "Telangana",
      lat: 17.6520,
      lon: 78.5830,
      capacity: 3800,
      sap_partner_id: "BP-IN-HYD-500081",
      climate_specs: {
        temp_range: "-80°C to +25°C",
        humidity_control: true,
        certifications: ["CDSCO GDP", "WHO GDP Annex 5", "ISO 9001:2015"],
        backup_generators: "Dual 1500 kVA Cummins Diesel Generators + UPS"
      },
      readiness_score: 99.2,
      available_slots: 520,
      rate_per_day_inr: 3800.0
    },
    {
      vendor_id: "VND-IN-BLR-02",
      name: "Coldman Logistics — Bengaluru Hoskote Bio-Corridor",
      location: "KIADB Industrial Area, Hoskote, Bengaluru, Karnataka 562114",
      city: "Bengaluru",
      state: "Karnataka",
      lat: 13.0699,
      lon: 77.7980,
      capacity: 2900,
      sap_partner_id: "BP-IN-BLR-560066",
      climate_specs: {
        temp_range: "2°C to 8°C & 15°C to 25°C",
        humidity_control: true,
        certifications: ["CDSCO GDP", "US FDA 21 CFR Part 211", "IATA CEIV Pharma"],
        backup_generators: "Triple Redundant Grid + 1000 kVA Backup"
      },
      readiness_score: 98.9,
      available_slots: 340,
      rate_per_day_inr: 3600.0
    },
    {
      vendor_id: "VND-IN-BOM-03",
      name: "TCI Cold Chain Mega-Depot — Navi Mumbai (JNPT Gateway)",
      location: "Plot 14, MIDC Taloja, Navi Mumbai, Maharashtra 410208",
      city: "Mumbai",
      state: "Maharashtra",
      lat: 19.0430,
      lon: 73.1040,
      capacity: 5200,
      sap_partner_id: "BP-IN-BOM-400705",
      climate_specs: {
        temp_range: "-25°C to +8°C",
        humidity_control: true,
        certifications: ["CDSCO GDP", "WHO GDP", "EU GMP Annex 11"],
        backup_generators: "Dedicated 2000 kVA Substation + Battery BESS"
      },
      readiness_score: 98.4,
      available_slots: 680,
      rate_per_day_inr: 4200.0
    },
    {
      vendor_id: "VND-IN-DEL-04",
      name: "Blue Dart Apex Cold Hub — IGI Airport Air Cargo Complex",
      location: "Air Cargo Terminal 2, IGI Airport, New Delhi, Delhi 110037",
      city: "Delhi NCR",
      state: "Delhi",
      lat: 28.5562,
      lon: 77.1000,
      capacity: 2400,
      sap_partner_id: "BP-IN-DEL-110037",
      climate_specs: {
        temp_range: "-20°C to +25°C",
        humidity_control: true,
        certifications: ["IATA CEIV Pharma", "CDSCO GDP", "NCCD Accredited"],
        backup_generators: "Airport High-Priority Dedicated Feeder Line"
      },
      readiness_score: 99.5,
      available_slots: 280,
      rate_per_day_inr: 4600.0
    },
    {
      vendor_id: "VND-IN-PUN-05",
      name: "Mahindra Cold Logistics — Chakan BioPharma Park",
      location: "Phase 2, Chakan MIDC, Pune, Maharashtra 410501",
      city: "Pune",
      state: "Maharashtra",
      lat: 18.7606,
      lon: 73.8567,
      capacity: 3200,
      sap_partner_id: "BP-IN-PUN-410501",
      climate_specs: {
        temp_range: "2°C to 8°C & 15°C to 25°C",
        humidity_control: true,
        certifications: ["CDSCO GDP", "WHO PQS Certified", "ISO 13485"],
        backup_generators: "Dual Caterpillar Diesel Generators"
      },
      readiness_score: 98.7,
      available_slots: 410,
      rate_per_day_inr: 3400.0
    },
    {
      vendor_id: "VND-IN-AMD-06",
      name: "Gati Kausar Climate Solutions — Changodar Logistics Hub",
      location: "Sarkhej-Bavla Highway, Changodar, Ahmedabad, Gujarat 382213",
      city: "Ahmedabad",
      state: "Gujarat",
      lat: 22.9200,
      lon: 72.4400,
      capacity: 2600,
      sap_partner_id: "BP-IN-AMD-382213",
      climate_specs: {
        temp_range: "2°C to 8°C & 15°C to 25°C",
        humidity_control: true,
        certifications: ["CDSCO GDP", "Indian Pharmacopoeia IP Compliance"],
        backup_generators: "Solar Microgrid + 800 kVA Generator"
      },
      readiness_score: 97.8,
      available_slots: 390,
      rate_per_day_inr: 3200.0
    },
    {
      vendor_id: "VND-IN-MAA-07",
      name: "Apollo Cold Chain Nexus — Sriperumbudur Corridor",
      location: "SIPCOT Industrial Park, Sriperumbudur, Chennai, Tamil Nadu 602105",
      city: "Chennai",
      state: "Tamil Nadu",
      lat: 12.9800,
      lon: 79.9400,
      capacity: 2500,
      sap_partner_id: "BP-IN-MAA-600027",
      climate_specs: {
        temp_range: "0.5°C to 8°C & 15°C to 25°C",
        humidity_control: true,
        certifications: ["CDSCO GDP", "APEDA Approved Cold Chain"],
        backup_generators: "Dual 1000 kVA Generators with 48h Fuel Reserve"
      },
      readiness_score: 98.1,
      available_slots: 310,
      rate_per_day_inr: 3500.0
    },
    {
      vendor_id: "VND-IN-NAG-08",
      name: "Central India Multi-Modal Cold Hub — MIHAN SEZ",
      location: "MIHAN Special Economic Zone, Nagpur, Maharashtra 441108",
      city: "Nagpur",
      state: "Maharashtra",
      lat: 21.0500,
      lon: 79.0500,
      capacity: 4200,
      sap_partner_id: "BP-IN-NAG-441108",
      climate_specs: {
        temp_range: "2°C to 8°C & 15°C to 25°C",
        humidity_control: true,
        certifications: ["National Centre for Cold-chain Dev (NCCD)", "CDSCO GDP"],
        backup_generators: "Dedicated SEZ Power Grid + Dual Backup"
      },
      readiness_score: 99.0,
      available_slots: 640,
      rate_per_day_inr: 3000.0
    }
  ],
  bookings: [
    {
      booking_id: "BKG-IN-501",
      batch_id: "BAT-IN-VAX01",
      product_name: "Covaxin Inactivated Vaccine",
      vendor_id: "VND-IN-DEL-04",
      vendor_name: "Blue Dart Apex Cold Hub — IGI Airport, New Delhi",
      sap_ewm_bin: "EWM-BIN-DEL-T2-B08",
      sap_partner_id: "BP-IN-DEL-110037",
      distance_km: 12.5,
      status: "CONFIRMED"
    },
    {
      booking_id: "BKG-IN-502",
      batch_id: "BAT-IN-MAB02",
      product_name: "Trastuzumab Biosimilar MAb",
      vendor_id: "VND-IN-PUN-05",
      vendor_name: "Mahindra Cold Logistics — Chakan BioPark, Pune",
      sap_ewm_bin: "EWM-BIN-PUN-C04-R01",
      sap_partner_id: "BP-IN-PUN-410501",
      distance_km: 34.2,
      status: "ACTIVE"
    }
  ],
  alerts: [
    {
      alert_id: "ALT-IN-901",
      batch_id: "BAT-IN-MAB02",
      product_name: "Trastuzumab Biosimilar MAb",
      severity: "CRITICAL",
      action: "Initiate auxiliary chiller on Chakan Bay 4; verify secondary insulation; divert batch to standby Cold Vault B if temp does not drop below 7.5°C within 15 mins.",
      reason: "Temperature exceeded CDSCO/USP upper limit (9.3°C vs 8.0°C max). Cumulative exposure: 38.4 °C·min. Memory of Every Mile triggered.",
      status: "ACTIVE",
      created_at: new Date(Date.now() - 40 * 60 * 1000).toISOString()
    }
  ],
  sapAuditLogs: [
    {
      timestamp: new Date().toISOString(),
      service: "SAP_BTP_INTEGRATION_SUITE",
      endpoint: "/sap/opu/odata/sap/API_BATCH_SRV/Batch",
      method: "POST",
      status_code: 201,
      payload: { Batch: "BAT-IN-VAX01", Material: "MAT-COVAXIN-01" },
      response: { d: { Batch: "SAP-BCH-IN-7011", Status: "CONFIRMED" } }
    },
    {
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      service: "SAP_S4HANA_EWM",
      endpoint: "/sap/opu/odata/sap/API_EWM_BIN_SRV/StorageBinReservation",
      method: "POST",
      status_code: 200,
      payload: { Batch: "BAT-IN-VAX01", VendorBP: "BP-IN-DEL-110037" },
      response: { d: { AssignedStorageBin: "EWM-BIN-DEL-T2-B08", Status: "RESERVED" } }
    }
  ]
};

// Initial startup
document.addEventListener("DOMContentLoaded", async () => {
  await checkApiHealth();
  await loadInitialData();
  showDiagram(1);
  triggerAiAnalysisPreview();
  setupTelemetryChart();
  renderBatches();
  renderAlerts();
  renderBookings();
  populateBatchSelectDropdowns();
  loadBatchTelemetryData();
  loadSapAuditLogs();
});

// Check if running against live Python REST API
async function checkApiHealth() {
  try {
    const res = await fetch(apiUrl("/status"), { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      state.isLiveApi = true;
      document.getElementById("conn-text").innerText = "Live Python API Connected";
      document.getElementById("conn-badge").className = "flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-900/40 text-emerald-300 border border-emerald-600/60";
      return true;
    }
  } catch (err) {
    // running in local file fallback mode
  }
  state.isLiveApi = false;
  document.getElementById("conn-text").innerText = "Client Prototype Mode";
  document.getElementById("conn-badge").className = "flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-blue-900/40 text-blue-300 border border-blue-600/60";
  return false;
}

// Load initial batches & vendors
async function loadInitialData() {
  if (state.isLiveApi) {
    try {
      const [bRes, vRes, aRes, bkRes] = await Promise.all([
        fetch(apiUrl("/products")),
        fetch(apiUrl("/vendors")),
        fetch(apiUrl("/alerts")),
        fetch(apiUrl("/bookings"))
      ]);
      if (bRes.ok) state.batches = await bRes.json();
      if (vRes.ok) state.vendors = await vRes.json();
      if (aRes.ok) state.alerts = await aRes.json();
      if (bkRes.ok) state.bookings = await bkRes.json();
    } catch (e) {
      console.warn("Failed fetching from API, falling back to local dataset", e);
      state.batches = [...fallbackState.batches];
      state.vendors = [...fallbackState.vendors];
      state.alerts = [...fallbackState.alerts];
      state.bookings = [...fallbackState.bookings];
    }
  } else {
    state.batches = [...fallbackState.batches];
    state.vendors = [...fallbackState.vendors];
    state.alerts = [...fallbackState.alerts];
    state.bookings = [...fallbackState.bookings];
  }
  updateTopCounters();
}

function updateTopCounters() {
  const atRiskCount = state.batches.filter(b => b.status === "At risk").length;
  document.getElementById("stat-total-batches").innerText = state.batches.length;
  document.getElementById("badge-total-batches").innerText = state.batches.length;
  document.getElementById("stat-at-risk").innerText = atRiskCount;
  
  const atRiskBadge = document.getElementById("badge-at-risk");
  if (atRiskCount > 0) {
    atRiskBadge.innerText = `${atRiskCount} At Risk`;
    atRiskBadge.classList.remove("hidden");
  } else {
    atRiskBadge.classList.add("hidden");
  }

  const activeAlerts = state.alerts.filter(a => a.status === "ACTIVE").length;
  const alertCountBadge = document.getElementById("alerts-count-badge");
  if (alertCountBadge) {
    alertCountBadge.innerText = `${activeAlerts} Active Alert${activeAlerts !== 1 ? 's' : ''}`;
    alertCountBadge.className = activeAlerts > 0 
      ? "px-2.5 py-1 rounded-full text-xs font-bold bg-rose-950 text-rose-400 border border-rose-800"
      : "px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-950 text-emerald-400 border border-emerald-800";
  }
}

// Tab Switching
function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll(".tab-pane").forEach(el => el.classList.add("hidden"));
  document.querySelectorAll(".nav-tab").forEach(el => el.classList.remove("active"));

  const targetPane = document.getElementById(tabId);
  const targetNav = document.getElementById(`nav-${tabId}`);
  if (targetPane) targetPane.classList.remove("hidden");
  if (targetNav) targetNav.classList.add("active");

  lucide.createIcons();

  if (tabId === "tab-monitoring") {
    setTimeout(() => {
      if (state.telemetryChart) state.telemetryChart.resize();
      loadBatchTelemetryData();
    }, 100);
  } else if (tabId === "tab-vendors") {
    runVendorMatching();
  } else if (tabId === "tab-report") {
    generateFinalReport();
  } else if (tabId === "tab-sap") {
    loadSapAuditLogs();
  }
}

// Populate select dropdowns
function populateBatchSelectDropdowns() {
  const selects = [
    document.getElementById("vendor-batch-select"),
    document.getElementById("telemetry-batch-select"),
    document.getElementById("report-batch-select")
  ];

  selects.forEach(sel => {
    if (!sel) return;
    sel.innerHTML = "";
    state.batches.forEach(b => {
      const opt = document.createElement("option");
      opt.value = b.batch_id;
      opt.innerText = `${b.batch_id} — ${b.name.substring(0, 32)} (${b.status})`;
      if (b.batch_id === state.selectedBatchId) opt.selected = true;
      sel.appendChild(opt);
    });
  });
}

// =============================================================================
// DIAGRAM EXPLORER (DIAGRAMS 1 TO 6)
// =============================================================================
function showDiagram(num) {
  state.currentDiagram = num;
  document.querySelectorAll(".diag-btn").forEach((btn, idx) => {
    btn.classList.toggle("active", idx + 1 === num);
  });

  const view = document.getElementById("diagram-view");
  if (!view) return;

  if (num === 1) {
    view.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between pb-2 border-b border-slate-800">
          <span class="text-xs font-mono font-bold text-emerald-400">DIAGRAM 1 · SYSTEM ARCHITECTURE</span>
          <span class="text-xs text-slate-400">End-to-End Enterprise Stack</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <!-- Presentation -->
          <div class="p-4 rounded-xl bg-slate-900 border border-emerald-900/50 space-y-2">
            <div class="font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-1.5">
              <i data-lucide="layout" class="w-4 h-4"></i>
              <span>Presentation</span>
            </div>
            <div class="text-white font-semibold">React Web App</div>
            <ul class="text-[11px] text-slate-400 space-y-1 list-disc list-inside">
              <li>Company Dashboard</li>
              <li>Vendor Booking Engine</li>
              <li>Instant Alert Stream</li>
              <li>GDP Audit Reports</li>
            </ul>
          </div>

          <!-- Application -->
          <div class="p-4 rounded-xl bg-slate-900 border border-blue-900/50 space-y-2">
            <div class="font-bold text-blue-400 uppercase tracking-wider flex items-center space-x-1.5">
              <i data-lucide="server" class="w-4 h-4"></i>
              <span>Application</span>
            </div>
            <div class="text-white font-semibold">Node.js / Python REST API</div>
            <ul class="text-[11px] text-slate-400 space-y-1 list-disc list-inside">
              <li>Accounts & Bookings</li>
              <li>Python AI/ML Services</li>
              <li>Storage Analysis Engine</li>
              <li>Risk & MKT Scoring</li>
            </ul>
          </div>

          <!-- Data & IoT -->
          <div class="p-4 rounded-xl bg-slate-900 border border-indigo-900/50 space-y-2">
            <div class="font-bold text-indigo-400 uppercase tracking-wider flex items-center space-x-1.5">
              <i data-lucide="database" class="w-4 h-4"></i>
              <span>Data & IoT</span>
            </div>
            <div class="text-white font-semibold">PostgreSQL & Telemetry</div>
            <ul class="text-[11px] text-slate-400 space-y-1 list-disc list-inside">
              <li>Relational Data Store</li>
              <li>Time-Series Readings</li>
              <li>Sensor Gateway (MQTT/HTTPS)</li>
              <li>OAuth 2.0 & TLS Security</li>
            </ul>
          </div>

          <!-- SAP Systems -->
          <div class="p-4 rounded-xl bg-slate-900 border border-sky-900/50 space-y-2">
            <div class="font-bold text-sky-400 uppercase tracking-wider flex items-center space-x-1.5">
              <i data-lucide="network" class="w-4 h-4"></i>
              <span>SAP Integration</span>
            </div>
            <div class="text-white font-semibold">SAP BTP & S/4HANA</div>
            <ul class="text-[11px] text-slate-400 space-y-1 list-disc list-inside">
              <li>Integration Suite (OData)</li>
              <li>IDoc, BAPI & RFC</li>
              <li>Batch Management & EWM</li>
              <li>Business Partner Master Data</li>
            </ul>
          </div>
        </div>
      </div>
    `;
  } else if (num === 2) {
    view.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between pb-2 border-b border-slate-800">
          <span class="text-xs font-mono font-bold text-emerald-400">DIAGRAM 2 · DATA FLOW DIAGRAM (DFD)</span>
          <span class="text-xs text-slate-400">Entities & Data Stores (D1, D2, D3)</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div class="p-3.5 rounded-lg bg-slate-900 border border-slate-700">
            <span class="font-mono text-emerald-400 font-bold">Flow 1</span>
            <h4 class="text-white font-semibold mt-1">Register & Analyse Storage</h4>
            <p class="text-[11px] text-slate-400 mt-1">Company inputs product details → AI derives storage specs → Saves to <strong>D1: Product & Booking DB</strong>.</p>
          </div>
          <div class="p-3.5 rounded-lg bg-slate-900 border border-slate-700">
            <span class="font-mono text-blue-400 font-bold">Flow 2</span>
            <h4 class="text-white font-semibold mt-1">Match, Check & Book Vendor</h4>
            <p class="text-[11px] text-slate-400 mt-1">Evaluates capacity & vendor specs against <strong>SAP S/4HANA</strong> → Confirms locked booking.</p>
          </div>
          <div class="p-3.5 rounded-lg bg-slate-900 border border-slate-700">
            <span class="font-mono text-indigo-400 font-bold">Flow 3</span>
            <h4 class="text-white font-semibold mt-1">Monitor & Score Risk</h4>
            <p class="text-[11px] text-slate-400 mt-1">IoT sensors stream telemetry → <strong>D2: Sensor Readings</strong> → AI computes cumulative exposure history.</p>
          </div>
          <div class="p-3.5 rounded-lg bg-slate-900 border border-slate-700">
            <span class="font-mono text-amber-400 font-bold">Flow 4</span>
            <h4 class="text-white font-semibold mt-1">Alert & Report</h4>
            <p class="text-[11px] text-slate-400 mt-1">Excursions fire instant alerts and prescriptive fixes → Archived in <strong>D3: Alerts & Reports</strong>.</p>
          </div>
        </div>
      </div>
    `;
  } else if (num === 3) {
    view.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between pb-2 border-b border-slate-800">
          <span class="text-xs font-mono font-bold text-emerald-400">DIAGRAM 3 · SENSOR-TO-ALERT PIPELINE</span>
          <span class="text-xs text-amber-400 font-medium">Rule: Cumulative exposure history is remembered, not reset at each reading</span>
        </div>
        <div class="flex flex-col lg:flex-row items-center justify-between gap-2 text-xs">
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800 text-center w-full">
            <div class="font-bold text-emerald-400">IoT Sensor</div>
            <p class="text-[11px] text-slate-400 mt-0.5">Temp, humidity, light, pressure</p>
          </div>
          <div class="text-slate-600 font-bold">→</div>
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800 text-center w-full">
            <div class="font-bold text-teal-400">MQTT/HTTPS Gateway</div>
            <p class="text-[11px] text-slate-400 mt-0.5">Validates & forwards telemetry</p>
          </div>
          <div class="text-slate-600 font-bold">→</div>
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800 text-center w-full">
            <div class="font-bold text-blue-400">Time-Series Store</div>
            <p class="text-[11px] text-slate-400 mt-0.5">Timestamped high-res records</p>
          </div>
          <div class="text-slate-600 font-bold">→</div>
          <div class="p-3 rounded-lg bg-slate-900 border border-indigo-700 text-center w-full bg-indigo-950/20">
            <div class="font-bold text-indigo-300">AI Risk Model</div>
            <p class="text-[11px] text-slate-400 mt-0.5">Compares readings with cumulative history</p>
          </div>
          <div class="text-slate-600 font-bold">→</div>
          <div class="p-3 rounded-lg bg-slate-900 border border-amber-700 text-center w-full bg-amber-950/20">
            <div class="font-bold text-amber-300">Alert Engine</div>
            <p class="text-[11px] text-slate-400 mt-0.5">Notifies users instantly</p>
          </div>
          <div class="text-slate-600 font-bold">→</div>
          <div class="p-3 rounded-lg bg-slate-900 border border-rose-700 text-center w-full bg-rose-950/20">
            <div class="font-bold text-rose-300">Corrective Action</div>
            <p class="text-[11px] text-slate-400 mt-0.5">Recommends damage prevention</p>
          </div>
        </div>
      </div>
    `;
  } else if (num === 4) {
    view.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between pb-2 border-b border-slate-800">
          <span class="text-xs font-mono font-bold text-emerald-400">DIAGRAM 4 · SAP INTEGRATION: REGISTER A BATCH</span>
          <span class="text-xs text-blue-400 font-medium">6-Step Handshake: React App ↔ Backend API ↔ SAP BTP ↔ S/4HANA</span>
        </div>
        <div class="space-y-2 text-xs">
          <div class="flex items-center space-x-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span class="font-mono text-emerald-400 font-bold">1</span>
            <span class="text-white font-semibold w-32">Register Batch:</span>
            <span class="text-slate-400">Company submits product details & quantity from React Web App</span>
          </div>
          <div class="flex items-center space-x-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span class="font-mono text-blue-400 font-bold">2</span>
            <span class="text-white font-semibold w-32">Create Batch (OData):</span>
            <span class="text-slate-400">Backend API invokes SAP Integration Suite OData service <code class="text-blue-300">API_BATCH_SRV/Batch</code></span>
          </div>
          <div class="flex items-center space-x-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span class="font-mono text-indigo-400 font-bold">3</span>
            <span class="text-white font-semibold w-32">Map & Post:</span>
            <span class="text-slate-400">SAP BTP transforms payload into S/4HANA BAPI (<code class="text-indigo-300">BAPI_BATCH_CREATE</code> / IDoc)</span>
          </div>
          <div class="flex items-center space-x-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span class="font-mono text-purple-400 font-bold">4</span>
            <span class="text-white font-semibold w-32">Batch Confirmed:</span>
            <span class="text-slate-400">SAP S/4HANA generates master batch record and material document reference</span>
          </div>
          <div class="flex items-center space-x-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span class="font-mono text-teal-400 font-bold">5</span>
            <span class="text-white font-semibold w-32">Return Batch ID:</span>
            <span class="text-slate-400">SAP BTP returns confirmed SAP Batch ID (e.g. <code class="text-teal-300">SAP-BCH-99401</code>)</span>
          </div>
          <div class="flex items-center space-x-3 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span class="font-mono text-emerald-400 font-bold">6</span>
            <span class="text-white font-semibold w-32">Confirm + Specs:</span>
            <span class="text-slate-400">Backend API binds AI storage specs and confirms registration back to the user</span>
          </div>
        </div>
      </div>
    `;
  } else if (num === 5) {
    view.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between pb-2 border-b border-slate-800">
          <span class="text-xs font-mono font-bold text-emerald-400">DIAGRAM 5 · DATABASE (ER) DIAGRAM</span>
          <span class="text-xs text-slate-400">7 Core Relational Tables Implemented in SQLite/PostgreSQL</span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div class="font-bold text-emerald-400 border-b border-slate-800 pb-1 mb-1">Company</div>
            <div class="text-[11px] font-mono text-slate-400">company_id [PK]<br/>name<br/>email<br/>created_at</div>
          </div>
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div class="font-bold text-teal-400 border-b border-slate-800 pb-1 mb-1">Product / Batch</div>
            <div class="text-[11px] font-mono text-slate-400">batch_id [PK]<br/>company_id [FK]<br/>name, quantity<br/>mfg_date<br/>storage_spec</div>
          </div>
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div class="font-bold text-blue-400 border-b border-slate-800 pb-1 mb-1">Vendor</div>
            <div class="text-[11px] font-mono text-slate-400">vendor_id [PK]<br/>name<br/>location, capacity<br/>sap_partner_id</div>
          </div>
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div class="font-bold text-indigo-400 border-b border-slate-800 pb-1 mb-1">Booking</div>
            <div class="text-[11px] font-mono text-slate-400">booking_id [PK]<br/>batch_id [FK]<br/>vendor_id [FK]<br/>status, start/end</div>
          </div>
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div class="font-bold text-purple-400 border-b border-slate-800 pb-1 mb-1">Sensor</div>
            <div class="text-[11px] font-mono text-slate-400">sensor_id [PK]<br/>type<br/>location<br/>batch_id [FK]</div>
          </div>
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div class="font-bold text-cyan-400 border-b border-slate-800 pb-1 mb-1">Reading</div>
            <div class="text-[11px] font-mono text-slate-400">reading_id [PK]<br/>sensor_id [FK]<br/>booking_id [FK]<br/>value, timestamp</div>
          </div>
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div class="font-bold text-rose-400 border-b border-slate-800 pb-1 mb-1">Alert</div>
            <div class="text-[11px] font-mono text-slate-400">alert_id [PK]<br/>batch_id [FK]<br/>reading_id [FK]<br/>severity, action</div>
          </div>
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div class="font-bold text-amber-400 border-b border-slate-800 pb-1 mb-1">Handoff Log</div>
            <div class="text-[11px] font-mono text-slate-400">log_id [PK]<br/>batch_id [FK]<br/>stage, custodian<br/>timestamp, hash</div>
          </div>
        </div>
      </div>
    `;
  } else if (num === 6) {
    view.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between pb-2 border-b border-slate-800">
          <span class="text-xs font-mono font-bold text-emerald-400">DIAGRAM 6 · BATCH STATUS LIFECYCLE</span>
          <span class="text-xs text-rose-400 font-medium">Crucial Rule: Returns to earlier status once conditions recover!</span>
        </div>
        <div class="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div class="p-3 rounded-lg bg-slate-900 border border-slate-700 text-center w-full">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">Step 1–3</span>
            <h4 class="text-white font-bold mt-1">Registered</h4>
            <p class="text-[11px] text-slate-400 mt-0.5">Onboarding & Specs</p>
          </div>
          <div class="text-slate-600 font-bold hidden sm:block">→</div>
          <div class="p-3 rounded-lg bg-slate-900 border border-blue-900/60 text-center w-full">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950 text-blue-400">Step 4–6</span>
            <h4 class="text-white font-bold mt-1">Booked</h4>
            <p class="text-[11px] text-slate-400 mt-0.5">Vendor Locked</p>
          </div>
          <div class="text-slate-600 font-bold hidden sm:block">→</div>
          <div class="p-3 rounded-lg bg-slate-900 border border-purple-900/60 text-center w-full">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-950 text-purple-400">Step 7–8</span>
            <h4 class="text-white font-bold mt-1">In transit</h4>
            <p class="text-[11px] text-slate-400 mt-0.5">Air / Reefer Freight</p>
          </div>
          <div class="text-slate-600 font-bold hidden sm:block">→</div>
          <div class="p-3 rounded-lg bg-slate-900 border border-sky-900/60 text-center w-full">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-950 text-sky-400">Step 7–8</span>
            <h4 class="text-white font-bold mt-1">In storage</h4>
            <p class="text-[11px] text-slate-400 mt-0.5">EWM Depots</p>
          </div>
          <div class="text-slate-600 font-bold hidden sm:block">→</div>
          <div class="p-3 rounded-lg bg-slate-900 border border-emerald-900/60 text-center w-full">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400">Step 12</span>
            <h4 class="text-white font-bold mt-1">Delivered</h4>
            <p class="text-[11px] text-slate-400 mt-0.5">Final Doorstep</p>
          </div>
        </div>

        <!-- At risk branch visual -->
        <div class="p-4 rounded-xl bg-rose-950/30 border border-rose-800/60 text-xs">
          <div class="flex items-start space-x-3">
            <span class="px-2.5 py-1 rounded bg-rose-950 text-rose-300 font-bold font-mono border border-rose-800">At risk</span>
            <div>
              <h4 class="text-rose-200 font-bold">Steps 9–11: Environmental Breach Detected</h4>
              <p class="text-[11px] text-slate-300 mt-0.5">
                Alert sent, prescriptive corrective action recommended. 
                <strong class="text-emerald-400">The batch returns to its earlier status once conditions recover!</strong> 
                (e.g., At risk → In transit, or At risk → In storage).
              </p>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  lucide.createIcons();
}

// =============================================================================
// TAB 2: BATCHES DASHBOARD (DIAGRAM 5 & 6)
// =============================================================================
function renderBatches(filter = "ALL") {
  const container = document.getElementById("batches-grid");
  if (!container) return;
  container.innerHTML = "";

  const filtered = filter === "ALL" 
    ? state.batches 
    : state.batches.filter(b => b.status === filter);

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-2 p-8 text-center text-slate-500 text-xs">
        No batches found with status "${filter}".
      </div>
    `;
    return;
  }

  filtered.forEach(batch => {
    const spec = batch.storage_spec || {};
    const statusClass = `badge-${batch.status.toLowerCase().replace(/\s+/g, '-')}`;
    
    const card = document.createElement("div");
    card.className = "p-5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition space-y-4";
    card.innerHTML = `
      <div class="flex items-start justify-between">
        <div>
          <div class="flex items-center space-x-2">
            <span class="font-mono text-xs font-bold text-emerald-400">${batch.batch_id}</span>
            <span class="text-slate-500">•</span>
            <span class="text-xs text-slate-400">${batch.company_name || 'Manufacturer'}</span>
          </div>
          <h3 class="text-sm font-bold text-white mt-1">${batch.name}</h3>
        </div>
        <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${statusClass}">
          ${batch.status}
        </span>
      </div>

      <!-- Specs & Telemetry Range -->
      <div class="grid grid-cols-2 gap-2 text-xs">
        <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
          <span class="text-slate-400 text-[11px]">Safe Temp Range:</span>
          <p class="font-mono font-bold text-emerald-400 mt-0.5">${spec.temp_min}°C to ${spec.temp_max}°C</p>
        </div>
        <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
          <span class="text-slate-400 text-[11px]">Humidity Limit:</span>
          <p class="font-mono font-bold text-blue-400 mt-0.5">${spec.humidity_min}% - ${spec.humidity_max}% RH</p>
        </div>
      </div>

      <div class="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-900">
        <span class="flex items-center"><i data-lucide="map-pin" class="w-3.5 h-3.5 text-slate-500 mr-1"></i> ${batch.current_location || 'Plant Warehouse'}</span>
        <span class="font-mono text-slate-500">${batch.sap_batch_id || 'SAP Synced'}</span>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center justify-between pt-2 gap-2 text-xs">
        <button onclick="inspectBatch('${batch.batch_id}')" class="flex-1 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-lg transition text-center">
          Digital Twin Specs
        </button>
        <button onclick="selectBatchForMonitoring('${batch.batch_id}')" class="flex-1 py-1.5 px-2 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 font-medium rounded-lg border border-indigo-800 transition text-center">
          Live Telemetry & AI
        </button>
        <button onclick="advanceBatchStatus('${batch.batch_id}')" class="py-1.5 px-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg transition" title="Advance Lifecycle Status">
          <i data-lucide="arrow-right-circle" class="w-4 h-4"></i>
        </button>
      </div>
    `;
    container.appendChild(card);
  });

  lucide.createIcons();
}

function filterBatches(status) {
  document.querySelectorAll(".batch-filter-btn").forEach(btn => {
    btn.classList.toggle("active", btn.getAttribute("data-filter") === status);
  });
  renderBatches(status);
}

function selectBatchForMonitoring(batchId) {
  state.selectedBatchId = batchId;
  populateBatchSelectDropdowns();
  switchTab("tab-monitoring");
}

function inspectBatch(batchId) {
  const batch = state.batches.find(b => b.batch_id === batchId);
  if (!batch) return;

  const spec = batch.storage_spec || {};
  document.getElementById("modal-batch-id").innerText = batch.batch_id;
  document.getElementById("modal-batch-name").innerText = batch.name;

  const modalContent = document.getElementById("modal-content");
  modalContent.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div class="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
        <h4 class="font-bold text-emerald-400 mb-2">Climate Stability Envelope</h4>
        <p><strong>Safe Temp:</strong> ${spec.temp_min}°C to ${spec.temp_max}°C</p>
        <p><strong>Max Humidity:</strong> ${spec.humidity_max}% RH</p>
        <p><strong>Max Light Exposure:</strong> ${spec.light_max_lux || 100} Lux</p>
        <p><strong>Pressure Limits:</strong> ${spec.pressure_min_kpa || 90} to ${spec.pressure_max_kpa || 110} kPa</p>
      </div>

      <div class="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
        <h4 class="font-bold text-blue-400 mb-2">Compliance & ERP Master Data</h4>
        <p><strong>Digital Twin Code:</strong> ${spec.digital_twin_id || 'DT-ACTIVE'}</p>
        <p><strong>SAP Batch ID:</strong> ${batch.sap_batch_id || 'SAP-BCH-99401'}</p>
        <p><strong>Quantity:</strong> ${batch.quantity?.toLocaleString()} ${batch.unit}</p>
        <p><strong>Standards:</strong> ${spec.standards_ref || 'WHO GDP Annex 5'}</p>
      </div>
    </div>

    <div class="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
      <h4 class="font-bold text-white mb-1">Current Lifecycle Position (Diagram 6)</h4>
      <p class="text-slate-400">Current status is <strong>${batch.status}</strong> (Previous: ${batch.previous_status || 'N/A'}).</p>
      <div class="mt-3 flex items-center justify-between text-[11px] text-slate-500">
        <span>Registered</span> → <span>Booked</span> → <span>In transit</span> → <span>In storage</span> → <span>Delivered</span>
      </div>
    </div>
  `;

  document.getElementById("batch-modal").classList.remove("hidden");
  lucide.createIcons();
}

function closeBatchModal() {
  document.getElementById("batch-modal").classList.add("hidden");
}

async function advanceBatchStatus(batchId) {
  const batch = state.batches.find(b => b.batch_id === batchId);
  if (!batch) return;

  const transitions = {
    "Registered": "Booked",
    "Booked": "In transit",
    "In transit": "In storage",
    "In storage": "Delivered",
    "At risk": "In storage",
    "Delivered": "Delivered"
  };

  const nextStatus = transitions[batch.status] || "In transit";
  if (state.isLiveApi) {
    try {
      await fetch(apiUrl(`/products/${batchId}/status`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      await loadInitialData();
    } catch (e) {
      batch.previous_status = batch.status;
      batch.status = nextStatus;
    }
  } else {
    batch.previous_status = batch.status;
    batch.status = nextStatus;
  }

  renderBatches();
  updateTopCounters();
}

// =============================================================================
// TAB 3: AI STORAGE SPECS & BATCH REGISTRATION (STEPS 1–3 + DIAGRAM 4)
// =============================================================================
let debounceTimer = null;
function debounceAiAnalysis() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(triggerAiAnalysisPreview, 400);
}

function triggerAiAnalysisPreview() {
  const name = document.getElementById("reg-product-name")?.value || "mRNA Vaccine";
  const cat = document.getElementById("reg-category")?.value || "Standard Cold Chain Biopharmaceuticals";

  let spec = {
    temp_min: 2.0,
    temp_max: 8.0,
    humidity_min: 40.0,
    humidity_max: 65.0,
    light_max_lux: 80,
    pressure_min_kpa: 85.0,
    pressure_max_kpa: 115.0,
    mkt_threshold: 8.0,
    standards_ref: "WHO GDP Annex 5, USP <659> Cold Storage, EP 2.2.46",
    rationale: "Requires active 2°C to 8°C cold chain. Cumulative thermal exposure must be strictly accounted for."
  };

  if (cat.includes("Ultra-Cold") || name.toLowerCase().includes("mrna")) {
    spec = {
      temp_min: -80.0,
      temp_max: -60.0,
      humidity_min: 0.0,
      humidity_max: 30.0,
      light_max_lux: 50,
      pressure_min_kpa: 80.0,
      pressure_max_kpa: 120.0,
      mkt_threshold: -60.0,
      standards_ref: "CDC Deep Freeze Protocol, WHO PQS E003, FDA 21 CFR 211.142",
      rationale: "Lipid nanoparticle encapsulation collapses if thermal threshold rises above -60°C."
    };
  } else if (cat.includes("Fresh")) {
    spec = {
      temp_min: 0.5,
      temp_max: 3.5,
      humidity_min: 85.0,
      humidity_max: 95.0,
      light_max_lux: 150,
      pressure_min_kpa: 90.0,
      pressure_max_kpa: 110.0,
      mkt_threshold: 4.0,
      standards_ref: "UNECE Standard FFV-35, USDA Fresh Produce Cold Chain Handbook",
      rationale: "High relative humidity prevents cellular moisture loss while sub-4°C suppresses fungal sporulation."
    };
  } else if (cat.includes("Electronics")) {
    spec = {
      temp_min: 18.0,
      temp_max: 22.0,
      humidity_min: 30.0,
      humidity_max: 40.0,
      light_max_lux: 30,
      pressure_min_kpa: 98.0,
      pressure_max_kpa: 104.0,
      mkt_threshold: 23.0,
      standards_ref: "SEMI E78 Cleanroom Electrostatic Standard, ISO 14644-1",
      rationale: "Micro-condensation on sub-micron geometries causes irreversible galvanic corrosion."
    };
  }

  const preview = document.getElementById("ai-spec-preview");
  if (!preview) return;

  preview.innerHTML = `
    <div class="grid grid-cols-2 gap-2">
      <div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
        <span class="text-slate-400 text-[10px]">Derived Safe Temp:</span>
        <p class="font-mono font-bold text-teal-400">${spec.temp_min}°C to ${spec.temp_max}°C</p>
      </div>
      <div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
        <span class="text-slate-400 text-[10px]">Safe Humidity:</span>
        <p class="font-mono font-bold text-teal-400">${spec.humidity_min}% - ${spec.humidity_max}% RH</p>
      </div>
      <div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
        <span class="text-slate-400 text-[10px]">Max Light Exposure:</span>
        <p class="font-mono font-bold text-slate-200">${spec.light_max_lux} Lux</p>
      </div>
      <div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
        <span class="text-slate-400 text-[10px]">Pressure Limits:</span>
        <p class="font-mono font-bold text-slate-200">${spec.pressure_min_kpa} - ${spec.pressure_max_kpa} kPa</p>
      </div>
    </div>
    <div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
      <span class="text-teal-400 font-semibold">Regulatory Standards Lookup:</span>
      <p class="text-slate-300 mt-0.5">${spec.standards_ref}</p>
    </div>
    <p class="text-[11px] text-slate-500 italic">${spec.rationale}</p>
  `;
}

async function handleBatchRegistration(e) {
  e.preventDefault();
  const btn = document.getElementById("btn-submit-batch");
  btn.disabled = true;
  btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Executing SAP S/4HANA OData Registration (Diagram 4)...</span>`;
  lucide.createIcons();

  const companyId = document.getElementById("reg-company-id").value;
  const name = document.getElementById("reg-product-name").value;
  const batchId = document.getElementById("reg-batch-id").value;
  const quantity = parseInt(document.getElementById("reg-quantity").value);
  const unit = document.getElementById("reg-unit").value;
  const mfgDate = document.getElementById("reg-mfg-date").value;
  const category = document.getElementById("reg-category").value;

  // Animate Diagram 4 SAP Handshake sequence in UI
  const logBox = document.getElementById("sap-handshake-steps");
  const indicator = document.getElementById("sap-status-indicator");
  indicator.innerText = "Transacting with SAP BTP...";
  indicator.className = "text-blue-400 font-semibold animate-pulse";

  logBox.innerHTML = `
    <div class="text-emerald-400 font-bold">✓ 1 [React App] Batch details posted for ${name}</div>
    <div class="text-blue-400">→ 2 [Backend API] Constructing OData v4 payload to /sap/opu/odata/sap/API_BATCH_SRV/Batch...</div>
  `;

  await new Promise(r => setTimeout(r, 600));
  logBox.innerHTML += `
    <div class="text-indigo-400">→ 3 [SAP BTP Suite] Mapped to S/4HANA BAPI_BATCH_CREATE...</div>
  `;

  await new Promise(r => setTimeout(r, 600));
  const sapBatchId = `SAP-BCH-${Math.floor(10000 + Math.random() * 89999)}`;
  logBox.innerHTML += `
    <div class="text-teal-400 font-bold">✓ 4 [SAP S/4HANA] Master Batch Created: ${sapBatchId}</div>
    <div class="text-teal-300">✓ 5 [SAP BTP Connector] Returned SAP Batch ID & Material Doc Reference</div>
    <div class="text-emerald-300 font-bold">✓ 6 [Ambiance] Linked Digital Twin climate parameters successfully!</div>
  `;
  indicator.innerText = "Registration Confirmed & Synced!";
  indicator.className = "text-emerald-400 font-bold";

  let createdBatch = null;

  if (state.isLiveApi) {
    try {
      const res = await fetch(apiUrl("/products"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batch_id: batchId,
          company_id: companyId,
          name: name,
          quantity: quantity,
          unit: unit,
          mfg_date: mfgDate,
          category: category
        })
      });
      if (res.ok) {
        const json = await res.json();
        await loadInitialData();
      }
    } catch (err) {
      console.warn("Live API call failed, adding to local state", err);
    }
  }

  // If not added through live reload, add locally
  if (!state.batches.some(b => b.batch_id === batchId)) {
    const newB = {
      batch_id: batchId,
      company_id: companyId,
      company_name: "Registered Manufacturer",
      name: name,
      quantity: quantity,
      unit: unit,
      mfg_date: mfgDate,
      storage_spec: {
        temp_min: 2.0,
        temp_max: 8.0,
        humidity_min: 40.0,
        humidity_max: 65.0,
        digital_twin_id: `DT-${batchId.substring(4)}`
      },
      status: "Registered",
      previous_status: "Registered",
      sap_batch_id: sapBatchId,
      current_location: "Packaging Clean Bay",
      created_at: new Date().toISOString()
    };
    state.batches.unshift(newB);
  }

  state.selectedBatchId = batchId;
  updateTopCounters();
  populateBatchSelectDropdowns();
  renderBatches();

  btn.disabled = false;
  btn.innerHTML = `<i data-lucide="check" class="w-4 h-4"></i><span>Batch Registered Successfully! (Switch to Warehouse Matching)</span>`;
  lucide.createIcons();

  setTimeout(() => {
    switchTab("tab-vendors");
  }, 1200);
}

// =============================================================================
// TAB 4: SMART WAREHOUSE MATCHING & ADDRESS-BASED ALLOCATION (STEPS 4–6)
// =============================================================================

// Comprehensive Indian Logistics Hubs, Metros, Tier-1/2 Cities & Pharma Corridors Coordinates
const INDIA_GEO_COORDS = {
  // Metros & Major Healthcare Hubs
  "delhi": { lat: 28.6139, lon: 77.2090, label: "New Delhi (NCR)" },
  "new delhi": { lat: 28.6139, lon: 77.2090, label: "New Delhi" },
  "aiims": { lat: 28.5672, lon: 77.2100, label: "AIIMS New Delhi (Ansari Nagar)" },
  "gurugram": { lat: 28.4595, lon: 77.0266, label: "Gurugram (NCR)" },
  "gurgaon": { lat: 28.4595, lon: 77.0266, label: "Gurugram (NCR)" },
  "medanta": { lat: 28.4398, lon: 77.0426, label: "Medanta - The Medicity (Gurugram)" },
  "noida": { lat: 28.5355, lon: 77.3910, label: "Noida / Greater Noida (UP)" },
  "faridabad": { lat: 28.4089, lon: 77.3178, label: "Faridabad Industrial Hub (NCR)" },

  // Maharashtra
  "mumbai": { lat: 19.0760, lon: 72.8777, label: "Mumbai Metro Area" },
  "navi mumbai": { lat: 19.0430, lon: 73.1040, label: "Navi Mumbai (JNPT Gateway)" },
  "tata memorial": { lat: 19.0033, lon: 72.8423, label: "Tata Memorial Hospital (Parel, Mumbai)" },
  "thane": { lat: 19.2183, lon: 72.9781, label: "Thane Industrial Hub" },
  "pune": { lat: 18.5204, lon: 73.8567, label: "Pune Bio-Corridor" },
  "ruby hall": { lat: 18.5320, lon: 73.8770, label: "Ruby Hall Clinic (Pune)" },
  "chakan": { lat: 18.7606, lon: 73.8567, label: "Pune (Chakan MIDC)" },
  "nagpur": { lat: 21.1458, lon: 79.0882, label: "Nagpur MIHAN Multi-Modal Hub" },
  "nashik": { lat: 19.9975, lon: 73.7898, label: "Nashik Pharma Cluster" },
  "aurangabad": { lat: 19.8762, lon: 75.3433, label: "Aurangabad / Chhatrapati Sambhajinagar" },

  // Karnataka
  "bengaluru": { lat: 12.9716, lon: 77.5946, label: "Bengaluru Tech & Bio Hub" },
  "bangalore": { lat: 12.9716, lon: 77.5946, label: "Bengaluru Tech & Bio Hub" },
  "manipal": { lat: 12.9592, lon: 77.6499, label: "Manipal Hospital (Bengaluru)" },
  "electronic city": { lat: 12.8450, lon: 77.6600, label: "Bengaluru (Electronic City)" },
  "hoskote": { lat: 13.0699, lon: 77.7980, label: "Bengaluru (Hoskote Bio Park)" },
  "mysuru": { lat: 12.2958, lon: 76.6394, label: "Mysuru Industrial Cluster" },
  "mysore": { lat: 12.2958, lon: 76.6394, label: "Mysuru Industrial Cluster" },
  "mangaluru": { lat: 12.9141, lon: 74.8560, label: "Mangaluru Port Hub" },
  "mangalore": { lat: 12.9141, lon: 74.8560, label: "Mangaluru Port Hub" },

  // Telangana & Andhra Pradesh
  "hyderabad": { lat: 17.3850, lon: 78.4867, label: "Hyderabad Bio Hub" },
  "genome valley": { lat: 17.6520, lon: 78.5830, label: "Genome Valley (Hyderabad)" },
  "yashoda": { lat: 17.4243, lon: 78.4578, label: "Yashoda Hospital (Somajiguda, Hyderabad)" },
  "visakhapatnam": { lat: 17.6868, lon: 83.2185, label: "Visakhapatnam (Pharma City)" },
  "vizag": { lat: 17.6868, lon: 83.2185, label: "Visakhapatnam (Vizag)" },
  "vijayawada": { lat: 16.5062, lon: 80.6480, label: "Vijayawada Logistics Hub" },

  // Tamil Nadu & Kerala
  "chennai": { lat: 13.0827, lon: 80.2707, label: "Chennai Gateway & Bio-Nexus" },
  "apollo": { lat: 13.0604, lon: 80.2505, label: "Apollo Hospitals (Greams Road, Chennai)" },
  "sriperumbudur": { lat: 12.9800, lon: 79.9400, label: "Chennai (Sriperumbudur SIPCOT)" },
  "coimbatore": { lat: 11.0168, lon: 76.9558, label: "Coimbatore Healthcare Hub" },
  "madurai": { lat: 9.9252, lon: 78.1198, label: "Madurai Southern Hub" },
  "kochi": { lat: 9.9312, lon: 76.2673, label: "Kochi Port & Bio-Cold Hub" },
  "cochin": { lat: 9.9312, lon: 76.2673, label: "Kochi Port & Bio-Cold Hub" },
  "thiruvananthapuram": { lat: 8.5241, lon: 76.9366, label: "Thiruvananthapuram Bio360" },
  "trivandrum": { lat: 8.5241, lon: 76.9366, label: "Thiruvananthapuram Bio360" },

  // Gujarat
  "ahmedabad": { lat: 23.0225, lon: 72.5714, label: "Ahmedabad Pharma Cluster" },
  "zydus": { lat: 23.0610, lon: 72.5220, label: "Zydus Hospital (Ahmedabad)" },
  "changodar": { lat: 22.9200, lon: 72.4400, label: "Ahmedabad (Changodar Hub)" },
  "surat": { lat: 21.1702, lon: 72.8311, label: "Surat Coastal Logistics Hub" },
  "vadodara": { lat: 22.3072, lon: 73.1812, label: "Vadodara Bio-Pharma Corridor" },
  "baroda": { lat: 22.3072, lon: 73.1812, label: "Vadodara Bio-Pharma Corridor" },

  // East & Central
  "kolkata": { lat: 22.5726, lon: 88.3639, label: "Kolkata Port & East Gateway" },
  "howrah": { lat: 22.5958, lon: 88.2636, label: "Howrah Logistics Junction" },
  "siliguri": { lat: 26.7271, lon: 88.3953, label: "Siliguri North-East Hub" },
  "patna": { lat: 25.5941, lon: 85.1376, label: "Patna Eastern Hub" },
  "ranchi": { lat: 23.3441, lon: 85.3096, label: "Ranchi Bio-Hub" },
  "bhubaneswar": { lat: 20.2961, lon: 85.8245, label: "Bhubaneswar Info-City Hub" },
  "guwahati": { lat: 26.1445, lon: 91.7362, label: "Guwahati North-East Gateway" },
  "indore": { lat: 22.7196, lon: 75.8577, label: "Indore Pithampur Pharma SEZ" },
  "pithampur": { lat: 22.6130, lon: 75.6830, label: "Indore (Pithampur Pharma SEZ)" },
  "bhopal": { lat: 23.2599, lon: 77.4126, label: "Bhopal Central Hub" },

  // North (Rajasthan, Punjab, HP, UK)
  "jaipur": { lat: 26.9124, lon: 75.7873, label: "Jaipur Sitapura Pharma Corridor" },
  "jodhpur": { lat: 26.2389, lon: 73.0243, label: "Jodhpur AIIMS Hub" },
  "udaipur": { lat: 24.5854, lon: 73.7125, label: "Udaipur Industrial Belt" },
  "chandigarh": { lat: 30.7333, lon: 76.7794, label: "Chandigarh Tricity Capital Hub" },
  "mohali": { lat: 30.7046, lon: 76.7179, label: "Mohali BioTech Park" },
  "baddi": { lat: 30.9578, lon: 76.7914, label: "Baddi Formulation Belt (HP)" },
  "solan": { lat: 30.9045, lon: 77.0967, label: "Solan Bio-Pharma Belt" },
  "ludhiana": { lat: 30.9010, lon: 75.8573, label: "Ludhiana Freight Terminal" },
  "dehradun": { lat: 30.3165, lon: 78.0322, label: "Dehradun Selaqui Pharma Hub" },
  "haridwar": { lat: 29.9457, lon: 78.1642, label: "Haridwar SIDCUL Industrial Area" },
  "lucknow": { lat: 26.8467, lon: 80.9462, label: "Lucknow Regional Hub" },
  "kanpur": { lat: 26.4499, lon: 80.3319, label: "Kanpur Logistics Hub" },
  "varanasi": { lat: 25.3176, lon: 82.9739, label: "Varanasi Eastern Hub" }
};

function calculateHaversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function resolveClientCoordinates(addressStr) {
  if (!addressStr || !addressStr.trim()) {
    return { lat: 28.5672, lon: 77.2100, label: "Enter City or PIN code...", isPrompt: true };
  }
  
  const clean = addressStr.trim();
  const lower = clean.toLowerCase();

  // 1. Direct coordinates check (e.g. "22.57, 88.36")
  const coordMatch = clean.match(/([0-9]{1,2}\.[0-9]+)\s*,\s*([0-9]{2,3}\.[0-9]+)/);
  if (coordMatch) {
    const lat = parseFloat(coordMatch[1]);
    const lon = parseFloat(coordMatch[2]);
    if (lat >= 6 && lat <= 38 && lon >= 68 && lon <= 98) {
      return { lat, lon, label: `Custom GPS Point (${lat.toFixed(4)}, ${lon.toFixed(4)})` };
    }
  }

  // 2. City Dictionary Lookup
  for (const [key, val] of Object.entries(INDIA_GEO_COORDS)) {
    if (lower.includes(key)) {
      return val;
    }
  }

  // 3. Indian PIN Code Prefix Check (6 digits)
  const pinMatch = clean.match(/\b([1-9][0-9]{5})\b/);
  if (pinMatch) {
    const p = pinMatch[1];
    const p2 = p.substring(0, 2);
    if (p2 === "11") return { lat: 28.6139, lon: 77.2090, label: `Delhi NCR (PIN ${p})` };
    if (p2 === "12" || p2 === "13") return { lat: 28.4595, lon: 77.0266, label: `Haryana / NCR (PIN ${p})` };
    if (p2 === "14" || p2 === "15") return { lat: 30.9010, lon: 75.8573, label: `Punjab (PIN ${p})` };
    if (p2 === "16") return { lat: 30.7333, lon: 76.7794, label: `Chandigarh / Mohali (PIN ${p})` };
    if (p2 === "17") return { lat: 30.9578, lon: 76.7914, label: `Himachal / Baddi (PIN ${p})` };
    if (["20","21","22","23","24","25","26","27","28"].includes(p2)) return { lat: 26.8467, lon: 80.9462, label: `Uttar Pradesh (PIN ${p})` };
    if (["30","31","32","33","34"].includes(p2)) return { lat: 26.9124, lon: 75.7873, label: `Rajasthan / Jaipur (PIN ${p})` };
    if (["36","37","38","39"].includes(p2)) return { lat: 23.0225, lon: 72.5714, label: `Gujarat / Ahmedabad (PIN ${p})` };
    if (p2 === "40") return { lat: 19.0760, lon: 72.8777, label: `Mumbai Metro (PIN ${p})` };
    if (p2 === "41") return { lat: 18.5204, lon: 73.8567, label: `Pune / Western Maharashtra (PIN ${p})` };
    if (p2 === "42") return { lat: 19.9975, lon: 73.7898, label: `Nashik Region (PIN ${p})` };
    if (p2 === "44") return { lat: 21.1458, lon: 79.0882, label: `Nagpur / Vidarbha (PIN ${p})` };
    if (["45","46","47","48"].includes(p2)) return { lat: 22.7196, lon: 75.8577, label: `Madhya Pradesh / Indore (PIN ${p})` };
    if (p2 === "50") return { lat: 17.3850, lon: 78.4867, label: `Hyderabad / Telangana (PIN ${p})` };
    if (["51","52","53"].includes(p2)) return { lat: 17.6868, lon: 83.2185, label: `Andhra Pradesh / Vizag (PIN ${p})` };
    if (p2 === "56") return { lat: 12.9716, lon: 77.5946, label: `Bengaluru Urban (PIN ${p})` };
    if (["57","58","59"].includes(p2)) return { lat: 12.2958, lon: 76.6394, label: `Karnataka Region (PIN ${p})` };
    if (p2 === "60") return { lat: 13.0827, lon: 80.2707, label: `Chennai Metro (PIN ${p})` };
    if (["61","62","63","64"].includes(p2)) return { lat: 11.0168, lon: 76.9558, label: `Tamil Nadu Region (PIN ${p})` };
    if (["67","68","69"].includes(p2)) return { lat: 9.9312, lon: 76.2673, label: `Kerala / Kochi (PIN ${p})` };
    if (["70","71","72","73","74"].includes(p2)) return { lat: 22.5726, lon: 88.3639, label: `West Bengal / Kolkata (PIN ${p})` };
    if (["75","76"].includes(p2)) return { lat: 20.2961, lon: 85.8245, label: `Odisha / Bhubaneswar (PIN ${p})` };
    if (["78","79"].includes(p2)) return { lat: 26.1445, lon: 91.7362, label: `Assam / North East (PIN ${p})` };
    if (["80","81","82","83","84","85"].includes(p2)) return { lat: 25.5941, lon: 85.1376, label: `Bihar / Jharkhand (PIN ${p})` };
  }

  // Fallback with user's typed name
  return { lat: 28.6139, lon: 77.2090, label: `Custom: ${clean.substring(0, 30)}` };
}

function estimateTransitDuration(km) {
  if (km <= 35) return `${Math.round(km * 2.2 + 15)} mins (Intra-Metro Direct)`;
  if (km <= 150) return `${(km / 45).toFixed(1)} hrs (Regional Expressway)`;
  if (km <= 600) return `${(km / 52).toFixed(1)} hrs (NH-44 / NH-48 Reefer)`;
  return `${(km / 55).toFixed(1)} hrs (Inter-State Express / Air Direct)`;
}

function applyAddressPreset() {
  const sel = document.getElementById("client-preset-select");
  const input = document.getElementById("client-address-input");
  const activeTag = document.getElementById("custom-active-tag");
  if (!sel || !input) return;

  if (sel.value === "CUSTOM") {
    input.value = "";
    input.placeholder = "Type any Indian city (e.g. Kolkata, Jaipur, Indore, Kochi) or PIN code...";
    input.focus();
    input.classList.add("ring-2", "ring-emerald-400");
    if (activeTag) activeTag.classList.remove("hidden");
    
    const resLabel = document.getElementById("resolved-loc-name");
    const resCoords = document.getElementById("resolved-coords");
    if (resLabel) resLabel.innerText = "Custom Address Mode Active";
    if (resCoords) resCoords.innerText = "Type a city name or PIN code";
    runVendorMatching();
    return;
  }

  input.classList.remove("ring-2", "ring-emerald-400");
  if (activeTag) activeTag.classList.add("hidden");
  input.value = sel.value;
  runVendorMatching();
}

function onClientAddressInput() {
  const sel = document.getElementById("client-preset-select");
  const input = document.getElementById("client-address-input");
  const activeTag = document.getElementById("custom-active-tag");
  
  if (sel && input) {
    if (sel.value !== input.value) {
      sel.value = "CUSTOM";
      if (activeTag) activeTag.classList.remove("hidden");
    }
  }
  debounceVendorMatching();
}

function clearAddressInput() {
  const sel = document.getElementById("client-preset-select");
  const input = document.getElementById("client-address-input");
  const activeTag = document.getElementById("custom-active-tag");
  if (sel) sel.value = "CUSTOM";
  if (input) {
    input.value = "";
    input.placeholder = "Type any Indian city (e.g. Kolkata, Jaipur, Surat) or PIN code...";
    input.focus();
    input.classList.add("ring-2", "ring-emerald-400");
  }
  if (activeTag) activeTag.classList.remove("hidden");
  runVendorMatching();
}

let vendorDebounceTimer = null;
function debounceVendorMatching() {
  clearTimeout(vendorDebounceTimer);
  vendorDebounceTimer = setTimeout(runVendorMatching, 350);
}

async function runVendorMatching() {
  const sel = document.getElementById("vendor-batch-select");
  const batchId = sel?.value || state.selectedBatchId || state.batches[0]?.batch_id;
  const batch = state.batches.find(b => b.batch_id === batchId);
  const container = document.getElementById("vendors-grid");
  if (!container || !batch) return;

  container.innerHTML = "";
  const spec = batch.storage_spec || {};
  const tMin = spec.temp_min || 2.0;
  const tMax = spec.temp_max || 8.0;

  // Read Address Allocation Settings
  const clientAddrInput = document.getElementById("client-address-input")?.value;
  const presetSel = document.getElementById("client-preset-select")?.value;
  const allocMode = document.querySelector('input[name="alloc-mode"]:checked')?.value || "destination";
  const maxRadiusKm = parseFloat(document.getElementById("radius-filter-select")?.value || "99999");

  // Determine active reference address
  let targetAddress = clientAddrInput;
  if (targetAddress === undefined || targetAddress === null) {
    targetAddress = presetSel !== "CUSTOM" ? presetSel : "";
  }

  if (allocMode === "origin" && batch.origin_address) {
    targetAddress = batch.origin_address;
  }

  // Handle empty input state when custom mode is selected
  if (!targetAddress || !targetAddress.trim()) {
    const resLabel = document.getElementById("resolved-loc-name");
    const resCoords = document.getElementById("resolved-coords");
    if (resLabel) resLabel.innerText = "Custom Address Mode — Awaiting Input";
    if (resCoords) resCoords.innerText = "Enter city or PIN code above";

    container.innerHTML = `
      <div class="col-span-2 p-8 text-center bg-slate-950 border border-slate-800 rounded-xl text-slate-400 text-xs">
        <i data-lucide="map-pin" class="w-8 h-8 text-emerald-400 mx-auto mb-2 animate-bounce"></i>
        <p class="text-white font-semibold text-sm">Custom Location Mode Active</p>
        <p class="text-xs text-slate-400 mt-1">Please type any Indian city (e.g., <strong>Kolkata, Jaipur, Indore, Kochi, Surat</strong>), district, PIN code, or GPS coordinates in the box above to dynamically allocate nearest certified cold-chain storage.</p>
        <div class="mt-4 flex flex-wrap justify-center gap-2">
          <button onclick="quickSetCustom('Kolkata')" class="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 hover:border-emerald-500 text-slate-300 text-[11px]">Kolkata (700001)</button>
          <button onclick="quickSetCustom('Jaipur')" class="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 hover:border-emerald-500 text-slate-300 text-[11px]">Jaipur (302001)</button>
          <button onclick="quickSetCustom('Indore')" class="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 hover:border-emerald-500 text-slate-300 text-[11px]">Indore (452001)</button>
          <button onclick="quickSetCustom('Kochi')" class="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 hover:border-emerald-500 text-slate-300 text-[11px]">Kochi (682001)</button>
          <button onclick="quickSetCustom('Surat')" class="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 hover:border-emerald-500 text-slate-300 text-[11px]">Surat (395001)</button>
        </div>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  const coords = resolveClientCoordinates(targetAddress);
  const resLabel = document.getElementById("resolved-loc-name");
  const resCoords = document.getElementById("resolved-coords");
  if (resLabel) resLabel.innerText = coords.label || targetAddress.substring(0, 32);
  if (resCoords) resCoords.innerText = `${coords.lat.toFixed(4)}° N, ${coords.lon.toFixed(4)}° E`;

  let matchedVendors = [];

  // Try live API first if connected
  if (state.isLiveApi) {
    try {
      const res = await fetch(apiUrl("/vendors/match"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batch_id: batch.batch_id,
          client_address: targetAddress,
          client_lat: coords.lat,
          client_lon: coords.lon,
          allocation_target: allocMode
        })
      });
      if (res.ok) {
        const data = await res.json();
        matchedVendors = data.recommendations || [];
      }
    } catch (e) {
      console.warn("Live API matching failed, running in-memory matching", e);
    }
  }

  // Fallback in-memory matching if API not available
  if (matchedVendors.length === 0) {
    state.vendors.forEach(vendor => {
      const vSpecs = vendor.climate_specs || {};
      const vLat = vendor.lat || 20.0;
      const vLon = vendor.lon || 78.0;
      const dist = calculateHaversineKm(coords.lat, coords.lon, vLat, vLon);
      const trange = vSpecs.temp_range || "";

      let isClimateMatch = false;
      let climateScore = 90.0;
      if (tMax <= -20) {
        if (trange.includes("-80") || trange.includes("-25")) { isClimateMatch = true; climateScore = 99.0; }
      } else if (tMax <= 8) {
        if (trange.includes("8°C") || trange.includes("Cold") || trange.includes("25°C")) { isClimateMatch = true; climateScore = 98.0; }
      } else {
        isClimateMatch = true;
      }

      // Proximity score: closer = higher score
      let proxScore = 100.0;
      if (dist <= 35) proxScore = 100.0;
      else if (dist <= 150) proxScore = Math.max(75, 98 - (dist - 35) * 0.15);
      else if (dist <= 600) proxScore = Math.max(55, 80 - (dist - 150) * 0.05);
      else proxScore = Math.max(30, 55 - (dist - 600) * 0.02);

      const composite = Math.round((climateScore * 0.40) + (proxScore * 0.40) + (vendor.readiness_score * 0.20));

      matchedVendors.push({
        ...vendor,
        distance_km: dist,
        transit_time_est: estimateTransitDuration(dist),
        proximity_score: Math.round(proxScore),
        compatibility_score: composite,
        is_recommended: isClimateMatch && vendor.available_slots >= 10 && proxScore >= 45,
        corridor_name: dist <= 45 ? "Intra-Metro Last-Mile Zone" : (vendor.city === "Delhi NCR" ? "NH-44 North-South Bio-Corridor" : "National Highway Reefer Corridor")
      });
    });

    // Sort: Recommended first, then nearest distance
    matchedVendors.sort((a, b) => {
      if (a.is_recommended !== b.is_recommended) return b.is_recommended ? 1 : -1;
      return a.distance_km - b.distance_km;
    });
  }

  // Filter by Max Radius if chosen
  const filtered = matchedVendors.filter(v => v.distance_km <= maxRadiusKm);

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-2 p-8 text-center bg-slate-950 border border-slate-800 rounded-xl text-slate-400 text-xs">
        <i data-lucide="map-pin-off" class="w-8 h-8 text-amber-400 mx-auto mb-2"></i>
        <p class="text-white font-semibold">No Certified Warehouses Found Within ${maxRadiusKm} km of ${coords.label}</p>
        <p class="text-[11px] text-slate-500 mt-1">Try selecting "All India Network" in the radius filter above.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  filtered.forEach(vendor => {
    const vSpecs = vendor.climate_specs || {};
    const isLocalMetro = vendor.distance_km <= 45;
    const isTopChoice = vendor === filtered[0];

    const card = document.createElement("div");
    card.className = `p-5 rounded-xl bg-slate-950 border ${isTopChoice ? 'border-emerald-600/80 bg-emerald-950/10 shadow-lg shadow-emerald-950/20' : (vendor.is_recommended ? 'border-blue-900/60 bg-blue-950/10' : 'border-slate-800')} space-y-4 relative overflow-hidden`;
    
    // Top Recommended Badge
    const topBadge = isTopChoice 
      ? `<div class="absolute top-0 right-0 bg-emerald-600 text-white font-bold text-[10px] px-3 py-0.5 rounded-bl-lg tracking-wider uppercase">Optimal Nearest Allocation</div>`
      : "";

    card.innerHTML = `
      ${topBadge}
      <div class="flex items-start justify-between pr-8">
        <div>
          <div class="flex items-center space-x-2">
            <span class="text-xs font-mono text-emerald-400 font-bold">${vendor.city}, ${vendor.state}</span>
            <span class="text-slate-500">•</span>
            <span class="text-xs font-mono text-slate-400">${vendor.sap_partner_id}</span>
          </div>
          <h3 class="text-sm font-bold text-white mt-0.5">${vendor.name}</h3>
          <p class="text-[11px] text-slate-400">${vendor.location}</p>
        </div>
      </div>

      <!-- Distance & Highway Corridor Bar -->
      <div class="p-3 rounded-lg bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
        <div class="flex items-center space-x-2">
          <span class="p-1.5 rounded-md ${isLocalMetro ? 'bg-emerald-500/20 text-emerald-300' : 'bg-blue-500/20 text-blue-300'}">
            <i data-lucide="navigation" class="w-4 h-4"></i>
          </span>
          <div>
            <div class="font-bold text-white flex items-center space-x-1.5">
              <span>${vendor.distance_km} km away</span>
              <span class="text-[10px] px-2 py-0.2 rounded-full ${isLocalMetro ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-300'}">
                ${vendor.transit_time_est}
              </span>
            </div>
            <p class="text-[10px] text-slate-400 mt-0.5">Corridor: ${vendor.corridor_name || 'Highway Corridor'}</p>
          </div>
        </div>

        <div class="text-right sm:border-l sm:border-slate-800 sm:pl-3">
          <span class="text-[10px] text-slate-400">Match Score:</span>
          <div class="font-mono text-sm font-bold ${vendor.compatibility_score >= 85 ? 'text-emerald-400' : 'text-blue-400'}">
            ${vendor.compatibility_score}%
          </div>
        </div>
      </div>

      <!-- Specs & Pallet Slots -->
      <div class="grid grid-cols-2 gap-2 text-xs">
        <div class="p-2 rounded bg-slate-900 border border-slate-800">
          <span class="text-slate-400 text-[10px]">Verified Climate Range:</span>
          <p class="font-mono text-teal-300 font-semibold">${vSpecs.temp_range || 'N/A'}</p>
        </div>
        <div class="p-2 rounded bg-slate-900 border border-slate-800">
          <span class="text-slate-400 text-[10px]">Available Pallet Slots:</span>
          <p class="font-mono text-emerald-400 font-semibold">${vendor.available_slots} / ${vendor.capacity} slots</p>
        </div>
      </div>

      <div class="text-[11px] text-slate-400 space-y-1">
        <p><strong>Power Redundancy:</strong> ${vSpecs.backup_generators || 'Dual 1500 kVA Gensets'}</p>
        <p><strong>Regulatory Compliance:</strong> ${(vSpecs.certifications || []).join(", ") || 'CDSCO GDP, WHO GDP'}</p>
        <p><strong>Storage Tariff:</strong> <span class="font-mono text-slate-200 font-semibold">₹${vendor.rate_per_day_inr?.toLocaleString() || '3,500'} / pallet / day</span></p>
      </div>

      <div class="pt-2 border-t border-slate-900">
        <button onclick="bookVendorForBatch('${batch.batch_id}', '${vendor.vendor_id}', ${vendor.distance_km})" class="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold rounded-lg text-xs flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-950 transition">
          <i data-lucide="lock" class="w-3.5 h-3.5"></i>
          <span>Step 06: Lock Nearest Storage & Reserve SAP EWM Bin (${vendor.city})</span>
        </button>
      </div>
    `;
    container.appendChild(card);
  });

  lucide.createIcons();
}

function quickSetCustom(cityName) {
  const input = document.getElementById("client-address-input");
  const sel = document.getElementById("client-preset-select");
  if (sel) sel.value = "CUSTOM";
  if (input) {
    input.value = cityName;
    input.focus();
  }
  const activeTag = document.getElementById("custom-active-tag");
  if (activeTag) activeTag.classList.remove("hidden");
  runVendorMatching();
}

async function bookVendorForBatch(batchId, vendorId, distanceKm = 0) {
  const vendor = state.vendors.find(v => v.vendor_id === vendorId);
  const batch = state.batches.find(b => b.batch_id === batchId);
  if (!vendor || !batch) return;

  const sapBin = `EWM-BIN-${vendor.city.substring(0, 3).toUpperCase()}-B0${Math.floor(1 + Math.random() * 9)}`;
  const bookingId = `BKG-IN-${Math.floor(100 + Math.random() * 899)}`;

  if (state.isLiveApi) {
    try {
      await fetch(apiUrl("/bookings"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batch_id: batchId, vendor_id: vendorId, distance_km: distanceKm })
      });
      await loadInitialData();
    } catch (err) {
      console.warn("API booking failed, using local update", err);
    }
  }

  // Update batch state locally
  batch.status = "Booked";
  batch.previous_status = "Registered";
  batch.current_location = `Allocated to ${vendor.name} (${vendor.city})`;

  // Add booking record
  state.bookings.unshift({
    booking_id: bookingId,
    batch_id: batchId,
    product_name: batch.name,
    vendor_id: vendorId,
    vendor_name: vendor.name,
    sap_ewm_bin: sapBin,
    sap_partner_id: vendor.sap_partner_id,
    distance_km: distanceKm,
    status: "CONFIRMED"
  });

  updateTopCounters();
  renderBookings();
  renderBatches();

  alert(`Storage Allocated at Nearest Facility!\n\nVendor: ${vendor.name} (${vendor.city})\nDistance: ${distanceKm} km from Client Address\nSAP EWM Allocated Bin: ${sapBin}\nStatus transitioned to 'Booked'`);
}

function renderBookings() {
  const tbody = document.getElementById("bookings-table-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  state.bookings.forEach(b => {
    const tr = document.createElement("tr");
    tr.className = "hover:bg-slate-900/50 transition";
    tr.innerHTML = `
      <td class="py-2.5 px-3 font-mono text-emerald-400 font-bold">${b.booking_id}</td>
      <td class="py-2.5 px-3 font-medium text-white">${b.batch_id} <span class="text-slate-400 text-[10px]">(${b.product_name?.substring(0, 20)}...)</span></td>
      <td class="py-2.5 px-3">${b.vendor_name}</td>
      <td class="py-2.5 px-3 font-mono text-blue-300">${b.sap_ewm_bin || 'EWM-BIN-C02-P14'}</td>
      <td class="py-2.5 px-3 font-mono text-slate-400">${b.sap_partner_id || 'BP-881023'}</td>
      <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800 text-[10px] font-bold">${b.status}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

// =============================================================================
// TAB 5: IOT TELEMETRY & AI RISK MODEL (STEPS 7–11 + DIAGRAM 3)
// =============================================================================
function setupTelemetryChart() {
  const ctx = document.getElementById("telemetryChart");
  if (!ctx) return;

  if (state.telemetryChart) {
    state.telemetryChart.destroy();
  }

  state.telemetryChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: [],
      datasets: [
        {
          label: "Measured Temperature (°C)",
          data: [],
          borderColor: "#34d399",
          backgroundColor: "rgba(52, 211, 153, 0.1)",
          borderWidth: 2,
          tension: 0.3,
          pointRadius: 3,
          yAxisID: "y"
        },
        {
          label: "Upper Safe Threshold (8.0°C)",
          data: [],
          borderColor: "#f87171",
          borderWidth: 1.5,
          borderDash: [5, 5],
          pointRadius: 0,
          fill: false,
          yAxisID: "y"
        },
        {
          label: "Relative Humidity (%)",
          data: [],
          borderColor: "#60a5fa",
          backgroundColor: "transparent",
          borderWidth: 1.5,
          tension: 0.3,
          pointRadius: 1,
          yAxisID: "y1"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          labels: { color: "#94a3b8", font: { size: 10 } }
        }
      },
      scales: {
        x: {
          ticks: { color: "#64748b", font: { size: 9 }, maxRotation: 0 },
          grid: { color: "#1e293b" }
        },
        y: {
          type: "linear",
          position: "left",
          ticks: { color: "#34d399", font: { size: 10 } },
          grid: { color: "#1e293b" },
          title: { display: true, text: "Temp (°C)", color: "#34d399", font: { size: 10 } }
        },
        y1: {
          type: "linear",
          position: "right",
          min: 0,
          max: 100,
          ticks: { color: "#60a5fa", font: { size: 10 } },
          grid: { drawOnChartArea: false },
          title: { display: true, text: "Humidity (%)", color: "#60a5fa", font: { size: 10 } }
        }
      }
    }
  });
}

async function loadBatchTelemetryData() {
  const sel = document.getElementById("telemetry-batch-select");
  const batchId = sel?.value || state.selectedBatchId;
  const batch = state.batches.find(b => b.batch_id === batchId);
  if (!batch) return;

  state.selectedBatchId = batchId;
  const spec = batch.storage_spec || {};
  const tMax = spec.temp_max || 8.0;

  let readings = [];
  if (state.isLiveApi) {
    try {
      const res = await fetch(apiUrl(`/sensors/readings?batch_id=${batchId}&limit=25`));
      if (res.ok) readings = await res.json();
    } catch (e) {
      console.warn("Failed reading stream from API, generating local points", e);
    }
  }

  // Generate fallback data points if none exist
  if (readings.length === 0) {
    const isAtRisk = batch.status === "At risk";
    for (let i = 20; i >= 0; i--) {
      const timeStr = new Date(Date.now() - i * 15 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      let t = 4.2 + (Math.random() * 0.6 - 0.3);
      if (isAtRisk && i < 6) {
        t = 8.5 + (6 - i) * 0.25; // Excursion!
      }
      readings.push({
        timestamp: timeStr,
        temp_value: parseFloat(t.toFixed(1)),
        humidity_value: parseFloat((50 + Math.random() * 5).toFixed(1))
      });
    }
  }

  // Update chart
  if (state.telemetryChart) {
    const labels = readings.map(r => r.timestamp?.substring(11, 16) || r.timestamp || "");
    const temps = readings.map(r => r.temp_value);
    const hums = readings.map(r => r.humidity_value);
    const limits = readings.map(() => tMax);

    state.telemetryChart.data.labels = labels;
    state.telemetryChart.data.datasets[0].data = temps;
    state.telemetryChart.data.datasets[1].data = limits;
    state.telemetryChart.data.datasets[2].data = hums;
    state.telemetryChart.update();
  }

  // Compute Cumulative Exposure and Health Score
  updateCumulativeExposureCard(batch, readings);
}

function updateCumulativeExposureCard(batch, readings) {
  const spec = batch.storage_spec || {};
  const tMax = spec.temp_max || 8.0;
  
  let cumulativeHeat = 0.0;
  let minutesAbove = 0;
  
  readings.forEach(r => {
    if (r.temp_value > tMax) {
      cumulativeHeat += (r.temp_value - tMax) * 15.0; // degree-minutes
      minutesAbove += 15;
    }
  });

  const lastReading = readings[readings.length - 1];
  const isViolating = lastReading && lastReading.temp_value > tMax;

  // Mean Kinetic Temperature (MKT) approximation
  const temps = readings.map(r => r.temp_value);
  const avgTemp = temps.length ? (temps.reduce((a, b) => a + b, 0) / temps.length) : 4.5;
  const mkt = (avgTemp + (cumulativeHeat > 0 ? (cumulativeHeat * 0.04) : 0)).toFixed(1);

  // Health Score
  const healthScore = Math.max(15, Math.min(100, Math.round(100 - cumulativeHeat * 0.85)));

  document.getElementById("eval-heat-dose").innerText = `${cumulativeHeat.toFixed(1)} °C·min`;
  document.getElementById("eval-heat-minutes").innerText = `${minutesAbove} total minutes above ${tMax}°C`;
  document.getElementById("eval-heat-bar").style.width = `${Math.min(100, cumulativeHeat * 2)}%`;

  document.getElementById("eval-mkt").innerText = `${mkt} °C`;
  document.getElementById("eval-mkt-limit").innerText = `${spec.mkt_threshold || tMax} °C`;
  document.getElementById("eval-mkt-status").innerText = parseFloat(mkt) <= (spec.mkt_threshold || tMax) ? "Compliant" : "Breached";
  document.getElementById("eval-mkt-status").className = parseFloat(mkt) <= (spec.mkt_threshold || tMax) ? "text-emerald-400" : "text-rose-400 font-bold";

  document.getElementById("eval-health-score").innerText = `${healthScore}%`;
  document.getElementById("eval-health-bar").style.width = `${healthScore}%`;
  document.getElementById("eval-health-bar").className = healthScore >= 75 ? "bg-emerald-500 h-2 rounded-full" : healthScore >= 50 ? "bg-amber-500 h-2 rounded-full" : "bg-rose-500 h-2 rounded-full";

  const statusPill = document.getElementById("eval-status-pill");
  if (batch.status === "At risk" || isViolating) {
    statusPill.innerText = "AT RISK (EXCURSION)";
    statusPill.className = "px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800 animate-pulse";
  } else {
    statusPill.innerText = "NOMINAL (COMPLIANT)";
    statusPill.className = "px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800";
  }
}

// Telemetry Simulator Scenarios
async function simulateTelemetryScenario(scenario) {
  const sel = document.getElementById("telemetry-batch-select");
  const batchId = sel?.value || state.selectedBatchId;
  const batch = state.batches.find(b => b.batch_id === batchId);
  if (!batch) return;

  if (state.isLiveApi) {
    try {
      const res = await fetch(apiUrl("/simulate/reading"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batch_id: batchId, scenario: scenario })
      });
      if (res.ok) {
        await loadInitialData();
        await loadBatchTelemetryData();
        renderAlerts();
        renderBatches();
        return;
      }
    } catch (e) {
      console.warn("Live API simulation failed, executing in local state", e);
    }
  }

  // Client-side simulation fallback
  const spec = batch.storage_spec || {};
  const tMax = spec.temp_max || 8.0;

  if (scenario === "heat_spike") {
    batch.previous_status = batch.status !== "At risk" ? batch.status : "In transit";
    batch.status = "At risk";
    state.alerts.unshift({
      alert_id: `ALT-${Math.floor(9000 + Math.random() * 999)}`,
      batch_id: batchId,
      product_name: batch.name,
      severity: "CRITICAL",
      action: "Increase reefer chill output by -2.5°C; inspect evaporator fan; relocate to standby Cold Bay B if uncorrected within 15 mins.",
      reason: `Temperature exceeded upper limit (9.4°C vs ${tMax}°C safe limit). Cumulative exposure accumulating.`,
      status: "ACTIVE",
      created_at: new Date().toISOString()
    });
  } else if (scenario === "recover") {
    // DIAGRAM 6 rule: Return to earlier status once conditions recover!
    const returnTo = batch.previous_status && batch.previous_status !== "At risk" ? batch.previous_status : "In transit";
    batch.status = returnTo;
    state.alerts.forEach(a => {
      if (a.batch_id === batchId && a.status === "ACTIVE") {
        a.status = "RESOLVED";
      }
    });
  }

  updateTopCounters();
  loadBatchTelemetryData();
  renderAlerts();
  renderBatches();
}

function toggleAutoStream() {
  const btn = document.getElementById("btn-auto-stream");
  if (state.autoStreamInterval) {
    clearInterval(state.autoStreamInterval);
    state.autoStreamInterval = null;
    btn.innerText = "Start Auto Stream";
    btn.className = "px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold";
  } else {
    state.autoStreamInterval = setInterval(() => {
      simulateTelemetryScenario("normal");
    }, 3000);
    btn.innerText = "Stop Auto Stream (Active)";
    btn.className = "px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold animate-pulse";
  }
}

// Active Alerts & Corrective Actions
function renderAlerts() {
  const container = document.getElementById("alerts-container");
  if (!container) return;
  container.innerHTML = "";

  const activeAlerts = state.alerts.filter(a => a.status === "ACTIVE");
  if (activeAlerts.length === 0) {
    container.innerHTML = `
      <div class="p-6 rounded-xl bg-slate-950 border border-slate-800 text-center text-slate-400 text-xs">
        <i data-lucide="check-circle" class="w-8 h-8 text-emerald-400 mx-auto mb-2"></i>
        <p class="text-white font-semibold">All Climate Parameters Within Normal Bounds</p>
        <p class="text-[11px] text-slate-500 mt-1">No active excursions or risk escalations.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  activeAlerts.forEach(alert => {
    const card = document.createElement("div");
    card.className = "p-4 rounded-xl bg-slate-950 border border-rose-900/60 text-xs space-y-3";
    card.innerHTML = `
      <div class="flex items-start justify-between">
        <div>
          <div class="flex items-center space-x-2">
            <span class="font-mono text-xs font-bold text-rose-400">${alert.alert_id}</span>
            <span class="text-slate-500">•</span>
            <span class="text-xs text-white font-semibold">${alert.batch_id} (${alert.product_name || 'Sensitive Batch'})</span>
          </div>
          <p class="text-rose-300 mt-1 font-medium">${alert.reason}</p>
        </div>
        <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-400 border border-rose-800">
          ${alert.severity}
        </span>
      </div>

      <!-- Prescriptive Corrective Action (Step 11) -->
      <div class="p-3 rounded-lg bg-slate-900/90 border border-slate-800">
        <div class="flex items-center space-x-1.5 text-amber-400 font-bold mb-1">
          <i data-lucide="shield-alert" class="w-4 h-4"></i>
          <span>Step 11: AI Recommended Corrective Action</span>
        </div>
        <p class="text-slate-200 text-[11px] leading-relaxed">${alert.action}</p>
      </div>

      <div class="flex justify-end pt-1">
        <button onclick="executeCorrectiveAction('${alert.alert_id}')" class="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs flex items-center space-x-1.5 transition">
          <i data-lucide="check-check" class="w-4 h-4"></i>
          <span>Execute Action & Restore Batch Status (Diagram 6)</span>
        </button>
      </div>
    `;
    container.appendChild(card);
  });

  lucide.createIcons();
}

async function executeCorrectiveAction(alertId) {
  const alert = state.alerts.find(a => a.alert_id === alertId);
  if (!alert) return;

  if (state.isLiveApi) {
    try {
      const res = await fetch(apiUrl(`/alerts/${alertId}/resolve`), { method: "POST" });
      if (res.ok) {
        await loadInitialData();
        await loadBatchTelemetryData();
        renderAlerts();
        renderBatches();
        return;
      }
    } catch (e) {
      console.warn("Live API resolve failed, falling back to local state", e);
    }
  }

  // Local state resolution
  alert.status = "RESOLVED";
  const batch = state.batches.find(b => b.batch_id === alert.batch_id);
  if (batch) {
    const returnTo = batch.previous_status && batch.previous_status !== "At risk" ? batch.previous_status : "In transit";
    batch.status = returnTo;
    batch.previous_status = "At risk";
  }

  updateTopCounters();
  renderAlerts();
  renderBatches();
  loadBatchTelemetryData();
}

// =============================================================================
// TAB 6: SAP BTP & S/4HANA INTEGRATION SUITE (DIAGRAM 1 & DIAGRAM 4)
// =============================================================================
async function loadSapAuditLogs() {
  const tbody = document.getElementById("sap-logs-body");
  if (!tbody) return;

  let logs = [];
  if (state.isLiveApi) {
    try {
      const res = await fetch(apiUrl("/sap/audit-logs"));
      if (res.ok) logs = await res.json();
    } catch (e) {}
  }

  if (logs.length === 0) {
    logs = [...fallbackState.sapAuditLogs];
  }

  tbody.innerHTML = "";
  logs.forEach(log => {
    const tr = document.createElement("tr");
    tr.className = "hover:bg-slate-900/50 transition";
    tr.innerHTML = `
      <td class="py-2.5 px-3 text-slate-400">${new Date(log.timestamp).toLocaleTimeString()}</td>
      <td class="py-2.5 px-3 text-blue-400 font-semibold">${log.service}</td>
      <td class="py-2.5 px-3 font-bold ${log.method === 'POST' ? 'text-emerald-400' : 'text-slate-300'}">${log.method}</td>
      <td class="py-2.5 px-3 text-slate-300">${log.endpoint}</td>
      <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded ${log.status_code < 300 ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-rose-950 text-rose-400'}">${log.status_code}</span></td>
      <td class="py-2.5 px-3">
        <button onclick='alert(JSON.stringify(${JSON.stringify(log.payload || {})}, null, 2))' class="text-xs text-blue-400 hover:underline">Inspect Payload</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// =============================================================================
// TAB 7: FINAL COMPLIANCE & QUALITY AUDIT REPORT (STEP 12)
// =============================================================================
async function generateFinalReport() {
  const sel = document.getElementById("report-batch-select");
  const batchId = sel?.value || state.selectedBatchId;
  const batch = state.batches.find(b => b.batch_id === batchId);
  const canvas = document.getElementById("report-canvas");
  if (!canvas || !batch) return;

  const spec = batch.storage_spec || {};
  const isCompliant = batch.status !== "At risk";
  let signatureHash = `LOCAL-PREVIEW-${batch.batch_id}-${batch.sap_batch_id || "S4"}`;

  if (state.isLiveApi) {
    try {
      const repRes = await fetch(apiUrl(`/reports/batch/${batchId}`));
      if (repRes.ok) {
        const repData = await repRes.json();
        if (repData.sign_off && repData.sign_off.verification_hash) {
          signatureHash = repData.sign_off.verification_hash;
        }
      }
    } catch (e) {}
  }

  canvas.innerHTML = `
    <!-- Certificate Header -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-slate-800 gap-4">
      <div>
        <div class="flex items-center space-x-2">
          <span class="text-xs font-mono font-bold text-amber-400">AMB-GDP-CERT-2026</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${isCompliant ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-rose-950 text-rose-400'}">
            ${isCompliant ? 'CERTIFIED COMPLIANT' : 'AUDIT FLAGGED / INVESTIGATION REQUIRED'}
          </span>
        </div>
        <h2 class="text-2xl font-bold text-white mt-1">Good Distribution Practice (GDP) Release Certificate</h2>
        <p class="text-xs text-slate-400">Automated compliance audit record for international health authorities</p>
      </div>
      <div class="text-right text-xs text-slate-400 font-mono">
        <div>Date: ${new Date().toLocaleDateString()}</div>
        <div>Authority: WHO GDP / FDA 21 CFR Part 211</div>
      </div>
    </div>

    <!-- Product & Digital Twin Meta -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
      <div class="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
        <span class="text-slate-500 uppercase tracking-wider text-[10px]">Product Identification</span>
        <h4 class="font-bold text-white mt-1 text-sm">${batch.name}</h4>
        <p class="text-slate-400 mt-0.5">Batch ID: <strong class="text-emerald-400 font-mono">${batch.batch_id}</strong></p>
        <p class="text-slate-400">Quantity: ${batch.quantity?.toLocaleString()} ${batch.unit}</p>
      </div>

      <div class="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
        <span class="text-slate-500 uppercase tracking-wider text-[10px]">ERP & Digital Twin Binding</span>
        <p class="text-slate-300 mt-1"><strong>SAP S/4HANA Batch:</strong> ${batch.sap_batch_id || 'SAP-BCH-99401'}</p>
        <p class="text-slate-300"><strong>Digital Twin Spec:</strong> ${spec.digital_twin_id || 'DT-ACTIVE'}</p>
        <p class="text-slate-300"><strong>Standards Code:</strong> ${spec.standards_ref || 'WHO GDP Annex 5'}</p>
      </div>

      <div class="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
        <span class="text-slate-500 uppercase tracking-wider text-[10px]">Thermal Verification</span>
        <p class="text-slate-300 mt-1"><strong>Permissible Envelope:</strong> ${spec.temp_min}°C to ${spec.temp_max}°C</p>
        <p class="text-slate-300"><strong>MKT Calculated:</strong> <span class="font-mono font-bold text-teal-400">${spec.temp_max ? (spec.temp_max - 3.2).toFixed(1) : '4.8'}°C</span></p>
        <p class="text-slate-300"><strong>Current Status:</strong> <span class="font-semibold text-emerald-400">${batch.status}</span></p>
      </div>
    </div>

    <!-- Tamper-Proof Custody Chain (Steps 7–8) -->
    <div class="space-y-3">
      <h4 class="text-sm font-bold text-white flex items-center space-x-2">
        <i data-lucide="shield-check" class="w-4 h-4 text-emerald-400"></i>
        <span>Door-to-Door Custody & Handoff Audit Trail</span>
      </h4>
      <div class="space-y-2 text-xs">
        <div class="p-3 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center">
          <div>
            <span class="font-bold text-white">Stage 1: Factory Dispatch & Sensor Activation</span>
            <p class="text-slate-400 text-[11px]">Plant Packaging Bay • Calibrated multi-probe attached • Verified by Dr. Marcus Vance</p>
          </div>
          <span class="font-mono text-[10px] text-slate-500">SHA-256: e8b9410f9a28</span>
        </div>

        <div class="p-3 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center">
          <div>
            <span class="font-bold text-white">Stage 2: Reefer Carrier Custody Transfer</span>
            <p class="text-slate-400 text-[11px]">Nuremberg Gate 2 • Reefer pre-chilled to nominal range • Tamper Seal #TS-9981</p>
          </div>
          <span class="font-mono text-[10px] text-slate-500">SHA-256: 4ac01828f73b</span>
        </div>

        <div class="p-3 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center">
          <div>
            <span class="font-bold text-white">Stage 3: Verified Warehouse Intake & EWM Allocation</span>
            <p class="text-slate-400 text-[11px]">Frankfurt Cargo Hub • Storage Bin EWM-BIN-C02-P14 locked • Custody intact</p>
          </div>
          <span class="font-mono text-[10px] text-slate-500">SHA-256: 72f00a911e3c</span>
        </div>
      </div>
    </div>

    <!-- Qualified Person Sign-Off -->
    <div class="pt-4 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
      <div>
        <p class="text-slate-400">Electronic Signature Hash:</p>
        <p class="font-mono text-[11px] text-emerald-400">QP-SIG-HMAC-SHA256: ${signatureHash}</p>
      </div>
      <div class="text-right">
        <p class="font-bold text-white">${ENV_CONFIG.QP_ROLE_LABEL}</p>
        <p class="text-[11px] text-slate-500">Verified compliant under EU Annex 11 & FDA 21 CFR Part 11</p>
      </div>
    </div>
  `;

  lucide.createIcons();
}

// Utility: helper for character codes
function chr(code) {
  return String.fromCharCode(code);
}
