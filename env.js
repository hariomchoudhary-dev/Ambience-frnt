/**
 * Runtime Frontend Environment Config
 * When served by Ambiance Python Backend (app.py), `/env.js` is dynamically
 * generated from `.env`. In standalone / static hosting, these defaults apply.
 */
window.__AMBIANCE_ENV__ = window.__AMBIANCE_ENV__ || {
  API_BASE_URL: "",
  API_PREFIX: "/api",
  APP_ENV: "standalone",
  QP_ROLE_LABEL: "Certified Qualified Person (QP) / S/4HANA Quality Lead",
  DEFAULT_BATCH_ID: "BAT-IN-VAX01",
  DEFAULT_COMPANY_ID: "CMP-IN-101"
};
