/* =====================================================================
   api.js - Central API client for the Alumni Data Management Platform
   Talks to: Spring Boot backend (port 8080) + Flask analytics (port 5000)
   ===================================================================== */

const API_BASE = "http://localhost:8080/api";
const ANALYTICS_BASE = "http://localhost:5000/api/analytics";

const Api = {
    token() {
        return localStorage.getItem("alumni_token");
    },

    async request(path, { method = "GET", body = null, auth = true, base = API_BASE } = {}) {
        const headers = { "Content-Type": "application/json" };
        if (auth && this.token()) {
            headers["Authorization"] = `Bearer ${this.token()}`;
        }

        const res = await fetch(`${base}${path}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : null
        });

        let data = null;
        try { data = await res.json(); } catch (_) { /* no JSON body */ }

        if (!res.ok) {
            const message = (data && data.message) || (data && data.error) || `Request failed (${res.status})`;
            throw new Error(message);
        }
        return data;
    },

    // ---------- Auth ----------
    login(email, password) {
        return this.request("/auth/login", { method: "POST", body: { email, password }, auth: false });
    },
    register(payload) {
        return this.request("/auth/register", { method: "POST", body: payload, auth: false });
    },

    // ---------- Alumni CRUD ----------
    getAllAlumni() { return this.request("/alumni"); },
    getAlumniById(id) { return this.request(`/alumni/${id}`); },
    createAlumni(dto) { return this.request("/alumni", { method: "POST", body: dto }); },
    updateAlumni(id, dto) { return this.request(`/alumni/${id}`, { method: "PUT", body: dto }); },
    deleteAlumni(id) { return this.request(`/alumni/${id}`, { method: "DELETE" }); },
    searchAlumni(params) {
        const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
        return this.request(`/alumni/search?${qs.toString()}`);
    },

    // ---------- Dashboard ----------
    getDashboardSummary() { return this.request("/dashboard/summary"); },

    // ---------- Admin ----------
    getPendingRegistrations() { return this.request("/admin/pending-registrations"); },
    approveUser(userId) { return this.request(`/admin/approve/${userId}`, { method: "PUT" }); },
    rejectUser(userId) { return this.request(`/admin/reject/${userId}`, { method: "PUT" }); },

    // ---------- Python Analytics microservice ----------
    getAnalyticsSummary() { return this.request("", { base: `${ANALYTICS_BASE}/summary`, auth: false }); },
    getPredictedTrend(years = 3) { return this.request("", { base: `${ANALYTICS_BASE}/predict-trend?years=${years}`, auth: false }); },
    getTopCompanies() { return this.request("", { base: `${ANALYTICS_BASE}/top-companies`, auth: false }); },
    getTopLocations() { return this.request("", { base: `${ANALYTICS_BASE}/top-locations`, auth: false }); },
    exportReportUrl() { return `${ANALYTICS_BASE}/export-report`; }
};
