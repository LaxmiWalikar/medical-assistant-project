const alertList = document.getElementById("caregiverAlertList");
const caregiverForm = document.getElementById("caregiverForm");

async function loadCaregiverDetails() {
    try {
        const response = await fetch("/caregiver_details");
        if (!response.ok) throw new Error("Unable to load caregiver details");
        const details = await response.json();
        document.getElementById("caregiverName").value = details.name || "";
        document.getElementById("caregiverEmail").value = details.email || "";
        document.getElementById("caregiverPhone").value = details.phone || "";
        document.getElementById("caregiverRelationship").value = details.relationship || "";
    } catch (error) {
        console.error(error);
    }
}

if (caregiverForm) {
    caregiverForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const message = document.getElementById("caregiverFormMessage");
        const payload = {
            name: document.getElementById("caregiverName").value.trim(),
            email: document.getElementById("caregiverEmail").value.trim(),
            phone: document.getElementById("caregiverPhone").value.trim(),
            relationship: document.getElementById("caregiverRelationship").value.trim()
        };
        try {
            const response = await fetch("/caregiver_details", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.message || "Unable to save details.");
            message.textContent = result.message;
            message.style.color = "green";
        } catch (error) {
            message.textContent = error.message;
            message.style.color = "#b42318";
        }
    });
}

async function loadCaregiverAlerts() {
    if (!alertList) return;
    try {
        const response = await fetch("/get_caregiver_alerts");
        if (!response.ok) throw new Error("Unable to load alerts");
        const alerts = await response.json();
        displayCaregiverAlerts(alerts);
    } catch (error) {
        alertList.textContent = "Unable to load caregiver alerts. Please refresh.";
        console.error(error);
    }
}

function displayCaregiverAlerts(alerts) {
    if (!alertList) return;
    if (!Array.isArray(alerts) || alerts.length === 0) {
        alertList.innerHTML = `<div class="empty-alerts"><div style="font-size:40px;">♥</div><h3>No caregiver alerts</h3><p>There are currently no medicine follow-up alerts.</p></div>`;
        return;
    }
    alertList.innerHTML = alerts.map(alert => {
        const resolved = alert.caregiver_status === "Resolved";
        const alertTime = alert.caregiver_alert_due ? new Date(alert.caregiver_alert_due).toLocaleString(document.documentElement.lang) : "Not available";
        return `<article class="caregiver-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <h3 translate="no">💊 ${escapeHTML(alert.name)}</h3>
                <span class="alert-status ${resolved ? "resolved" : ""}">${resolved ? "Resolved" : "Pending"}</span>
            </div>
            <p><strong>Dosage:</strong> ${escapeHTML(alert.dosage)}</p>
            <p><strong>Scheduled time:</strong> ${escapeHTML(alert.time)}</p>
            <p><strong>Reminder attempts:</strong> ${Number(alert.attempts) || 0}</p>
            <p><strong>Follow-up time:</strong> ${escapeHTML(alertTime)}</p>
            <p><strong>Medicine status:</strong> ${escapeHTML(alert.status)}</p>
            ${alert.caregiver_email_error ? `<p><strong>Email status:</strong> ${escapeHTML(alert.caregiver_email_error)}</p>` : ""}
            <button type="button" onclick="resolveAlert(${Number(alert.id)})" ${resolved ? "disabled" : ""}>${resolved ? "Alert Resolved" : "Mark as Resolved"}</button>
        </article>`;
    }).join("");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
}

async function resolveAlert(id) {
    try {
        const response = await fetch(`/resolve_caregiver_alert/${id}`, { method: "POST" });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to resolve alert.");
        await loadCaregiverAlerts();
    } catch (error) {
        alert(error.message || "Unable to connect to the server.");
        console.error(error);
    }
}

loadCaregiverDetails();
loadCaregiverAlerts();
setInterval(loadCaregiverAlerts, 15000);
