/* =====================================================================
   alumni.js - powers alumni-list.html (view, search/filter, add/edit/delete)
   ===================================================================== */

let currentAlumniList = [];
let editingId = null;

document.addEventListener("DOMContentLoaded", async () => {
    if (!document.getElementById("alumniTableBody")) return;
    Auth.guard();

    await loadAlumni();

    document.getElementById("searchInput")?.addEventListener("input", debounce(applyFilters, 350));
    document.getElementById("filterDepartment")?.addEventListener("change", applyFilters);
    document.getElementById("filterBatch")?.addEventListener("change", applyFilters);
    document.getElementById("filterLocation")?.addEventListener("input", debounce(applyFilters, 350));

    document.getElementById("addAlumniBtn")?.addEventListener("click", () => openModal());
    document.getElementById("modalCloseBtn")?.addEventListener("click", closeModal);
    document.getElementById("alumniForm")?.addEventListener("submit", handleFormSubmit);
});

async function loadAlumni() {
    try {
        currentAlumniList = await Api.getAllAlumni();
        renderTable(currentAlumniList);
        populateDepartmentFilter(currentAlumniList);
    } catch (err) {
        Toast.show("Failed to load alumni: " + err.message, "error");
    }
}

function populateDepartmentFilter(list) {
    const select = document.getElementById("filterDepartment");
    if (!select || select.options.length > 1) return;
    const depts = [...new Set(list.map(a => a.department))].sort();
    depts.forEach(d => {
        const opt = document.createElement("option");
        opt.value = d; opt.textContent = d;
        select.appendChild(opt);
    });
}

async function applyFilters() {
    const params = {
        name: document.getElementById("searchInput")?.value.trim(),
        department: document.getElementById("filterDepartment")?.value,
        batchYear: document.getElementById("filterBatch")?.value,
        location: document.getElementById("filterLocation")?.value.trim()
    };
    try {
        const results = await Api.searchAlumni(params);
        renderTable(results);
    } catch (err) {
        Toast.show("Search failed: " + err.message, "error");
    }
}

function renderTable(list) {
    const tbody = document.getElementById("alumniTableBody");
    if (!list.length) {
        tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state">No alumni records found.</div></td></tr>`;
        return;
    }

    tbody.innerHTML = list.map(a => `
        <tr>
            <td><span class="avatar">${initials(a.fullName)}</span>${a.fullName}</td>
            <td>${a.department}</td>
            <td>${a.batchYear}</td>
            <td>${a.currentCompany || "-"}</td>
            <td>${a.location || "-"}</td>
            <td>${a.email}</td>
            <td>
                <div class="card-actions">
                    <button class="btn btn-outline btn-sm" onclick="openModal(${a.id})">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteAlumni(${a.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join("");
}

function openModal(id = null) {
    editingId = id;
    const modal = document.getElementById("alumniModal");
    const form = document.getElementById("alumniForm");
    form.reset();

    document.getElementById("modalTitle").textContent = id ? "Edit Alumni" : "Add Alumni";

    if (id) {
        const a = currentAlumniList.find(x => x.id === id);
        if (a) {
            for (const key of Object.keys(a)) {
                const field = document.getElementById(`f_${key}`);
                if (field) field.value = a[key] ?? "";
            }
        }
    }
    modal.classList.add("show");
}

function closeModal() {
    document.getElementById("alumniModal").classList.remove("show");
}

async function handleFormSubmit(e) {
    e.preventDefault();
    const dto = {
        fullName: document.getElementById("f_fullName").value.trim(),
        registerNumber: document.getElementById("f_registerNumber").value.trim(),
        department: document.getElementById("f_department").value.trim(),
        batchYear: parseInt(document.getElementById("f_batchYear").value, 10),
        email: document.getElementById("f_email").value.trim(),
        phoneNumber: document.getElementById("f_phoneNumber").value.trim(),
        currentCompany: document.getElementById("f_currentCompany").value.trim(),
        jobRole: document.getElementById("f_jobRole").value.trim(),
        location: document.getElementById("f_location").value.trim(),
        linkedinUrl: document.getElementById("f_linkedinUrl")?.value.trim() || ""
    };

    try {
        if (editingId) {
            await Api.updateAlumni(editingId, dto);
            Toast.show("Alumni record updated", "success");
        } else {
            await Api.createAlumni(dto);
            Toast.show("Alumni record added", "success");
        }
        closeModal();
        await loadAlumni();
    } catch (err) {
        Toast.show("Save failed: " + err.message, "error");
    }
}

async function deleteAlumni(id) {
    if (!confirm("Delete this alumni record? This cannot be undone.")) return;
    try {
        await Api.deleteAlumni(id);
        Toast.show("Alumni record deleted", "success");
        await loadAlumni();
    } catch (err) {
        Toast.show("Delete failed: " + err.message, "error");
    }
}
