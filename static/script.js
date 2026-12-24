
/* =====================================
   MEDASSIST - MEDICINE AND REMINDER SYSTEM
===================================== */

let medicines = [];
let activeAlarmMedicine = null;
let reminderCheckRunning = false;
let caregiverAlertCheckRunning = false;
const shownCaregiverAlerts = new Set();

let audioContext = null;
let soundEnabled = false;
let alarmInterval = null;


// =====================================
// PAGE INITIALIZATION
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    loadMedicines();

    const medicineForm = document.getElementById("medicineForm");

    if (medicineForm) {
        medicineForm.addEventListener("submit", addMedicine);
    }

    const takenButton = document.getElementById("takenButton");
    const snoozeButton = document.getElementById("snoozeButton");
    const missedButton = document.getElementById("missedButton");
    const enableSoundButton = document.getElementById("enableSoundButton");

    if (takenButton) {
        takenButton.addEventListener("click", () => updateActiveReminder("Taken"));
    }

    if (snoozeButton) {
        snoozeButton.addEventListener("click", snoozeActiveReminder);
    }

    if (missedButton) {
        missedButton.addEventListener("click", handleNotAvailable);
    }

    if (enableSoundButton) {
        enableSoundButton.addEventListener("click", enableReminderSound);
    }

    requestNotificationPermission();

    if (document.getElementById("reminderList")) {
        checkDailyReminders();
        setInterval(checkDailyReminders, 15000);
    }

    if (document.getElementById("reminderList") ||
        document.getElementById("caregiverAlertList") ||
        document.getElementById("alertList")) {
        checkCaregiverAlerts();
        setInterval(checkCaregiverAlerts, 30000);
    }
});


// =====================================
// NOTIFICATION PERMISSION
// =====================================

function requestNotificationPermission() {

    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }
}


// =====================================
// ENABLE REMINDER SOUND
// =====================================

async function enableReminderSound() {

    try {

        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) {
            alert("Your browser does not support alarm sound.");
            return;
        }

        if (!audioContext) {
            audioContext = new AudioContextClass();
        }

        if (audioContext.state === "suspended") {
            await audioContext.resume();
        }

        soundEnabled = true;

        playAlarmTone();

        const soundStatus = document.getElementById("soundStatus");

        if (soundStatus) {
            soundStatus.textContent = "Reminder sound enabled successfully!";
        }

        const button = document.getElementById("enableSoundButton");

        if (button) {
            button.textContent = "Sound Enabled";
        }

        if (activeAlarmMedicine) {
            startAlarmSound();
        }

    } catch (error) {

        console.error("Sound enable error:", error);
        alert("Unable to enable sound. Please try again.");

    }
}


// =====================================
// PLAY ALARM TONE
// =====================================

function playAlarmTone() {

    if (!soundEnabled || !audioContext) return;
    if (audioContext.state !== "running") return;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime);

    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.35);
}


// =====================================
// START REPEATING ALARM
// =====================================

function startAlarmSound() {

    if (!soundEnabled || alarmInterval) return;

    playAlarmTone();

    alarmInterval = setInterval(() => {
        playAlarmTone();
    }, 1200);
}


// =====================================
// STOP ALARM SOUND
// =====================================

function stopAlarmSound() {

    if (alarmInterval) {
        clearInterval(alarmInterval);
        alarmInterval = null;
    }
}

// =====================================
// ADD MEDICINE
// =====================================

async function addMedicine(event) {

    event.preventDefault();

    const name = document.getElementById("medicineName")?.value.trim();
    const dosage = document.getElementById("dosage")?.value.trim();
    const time = document.getElementById("medicineTime")?.value;

    if (!name || !dosage || !time) {
        alert("Please fill in all medicine details.");
        return;
    }

    try {

        const response = await fetch("/add_medicine", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name, dosage, time,
                strength: document.getElementById("strength")?.value.trim(),
                manufacturer: document.getElementById("manufacturer")?.value.trim(),
                expiry_date: document.getElementById("expiryDate")?.value.trim()
            })
        });

        const result = await readServerResponse(response);

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to add medicine.");
        }

        alert("Medicine added successfully!");

        document.getElementById("medicineForm").reset();

        await loadMedicines();

    } catch (error) {

        console.error("Add medicine error:", error);
        alert(error.message);

    }
}


// =====================================
// COMMON SERVER RESPONSE HANDLER
// =====================================

async function readServerResponse(response) {

    const responseText = await response.text();

    console.log("Server status:", response.status);
    console.log("Server response:", responseText);

    try {

        return JSON.parse(responseText);

    } catch (error) {

        console.error("Invalid JSON response:", responseText);

        throw new Error(
            `Server returned HTML or invalid JSON. HTTP status: ${response.status}. Check the VS Code terminal.`
        );

    }
}


// =====================================
// LOAD MEDICINES
// =====================================

async function loadMedicines() {

    try {

        const response = await fetch("/get_medicines");

        if (!response.ok) {
            throw new Error("Unable to load medicines.");
        }

        const data = await readServerResponse(response);

        medicines = Array.isArray(data) ? data : [];

        displayMedicines();
        displayReminders();
        updateDashboardCounts();
        loadPredictions();

    } catch (error) {

        console.error("Load medicines error:", error);

    }
}

// =====================================
// DISPLAY MEDICINES
// =====================================

function displayMedicines() {

    const medicineList = document.getElementById("medicineList");

    if (!medicineList) return;

    medicineList.innerHTML = "";

    if (medicines.length === 0) {
        medicineList.innerHTML = "<p>No medicines added yet.</p>";
        return;
    }

    medicines.forEach(medicine => {

        const card = document.createElement("div");
        card.className = "medicine-card";

        card.innerHTML = `
            <div>
                <h3 translate="no">${escapeHTML(medicine.name)}</h3>
                <p>Dosage: ${escapeHTML(medicine.dosage)}</p>
                <p>Time: ${escapeHTML(medicine.time)}</p>
                ${[["Strength", medicine.strength], ["Manufacturer", medicine.manufacturer], ["Expiry date", medicine.expiry_date]]
                    .filter(([, v]) => v).map(([k, v]) => `<p>${k}: ${escapeHTML(v)}</p>`).join("")}
                <p>Status: ${escapeHTML(medicine.status || "Upcoming")}</p>
            </div>

            <button class="delete-button">Delete</button>
        `;

        card.querySelector(".delete-button").addEventListener("click", () => {
            deleteMedicine(medicine.id);
        });

        medicineList.appendChild(card);

    });
}


// =====================================
// DISPLAY REMINDERS
// =====================================

function displayReminders() {

    const reminderList = document.getElementById("reminderList");

    if (!reminderList) return;

    reminderList.innerHTML = "";

    if (medicines.length === 0) {
        reminderList.innerHTML =
            "<p>No reminders available. Add a medicine to get started.</p>";
        return;
    }

    medicines.forEach(medicine => {

        const card = document.createElement("div");
        card.className = "reminder-card";

        card.innerHTML = `
            <div>
                <h3 translate="no">${escapeHTML(medicine.name)}</h3>
                <p>Dosage: ${escapeHTML(medicine.dosage)}</p>
                <p>Scheduled time: ${escapeHTML(medicine.time)}</p>
                <p>Status: ${escapeHTML(medicine.status || "Upcoming")}</p>
            </div>
        `;

        reminderList.appendChild(card);

    });
}


// =====================================
// DASHBOARD COUNTS
// =====================================

function updateDashboardCounts() {

    const total = medicines.length;

    const taken = medicines.filter(
        medicine => medicine.status === "Taken"
    ).length;

    const missed = medicines.filter(
        medicine => medicine.status === "Missed"
    ).length;

    const upcoming = medicines.filter(
        medicine => medicine.status !== "Taken" &&
                    medicine.status !== "Missed"
    ).length;

    setText("totalCount", total);
    setText("takenCount", taken);
    setText("missedCount", missed);
    setText("upcomingCount", upcoming);

    setText("reminderTotal", total);
    setText("reminderUpcoming", upcoming);
    setText("reminderCount", total);
}


function setText(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}


// =====================================
// DELETE MEDICINE
// =====================================

async function deleteMedicine(id) {

    if (!confirm("Are you sure you want to delete this medicine?")) return;

    try {

        const response = await fetch(`/delete_medicine/${id}`, {
            method: "DELETE"
        });

        const result = await readServerResponse(response);

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to delete medicine.");
        }

        await loadMedicines();

    } catch (error) {

        console.error("Delete error:", error);
        alert(error.message);

    }
}

// =====================================
// CHECK DAILY REMINDERS
// =====================================

async function checkDailyReminders() {

    if (reminderCheckRunning || activeAlarmMedicine) return;

    reminderCheckRunning = true;

    try {

        await loadMedicines();

        const now = new Date();

        for (const medicine of medicines) {

            if (medicine.status === "Taken" ||
                medicine.status === "Missed") continue;

            if (medicine.status === "Snoozed") {

                if (!medicine.snoozed_until) continue;

                const snoozeTime = new Date(
                    medicine.snoozed_until.replace(" ", "T")
                );

                if (now >= snoozeTime) {

                    const response = await fetch(`/update_status/${medicine.id}`, {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({ status: "Upcoming" })
                    });

                    if (!response.ok) continue;

                    await loadMedicines();

                    const refreshed = medicines.find(
                        item => item.id === medicine.id
                    );

                    if (refreshed) {
                        await triggerMedicineAlarm(refreshed);
                    }

                    break;
                }

                continue;
            }

            const scheduledTime = getTodayTime(medicine.time);

            if (!scheduledTime || now < scheduledTime) continue;

            const attempts = Number(medicine.attempts || 0);

            if (attempts >= 3) continue;

            if (medicine.last_reminded) {

                const lastReminded = new Date(
                    medicine.last_reminded.replace(" ", "T")
                );

                const minutesPassed = (now - lastReminded) / 60000;

                if (minutesPassed < 5) continue;
            }

            await triggerMedicineAlarm(medicine);
            break;
        }

    } catch (error) {

        console.error("Reminder check error:", error);

    } finally {

        reminderCheckRunning = false;

    }
}


// =====================================
// GET TODAY'S SCHEDULED TIME
// =====================================

function getTodayTime(timeString) {

    if (!timeString) return null;

    const parts = timeString.split(":");

    if (parts.length < 2) return null;

    const date = new Date();

    date.setHours(Number(parts[0]));
    date.setMinutes(Number(parts[1]));
    date.setSeconds(0);
    date.setMilliseconds(0);

    return date;
}


// =====================================
// TRIGGER MEDICINE ALARM
// =====================================

async function triggerMedicineAlarm(medicine) {

    if (activeAlarmMedicine) return;

if (medicine.status === "Taken" ||
    medicine.status === "Missed") {
    return;
}

    activeAlarmMedicine = medicine;

    try {

        const response = await fetch(
            `/record_attempt/${medicine.id}`,
            { method: "POST" }
        );

        const result = await readServerResponse(response);

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to record reminder attempt.");
        }

        showAlarmPanel(medicine);
        sendBrowserNotification(medicine);
        startAlarmSound();

    } catch (error) {

        console.error("Alarm error:", error);
        activeAlarmMedicine = null;

    }
}

// =====================================
// SHOW ALARM PANEL
// =====================================

function showAlarmPanel(medicine) {

    const alarmBox = document.getElementById("alarmBox");

    if (alarmBox) {
        alarmBox.style.display = "block";
    }

    setText("alarmMedicineName", medicine.name);
    setText("alarmDosage", medicine.dosage);
}


// =====================================
// BROWSER NOTIFICATION
// =====================================

function sendBrowserNotification(medicine) {

    if (!("Notification" in window)) return;

    if (Notification.permission === "granted") {

        const notification = new Notification(
            t("MedAssist Medicine Reminder"),
            {
                body: `${t("Time to take your medicine:")} ${medicine.name} (${medicine.dosage})`
            }
        );

        notification.onclick = () => {
            window.focus();
            notification.close();
        };
    }
}


// =====================================
// TAKEN BUTTON
// =====================================


async function updateActiveReminder(status) {

    if (!activeAlarmMedicine) return;

    const medicineId = activeAlarmMedicine.id;

    // Stop the alarm immediately
    hideAlarmPanel();

    try {

        const response = await fetch(`/update_status/${medicineId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: status })
        });

        const result = await readServerResponse(response);

        if (!response.ok) {
            throw new Error(result.error || result.message || "Unable to update status.");
        }

        await loadMedicines();

        alert("Medicine marked as Taken successfully!");

    } catch (error) {

        console.error("Update status error:", error);
        alert(error.message);

    }
}


// =====================================
// NOT AVAILABLE - EMAIL CAREGIVER NOW
// =====================================


async function handleNotAvailable() {

    if (!activeAlarmMedicine) return;

    const medicineId = activeAlarmMedicine.id;

    // Stop sound immediately
    hideAlarmPanel();

    try {

        const response = await fetch(`/not_available/${medicineId}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            }
        });

        const result = await readServerResponse(response);

        if (!response.ok) {
            throw new Error(result.error || result.message || "Unable to notify caregiver.");
        }

        await loadMedicines();

        alert(
            result.email_sent
                ? t("Caregiver email sent successfully!")
                : `${t("Email failed.")} ${t(result.message)}`
        );

    } catch (error) {

        console.error("Caregiver notification error:", error);
        alert(error.message);

    }
}



// =====================================
// SNOOZE REMINDER
// =====================================


async function snoozeActiveReminder() {

    if (!activeAlarmMedicine) return;

    const medicineId = activeAlarmMedicine.id;

    // Stop sound immediately
    hideAlarmPanel();

    try {

        const response = await fetch(`/snooze_reminder/${medicineId}`, {
            method: "POST"
        });

        const result = await readServerResponse(response);

        if (!response.ok) {
            throw new Error(result.error || result.message || "Unable to snooze.");
        }

        await loadMedicines();

        alert("Reminder snoozed for 10 minutes.");

    } catch (error) {

        console.error("Snooze error:", error);
        alert(error.message);

    }
}


// =====================================
// HIDE ALARM PANEL
// =====================================

function hideAlarmPanel() {

    stopAlarmSound();

    activeAlarmMedicine = null;

    const alarmBox = document.getElementById("alarmBox");

    if (alarmBox) {
        alarmBox.style.display = "none";
    }
}

// =====================================
// CAREGIVER FOLLOW-UP CHECK
// =====================================

async function checkCaregiverAlerts() {

    if (caregiverAlertCheckRunning) return;

    caregiverAlertCheckRunning = true;

    try {

        const response = await fetch("/check_caregiver_alerts");

        if (!response.ok) return;

        const alerts = await readServerResponse(response);

        if (Array.isArray(alerts) && alerts.length > 0) {

            alerts.forEach(alertItem => {
                const alertKey = String(
                    alertItem.id ?? `${alertItem.name || "medicine"}-${alertItem.time || ""}`
                );

                // Prevent the same alert from popping up repeatedly.
                if (shownCaregiverAlerts.has(alertKey)) return;
                shownCaregiverAlerts.add(alertKey);

                window.alert(
                    `${t("Caregiver follow-up alert: not confirmed")}\n${alertItem.name || ""}`
                );
            });
        }

    } catch (error) {

        console.error("Caregiver alert check error:", error);

    } finally {

        caregiverAlertCheckRunning = false;

    }
}

// =====================================
// LOAD SYNTHETIC ML PREDICTIONS
// =====================================

async function loadPredictions() {

    const predictionList = document.getElementById("predictionList");

    if (!predictionList) return;

    try {

        predictionList.innerHTML = `
            <div class="prediction-card">
                <h3>Loading synthetic demonstration predictions...</h3>
                <p class="prediction-message">
                    Please wait while the Random Forest model generates demonstration results.
                </p>
            </div>
        `;

        const response = await fetch("/get_predictions");

        if (!response.ok) {
            throw new Error("Unable to load synthetic predictions.");
        }

        const predictions = await readServerResponse(response);

        displayPredictions(predictions);

    } catch (error) {

        console.error("Prediction error:", error);

        predictionList.innerHTML = `
            <div class="prediction-card">
                <h3>Prediction unavailable</h3>
                <p class="prediction-message">
                    Unable to connect to the synthetic ML prediction service.
                    Please refresh the page and try again.
                </p>
            </div>
        `;

    }
}


// =====================================
// DISPLAY SYNTHETIC ML PREDICTIONS
// =====================================

function displayPredictions(predictions) {

    const predictionList = document.getElementById("predictionList");

    if (!predictionList) return;

    predictionList.innerHTML = "";

    if (!Array.isArray(predictions) || predictions.length === 0) {

        predictionList.innerHTML = `
            <div class="prediction-card">
                <h3>No medicines found</h3>
                <p class="prediction-message">
                    Add a medicine to view its synthetic ML demonstration.
                </p>
            </div>
        `;

        return;
    }

    predictions.forEach(prediction => {

        const card = document.createElement("div");
        card.className = "prediction-card";

        const risk = prediction.risk || "Unavailable";

        let riskClass = "";

        if (risk === "Low") {
            riskClass = "risk-low";
        } else if (risk === "Medium") {
            riskClass = "risk-medium";
        } else if (risk === "High") {
            riskClass = "risk-high";
        }

        const probabilityText =
            prediction.probability !== null &&
            prediction.probability !== undefined
                ? `
                    <p class="prediction-message">
                        Synthetic demonstration probability:
                        <strong>${escapeHTML(prediction.probability)}%</strong>
                    </p>
                `
                : `
                    <p class="prediction-message">
                        Probability is currently unavailable.
                    </p>
                `;

        const modelStatus = prediction.model_trained
            ? "Random Forest model trained on synthetic data"
            : "Model unavailable";

        card.innerHTML = `
            <h3 translate="no">${escapeHTML(prediction.medicine_name)}</h3>

            <span class="risk-label ${riskClass}">
                ${escapeHTML(risk)} Risk
            </span>

            ${probabilityText}

            <p class="prediction-message">
                ${escapeHTML(prediction.message)}
            </p>

            <p class="prediction-note">
                ${escapeHTML(modelStatus)}
            </p>

            <p class="prediction-note">
                Source: ${escapeHTML(
                    prediction.prediction_source || "Synthetic Data – Demo Only"
                )}
            </p>
        `;

        predictionList.appendChild(card);

    });
}


// =====================================
// SAFE HTML TEXT
// =====================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });
}
