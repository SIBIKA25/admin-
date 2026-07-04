/* =====================================================================
   dashboard.js - powers dashboard.html
   Uses Chart.js (loaded via CDN in the HTML) for interactive charts.
   ===================================================================== */

document.addEventListener("DOMContentLoaded", async () => {
    if (!document.getElementById("dashboardRoot")) return;
    Auth.guard();

    try {
        const summary = await Api.getDashboardSummary();
        renderStatCards(summary);
        renderDepartmentChart(summary.departmentWise);
        renderBatchChart(summary.batchWise);
        renderRecentActivity(summary.recentActivity);
    } catch (err) {
        Toast.show("Failed to load dashboard: " + err.message, "error");
    }

    // Predictive insights from the Python analytics microservice (optional enhancement)
    try {
        const trend = await Api.getPredictedTrend(3);
        renderPredictionPanel(trend);
    } catch (err) {
        // Analytics microservice may not be running - fail silently on dashboard
        console.warn("Analytics service unavailable:", err.message);
    }
});

function renderStatCards(summary) {
    const deptCount = Object.keys(summary.departmentWise || {}).length;
    const batchCount = Object.keys(summary.batchWise || {}).length;

    document.getElementById("totalAlumniCount").textContent = summary.totalAlumni ?? 0;
    document.getElementById("totalDeptCount").textContent = deptCount;
    document.getElementById("totalBatchCount").textContent = batchCount;
    document.getElementById("recentActivityCount").textContent = (summary.recentActivity || []).length;
}

function renderDepartmentChart(data = {}) {
    const ctx = document.getElementById("departmentChart");
    if (!ctx) return;
    new Chart(ctx, {
        type: "bar",
        data: {
            labels: Object.keys(data),
            datasets: [{
                label: "Alumni Count",
                data: Object.values(data),
                backgroundColor: "rgba(79, 70, 229, 0.75)",
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
        }
    });
}

function renderBatchChart(data = {}) {
    const ctx = document.getElementById("batchChart");
    if (!ctx) return;
    new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: Object.keys(data),
            datasets: [{
                data: Object.values(data),
                backgroundColor: ["#4f46e5", "#06b6d4", "#22c55e", "#f59e0b", "#ef4444", "#818cf8", "#67e8f9"]
            }]
        },
        options: { responsive: true, plugins: { legend: { position: "bottom" } } }
    });
}

function renderRecentActivity(list = []) {
    const container = document.getElementById("recentActivityList");
    if (!container) return;

    if (!list.length) {
        container.innerHTML = `<div class="empty-state">No recent alumni activity yet.</div>`;
        return;
    }

    container.innerHTML = list.map(a => `
        <div class="nav-item" style="cursor:default;">
            <span class="avatar" style="margin-right:12px;">${initials(a.fullName)}</span>
            <div style="flex:1;">
                <div style="font-weight:600; color:var(--text);">${a.fullName}</div>
                <div class="text-muted" style="font-size:12px;">${a.department} · Batch ${a.batchYear}</div>
            </div>
        </div>
    `).join("");
}

function renderPredictionPanel(trend) {
    const el = document.getElementById("predictionPanel");
    if (!el || trend.error) return;

    const rows = (trend.predicted || []).map(p =>
        `<div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--border);">
            <span class="text-muted">Batch ${p.batch_year}</span>
            <strong>${p.predicted_count} alumni (est.)</strong>
        </div>`
    ).join("");

    el.innerHTML = `<h3>Predicted Alumni Growth</h3>${rows || '<p class="text-muted">Not enough data yet.</p>'}`;
}
