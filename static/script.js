
// ==========================================
// DOM ELEMENTS
// ==========================================

const medicineForm = document.getElementById("medicineForm");
const medicineList = document.getElementById("medicineList");
const reminderList = document.getElementById("reminderList");


// ==========================================
// ADD MEDICINE
// ==========================================

if (medicineForm) {

    medicineForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("medicineName").value.trim();
        const dosage = document.getElementById("dosage").value.trim();
        const time = document.getElementById("time").value;

        try {

            const response = await fetch("/add_medicine", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name,
                    dosage: dosage,
                    time: time
                })

            });

            const result = await response.json();

            if (!response.ok) {
                alert(result.error || "Unable to add medicine.");
                return;
            }

            alert("Medicine added successfully!");

            medicineForm.reset();

            loadMedicines();

        } catch (error) {

            console.error("Add medicine error:", error);
            alert("Something went wrong while adding medicine.");

        }

    });

}


// ==========================================
// LOAD MEDICINES
// ==========================================

async function loadMedicines() {

    try {

        const response = await fetch("/get_medicines");

        const medicines = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load medicines");
        }

        displayMedicines(medicines);
        displayReminders(medicines);
        updateDashboard(medicines);
        updateReminderSummary(medicines);

        // Load ML predictions
        loadPredictions();

    } catch (error) {

        console.error("Load medicines error:", error);

    }

}


// ==========================================
// DISPLAY MEDICINES
// ==========================================

function displayMedicines(medicines) {

    if (!medicineList) return;

    medicineList.innerHTML = "";

    if (medicines.length === 0) {

        medicineList.innerHTML = `
            <p>No medicines added yet.</p>
        `;

        return;
    }

    medicines.forEach(function(medicine) {

        const card = document.createElement("div");

        card.className = "medicine-card";

        card.innerHTML = `

            <h3>${escapeHTML(medicine.name)}</h3>

            <p>Dosage: ${escapeHTML(medicine.dosage)}</p>

            <p>Time: ${escapeHTML(medicine.time)}</p>

            <p>Status: ${escapeHTML(medicine.status)}</p>

            <button onclick="deleteMedicine(${medicine.id})">
                Delete
            </button>

        `;

        medicineList.appendChild(card);

    });

}


// ==========================================
// DISPLAY REMINDERS
// ==========================================

function displayReminders(medicines) {

    if (!reminderList) return;

    reminderList.innerHTML = "";

    if (medicines.length === 0) {

        reminderList.innerHTML = `
            <p>No reminders available.</p>
        `;

        return;
    }

    const sortedMedicines = [...medicines].sort(function(a, b) {

        return a.time.localeCompare(b.time);

    });

    sortedMedicines.forEach(function(medicine) {

        const card = document.createElement("div");

        card.className = "reminder-card";

        card.innerHTML = `

            <h3>${escapeHTML(medicine.name)}</h3>

            <p>Dosage: ${escapeHTML(medicine.dosage)}</p>

            <p>Time: ${escapeHTML(medicine.time)}</p>

            <p>Status: ${escapeHTML(medicine.status)}</p>

            <div class="reminder-actions">

                <button onclick="updateMedicineStatus(${medicine.id}, 'Taken')">
                    ✓ Taken
                </button>

                <button onclick="updateMedicineStatus(${medicine.id}, 'Snoozed')">
                    Snooze
                </button>

                <button onclick="updateMedicineStatus(${medicine.id}, 'Missed')">
                    ✕ Missed
                </button>

            </div>

        `;

        reminderList.appendChild(card);

    });

}


// ==========================================
// DELETE MEDICINE
// ==========================================

async function deleteMedicine(id) {

    if (!confirm("Are you sure you want to delete this medicine?")) {
        return;
    }

    try {

        const response = await fetch(`/delete_medicine/${id}`, {

            method: "DELETE"

        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Unable to delete medicine.");
            return;
        }

        alert("Medicine deleted successfully!");

        loadMedicines();

    } catch (error) {

        console.error("Delete error:", error);

    }

}


// ==========================================
// UPDATE MEDICINE STATUS
// ==========================================

async function updateMedicineStatus(id, status) {

    try {

        const response = await fetch(`/update_status/${id}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                status: status
            })

        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Unable to update status.");
            return;
        }

        alert(result.message);

        loadMedicines();

    } catch (error) {

        console.error("Status update error:", error);

    }

}


// ==========================================
// UPDATE DASHBOARD COUNTS
// ==========================================

function updateDashboard(medicines) {

    const totalCount = document.getElementById("totalCount");
    const takenCount = document.getElementById("takenCount");
    const upcomingCount = document.getElementById("upcomingCount");
    const missedCount = document.getElementById("missedCount");

    if (totalCount) {
        totalCount.textContent = medicines.length;
    }

    if (takenCount) {

        takenCount.textContent = medicines.filter(
            medicine => medicine.status === "Taken"
        ).length;

    }

    if (upcomingCount) {

        upcomingCount.textContent = medicines.filter(
            medicine => medicine.status === "Upcoming"
        ).length;

    }

    if (missedCount) {

        missedCount.textContent = medicines.filter(
            medicine => medicine.status === "Missed"
        ).length;

    }

}


// ==========================================
// UPDATE REMINDER SUMMARY
// ==========================================

function updateReminderSummary(medicines) {

    const reminderCount = document.getElementById("reminderCount");

    if (reminderCount) {
        reminderCount.textContent = medicines.length;
    }

}


// ==========================================
// MACHINE LEARNING PREDICTIONS
// ==========================================

async function loadPredictions() {

    const predictionList = document.getElementById("predictionList");

    // This element exists only on the dashboard
    if (!predictionList) return;

    try {

        predictionList.innerHTML = `
            <div class="prediction-card">
                <h3>Analysing medicine history...</h3>
            </div>
        `;

        const response = await fetch("/get_predictions");

        const predictions = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load predictions");
        }

        displayPredictions(predictions);

    } catch (error) {

        console.error("Prediction error:", error);

        predictionList.innerHTML = `
            <div class="prediction-card">
                <h3>Prediction unavailable</h3>
                <p class="prediction-message">
                    Unable to connect to the machine learning service.
                    Please refresh the page and try again.
                </p>
            </div>
        `;

    }

}


// ==========================================
// DISPLAY MACHINE LEARNING RESULTS
// ==========================================

function displayPredictions(predictions) {

    const predictionList = document.getElementById("predictionList");

    if (!predictionList) return;

    predictionList.innerHTML = "";

    if (!predictions || predictions.length === 0) {

        predictionList.innerHTML = `
            <div class="prediction-card">
                <h3>No medicines found</h3>
                <p class="prediction-message">
                    Add a medicine to view its prediction.
                </p>
            </div>
        `;

        return;
    }

    predictions.forEach(function(prediction) {

        const card = document.createElement("div");

        card.className = "prediction-card";

        let riskClass = "";

        if (prediction.risk === "Low") {
            riskClass = "risk-low";
        }

        else if (prediction.risk === "Medium") {
            riskClass = "risk-medium";
        }

        else if (prediction.risk === "High") {
            riskClass = "risk-high";
        }

        let probabilityText = "";

        if (prediction.probability !== null) {

            probabilityText = `
                <p class="prediction-message">
                    Predicted likelihood of missing a dose:
                    <strong>${prediction.probability}%</strong>
                </p>
            `;

        }

        let modelStatus = prediction.model_trained
            ? "Random Forest model trained"
            : "Waiting for sufficient historical data";

        card.innerHTML = `

            <h3>${escapeHTML(prediction.medicine_name)}</h3>

            <span class="risk-label ${riskClass}">
                ${escapeHTML(prediction.risk)}
            </span>

            ${probabilityText}

            <p class="prediction-message">
                ${escapeHTML(prediction.message)}
            </p>

            <p class="prediction-note">
                ${modelStatus}
            </p>

        `;

        predictionList.appendChild(card);

    });

}


// ==========================================
// HTML SAFETY HELPER
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(character) {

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


// ==========================================
// INITIALISE APPLICATION
// ==========================================

document.addEventListener("DOMContentLoaded", function() {

    loadMedicines();

});
