/* =====================================================================
   auth.js - handles login.html and register.html
   ===================================================================== */

function showAlert(elId, message, type = "error") {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = message;
    el.className = `alert alert-${type} show`;
}

// ---------- Login form ----------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const btn = document.getElementById("loginBtn");

        btn.disabled = true;
        btn.textContent = "Signing in...";

        try {
            const res = await Api.login(email, password);
            Auth.saveSession(res);
            window.location.href = res.role === "ADMIN" ? "admin.html" : "dashboard.html";
        } catch (err) {
            showAlert("loginAlert", err.message, "error");
        } finally {
            btn.disabled = false;
            btn.textContent = "Sign In";
        }
    });
}

// ---------- Register form ----------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = document.getElementById("registerBtn");

        const payload = {
            fullName: document.getElementById("regFullName").value.trim(),
            registerNumber: document.getElementById("regRegisterNumber").value.trim(),
            department: document.getElementById("regDepartment").value,
            batchYear: parseInt(document.getElementById("regBatchYear").value, 10),
            email: document.getElementById("regEmail").value.trim(),
            password: document.getElementById("regPassword").value,
            phoneNumber: document.getElementById("regPhone").value.trim(),
            currentCompany: document.getElementById("regCompany").value.trim(),
            jobRole: document.getElementById("regJobRole").value.trim(),
            location: document.getElementById("regLocation").value.trim()
        };

        btn.disabled = true;
        btn.textContent = "Creating account...";

        try {
            const res = await Api.register(payload);
            if (res.success) {
                showAlert("registerAlert", "Registration successful! Please wait for admin approval, then log in.", "success");
                registerForm.reset();
                setTimeout(() => window.location.href = "index.html", 2200);
            } else {
                showAlert("registerAlert", res.message, "error");
            }
        } catch (err) {
            showAlert("registerAlert", err.message, "error");
        } finally {
            btn.disabled = false;
            btn.textContent = "Create Account";
        }
    });
}
