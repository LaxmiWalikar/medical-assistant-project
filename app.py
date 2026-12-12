
from flask import Flask, render_template, request, jsonify
import sqlite3
from datetime import datetime, date, time

from ml_model import predict_missed_dose

app = Flask(__name__)

DATABASE = "database.db"


# ==========================================
# DATABASE CONNECTION
# ==========================================

def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


# ==========================================
# CREATE DATABASE TABLES
# ==========================================

def create_table():

    connection = get_db_connection()

    # Medicine details
    connection.execute("""
        CREATE TABLE IF NOT EXISTS medicines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            dosage TEXT NOT NULL,
            time TEXT NOT NULL,
            status TEXT DEFAULT 'Upcoming'
        )
    """)

    # Historical dose records for ML training
    connection.execute("""
        CREATE TABLE IF NOT EXISTS dose_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            medicine_id INTEGER NOT NULL,
            scheduled_datetime TEXT NOT NULL,
            status TEXT NOT NULL,
            snooze_count INTEGER DEFAULT 0,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (medicine_id)
            REFERENCES medicines(id)
            ON DELETE CASCADE,

            UNIQUE(medicine_id, scheduled_datetime)
        )
    """)

    connection.commit()
    connection.close()


# ==========================================
# HTML PAGE ROUTES
# ==========================================

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/medicines")
def medicines_page():
    return render_template("medicines.html")


@app.route("/reminders")
def reminders_page():
    return render_template("reminders.html")


# ==========================================
# ADD MEDICINE
# ==========================================

@app.route("/add_medicine", methods=["POST"])
def add_medicine():

    data = request.get_json(silent=True) or {}

    name = data.get("name")
    dosage = data.get("dosage")
    medicine_time = data.get("time")

    if not name or not dosage or not medicine_time:
        return jsonify({
            "error": "All fields are required"
        }), 400

    connection = get_db_connection()

    connection.execute("""
        INSERT INTO medicines (name, dosage, time)
        VALUES (?, ?, ?)
    """, (name, dosage, medicine_time))

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Medicine added successfully"
    })


# ==========================================
# GET ALL MEDICINES
# ==========================================

@app.route("/get_medicines", methods=["GET"])
def get_medicines():

    connection = get_db_connection()

    medicines = connection.execute("""
        SELECT * FROM medicines
        ORDER BY id DESC
    """).fetchall()

    connection.close()

    return jsonify([
        dict(medicine) for medicine in medicines
    ])


# ==========================================
# DELETE MEDICINE
# ==========================================

@app.route(
    "/delete_medicine/<int:medicine_id>",
    methods=["DELETE"]
)
def delete_medicine(medicine_id):

    connection = get_db_connection()

    medicine = connection.execute(
        "SELECT id FROM medicines WHERE id = ?",
        (medicine_id,)
    ).fetchone()

    if medicine is None:
        connection.close()
        return jsonify({"error": "Medicine not found"}), 404

    connection.execute(
        "DELETE FROM medicines WHERE id = ?",
        (medicine_id,)
    )

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Medicine deleted successfully"
    })


# ==========================================
# UPDATE MEDICINE STATUS
# AND RECORD DOSE HISTORY
# ==========================================

@app.route(
    "/update_status/<int:medicine_id>",
    methods=["PUT"]
)
def update_status(medicine_id):

    data = request.get_json(silent=True) or {}
    status = data.get("status")

    allowed_statuses = [
        "Upcoming",
        "Taken",
        "Missed",
        "Snoozed"
    ]

    if status not in allowed_statuses:
        return jsonify({
            "error": "Invalid status"
        }), 400

    connection = get_db_connection()

    medicine = connection.execute("""
        SELECT id, time
        FROM medicines
        WHERE id = ?
    """, (medicine_id,)).fetchone()

    if medicine is None:
        connection.close()
        return jsonify({
            "error": "Medicine not found"
        }), 404

    # Get today's scheduled date and medicine time
    try:
        scheduled_time = time.fromisoformat(
            medicine["time"]
        )

    except ValueError:
        connection.close()
        return jsonify({
            "error": "Invalid medicine time in database"
        }), 400

    scheduled_datetime = datetime.combine(
        date.today(),
        scheduled_time
    ).isoformat(timespec="seconds")

    # Update current medicine status
    connection.execute("""
        UPDATE medicines
        SET status = ?
        WHERE id = ?
    """, (status, medicine_id))

    # Record or update the dose history.
    # Repeated snoozes update the same scheduled dose.
    connection.execute("""
        INSERT INTO dose_history (
            medicine_id,
            scheduled_datetime,
            status,
            snooze_count
        )
        VALUES (?, ?, ?, ?)

        ON CONFLICT(medicine_id, scheduled_datetime)
        DO UPDATE SET
            status = excluded.status,
            snooze_count =
                dose_history.snooze_count +
                CASE
                    WHEN excluded.status = 'Snoozed'
                    THEN 1
                    ELSE 0
                END,
            updated_at = CURRENT_TIMESTAMP
    """, (
        medicine_id,
        scheduled_datetime,
        status,
        1 if status == "Snoozed" else 0
    ))

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Status updated and dose history recorded"
    })


# ==========================================
# MACHINE LEARNING PREDICTION
# ==========================================

@app.route(
    "/predict_missed/<int:medicine_id>",
    methods=["GET"]
)
def predict_missed(medicine_id):

    connection = get_db_connection()

    medicine = connection.execute("""
        SELECT * FROM medicines
        WHERE id = ?
    """, (medicine_id,)).fetchone()

    if medicine is None:
        connection.close()
        return jsonify({
            "error": "Medicine not found"
        }), 404

    history_rows = connection.execute("""
        SELECT
            medicine_id,
            scheduled_datetime,
            status,
            snooze_count
        FROM dose_history
        ORDER BY scheduled_datetime ASC
    """).fetchall()

    history = [
        dict(row) for row in history_rows
    ]

    connection.close()

    try:
        scheduled_time = datetime.combine(
            date.today(),
            time.fromisoformat(medicine["time"])
        )

        result = predict_missed_dose(
            history,
            scheduled_time,
            medicine_id
        )

        result["medicine_name"] = medicine["name"]
        result["medicine_id"] = medicine_id

        return jsonify(result)

    except Exception as error:
        app.logger.exception(
            "Prediction failed for medicine %s",
            medicine_id
        )

        return jsonify({
            "error": "Unable to generate prediction",
            "details": str(error)
        }), 500


# ==========================================
# GET PREDICTIONS FOR ALL MEDICINES
# ==========================================

@app.route("/get_predictions", methods=["GET"])
def get_predictions():

    connection = get_db_connection()

    medicines = connection.execute("""
        SELECT * FROM medicines
        ORDER BY id DESC
    """).fetchall()

    history_rows = connection.execute("""
        SELECT
            medicine_id,
            scheduled_datetime,
            status,
            snooze_count
        FROM dose_history
        ORDER BY scheduled_datetime ASC
    """).fetchall()

    history = [
        dict(row) for row in history_rows
    ]

    connection.close()

    predictions = []

    for medicine in medicines:

        try:
            scheduled_time = datetime.combine(
                date.today(),
                time.fromisoformat(medicine["time"])
            )

            result = predict_missed_dose(
                history,
                scheduled_time,
                medicine["id"]
            )

            result["medicine_id"] = medicine["id"]
            result["medicine_name"] = medicine["name"]

            predictions.append(result)

        except Exception:
            app.logger.exception(
                "Prediction failed for medicine %s",
                medicine["id"]
            )

    return jsonify(predictions)


# ==========================================
# RUN APPLICATION
# ==========================================

if __name__ == "__main__":

    create_table()

    app.run(debug=True)
