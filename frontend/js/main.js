/* =====================================================================
   main.js - shared utilities used across every page
   ===================================================================== */

// ---------- Theme (dark mode) ----------
const Theme = {
    init() {
        const saved = localStorage.getItem("alumni_theme") || "light";
        document.documentElement.setAttribute("data-theme", saved);
        this.updateToggleIcon(saved);
    },
    toggle() {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        const next = current === "light" ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("alumni_theme", next);
        this.updateToggleIcon(next);
    },
    updateToggleIcon(mode) {
        const el = document.getElementById("themeToggleIcon");
        if (el) el.textContent = mode === "dark" ? "☀️" : "🌙";
    }
};

// ---------- Toast notifications ----------
const Toast = {
    container() {
        let c = document.querySelector(".toast-container");
        if (!c) {
            c = document.createElement("div");
            c.className = "toast-container";
            document.body.appendChild(c);
        }
        return c;
    },
    show(message, type = "success") {
        const toast = document.createElement("div");
        toast.className = `toast ${type}`;
        toast.textContent = message;
        this.container().appendChild(toast);
        setTimeout(() => toast.remove(), 3500);
    }
};

// ---------- Auth guard ----------
const Auth = {
    isLoggedIn() { return !!localStorage.getItem("alumni_token"); },
    getRole() { return localStorage.getItem("alumni_role"); },
    getEmail() { return localStorage.getItem("alumni_email"); },

    saveSession({ token, role, email }) {
        localStorage.setItem("alumni_token", token);
        localStorage.setItem("alumni_role", role);
        localStorage.setItem("alumni_email", email);
    },

    logout() {
        localStorage.removeItem("alumni_token");
        localStorage.removeItem("alumni_role");
        localStorage.removeItem("alumni_email");
        window.location.href = "index.html";
    },

    // Call at the top of every protected page
    guard(requiredRole = null) {
        if (!this.isLoggedIn()) {
            window.location.href = "index.html";
            return;
        }
        if (requiredRole && this.getRole() !== requiredRole) {
            window.location.href = "dashboard.html";
        }
    }
};

// ---------- Sidebar (mobile toggle + active link) ----------
const Sidebar = {
    init() {
        const hamburger = document.getElementById("hamburger");
        const sidebar = document.querySelector(".sidebar");
        if (hamburger && sidebar) {
            hamburger.addEventListener("click", () => sidebar.classList.toggle("open"));
        }

        // Highlight current page link
        const current = window.location.pathname.split("/").pop();
        document.querySelectorAll(".nav-item[data-page]").forEach(item => {
            if (item.dataset.page === current) item.classList.add("active");
        });

        // Populate user email in sidebar footer if present
        const emailEl = document.getElementById("sidebarUserEmail");
        if (emailEl) emailEl.textContent = Auth.getEmail() || "";

        const logoutBtn = document.getElementById("logoutBtn");
        if (logoutBtn) logoutBtn.addEventListener("click", () => Auth.logout());
    }
};

// ---------- Init on every page ----------
document.addEventListener("DOMContentLoaded", () => {
    Theme.init();
    Sidebar.init();

    const themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn) themeBtn.addEventListener("click", () => Theme.toggle());
});

// ---------- Small helpers ----------
function initials(name = "") {
    return name.split(" ").filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
}

function debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}
