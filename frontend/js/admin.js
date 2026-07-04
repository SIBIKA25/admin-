/* =====================================================================
   admin.js - powers admin.html (approvals, reports, stats)
   ===================================================================== */

document.addEventListener("DOMContentLoaded", async () => {
    if (!document.getElementById("adminRoot")) return;
    Auth.guard("ADMIN");

    await loadPendingApprovals();
    await loadAdminStats();

    document.getElementById("exportReportBtn")?.addEventListener("click", () => {
        window.open(Api.exportReportUrl(), "_blank");
    });
});

async function loadPendingApprovals() {
    const tbody = document.getElementById("pendingTableBody");
    try {
        const pending = await Api.getPendingRegistrations();
        if (!pending.length) {
            tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state">No pending registrations 🎉</div></td></tr>`;
            return;
        }
        tbody.innerHTML = pending.map(u => `
            <tr>
                <td>${u.email}</td>
                <td><span class="badge badge-warning">${u.status}</span></td>
                <td>${new Date(u.createdAt).toLocaleDateString()}</td>
                <td>
                    <div class="card-actions">
                        <button class="btn btn-success btn-sm" onclick="approveUser(${u.id})">Approve</button>
                        <button class="btn btn-danger btn-sm" onclick="rejectUser(${u.id})">Reject</button>
                    </div>
                </td>
            </tr>
        `).join("");
    } catch (err) {
        Toast.show("Failed to load pending registrations: " + err.message, "error");
    }
}

async function approveUser(id) {
    try {
        await Api.approveUser(id);
        Toast.show("User approved", "success");
        await loadPendingApprovals();
    } catch (err) {
        Toast.show("Approval failed: " + err.message, "error");
    }
}

async function rejectUser(id) {
    if (!confirm("Reject this registration?")) return;
    try {
        await Api.rejectUser(id);
        Toast.show("User rejected", "success");
        await loadPendingApprovals();
    } catch (err) {
        Toast.show("Rejection failed: " + err.message, "error");
    }
}

async function loadAdminStats() {
    try {
        const summary = await Api.getDashboardSummary();
        document.getElementById("adminTotalAlumni").textContent = summary.totalAlumni ?? 0;
        document.getElementById("adminTotalDepts").textContent = Object.keys(summary.departmentWise || {}).length;
    } catch (err) {
        console.warn("Stats load failed", err.message);
    }
}
