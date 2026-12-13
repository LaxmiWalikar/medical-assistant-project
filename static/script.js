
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

        const nameInput = document.getElementById("medicineName");
        const dosageInput = document.getElementById("dosage");
        const timeInput = document.getElementById("medicineTime");

        if (!nameInput || !dosageInput || !timeInput) {
            console.error("Missing form input:", {
                medicineName: !!nameInput,
                dosage: !!dosageInput,
                medicineTime: !!timeInput
            });

            alert("A medicine form field is missing. Check the HTML input IDs.");
            return;
        }

        const name = nameInput.value.trim();
        const dosage = dosageInput.value.trim();
        const time = timeInput.value;

        try {
            const response = await fetch("/add_medicine", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, dosage, time })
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

        if (!response.ok) {
            throw new Error("Unable to load medicines");
        }

        const medicines = await response.json();

        displayMedicines(medicines);
        displayReminders(medicines);
        updateDashboard(medicines);
        updateReminderSummary(medicines);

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

    if (!medicines || medicines.length === 0) {
        medicineList.innerHTML = "<p>No medicines added yet.</p>";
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

            <button onclick="deleteMedicine(${Number(medicine.id)})">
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

    if (!medicines || medicines.length === 0) {
        reminderList.innerHTML = "<p>No reminders available.</p>";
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
                <button onclick="updateMedicineStatus(${Number(medicine.id)}, 'Taken')">
                    ✓ Taken
                </button>

                <button onclick="updateMedicineStatus(${Number(medicine.id)}, 'Snoozed')">
                    Snooze
                </button>

                <button onclick="updateMedicineStatus(${Number(medicine.id)}, 'Missed')">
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
// LOAD SYNTHETIC ML PREDICTIONS
// ==========================================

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
            throw new Error("Unable to load synthetic predictions");
        }

        const predictions = await response.json();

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


// ==========================================
// DISPLAY SYNTHETIC ML PREDICTIONS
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
                    Add a medicine to view its synthetic ML demonstration.
                </p>
            </div>
        `;
        return;
    }

    predictions.forEach(function(prediction) {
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
            <h3>${escapeHTML(prediction.medicine_name)}</h3>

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
