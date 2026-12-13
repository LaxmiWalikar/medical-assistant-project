from flask import (
    Flask,
    render_template,
    request,
    jsonify,
    redirect,
    url_for,
    session
)

from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

from functools import wraps
import sqlite3
import os

from ml_model import predict_synthetic_medicine


app = Flask(__name__)

app.secret_key = os.environ.get(
    "SECRET_KEY",
    "medassist-development-key"
)

DATABASE = "database.db"


# ==========================================
# LOGIN REQUIRED DECORATOR
# ==========================================

def login_required(route_function):

    @wraps(route_function)
    def wrapper(*args, **kwargs):

        if "user_id" not in session:
            return redirect(url_for("login"))

        return route_function(*args, **kwargs)

    return wrapper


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

    connection.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS medicines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            dosage TEXT NOT NULL,
            time TEXT NOT NULL,
            status TEXT DEFAULT 'Upcoming',
            user_id INTEGER,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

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

@app.route("/medicines")
@login_required
def medicines_page():

    return render_template("medicines.html")


@app.route("/reminders")
@login_required
def reminders_page():

    return render_template("reminders.html")


# ==========================================
# LOGIN AND REGISTER
# ==========================================

@app.route("/register", methods=["GET", "POST"])
def register():

    if request.method == "POST":

        name = request.form.get("name")
        email = request.form.get("email")
        password = request.form.get("password")
        confirm_password = request.form.get("confirm_password")

        if password != confirm_password:

            return render_template(
                "register.html",
                error="Passwords do not match"
            )

        connection = get_db_connection()

        try:

            connection.execute("""
                INSERT INTO users (name, email, password)
                VALUES (?, ?, ?)
            """, (
                name,
                email,
                generate_password_hash(password)
            ))

            connection.commit()

        except sqlite3.IntegrityError:

            connection.close()

            return render_template(
                "register.html",
                error="Email already registered"
            )

        connection.close()

        return redirect(url_for("login"))

    return render_template("register.html")


@app.route("/login", methods=["GET", "POST"])
def login():

    if request.method == "POST":

        email = request.form.get("email")
        password = request.form.get("password")

        connection = get_db_connection()

        user = connection.execute("""
            SELECT * FROM users
            WHERE email = ?
        """, (email,)).fetchone()

        connection.close()

        if user and check_password_hash(
            user["password"],
            password
        ):

            session["user_id"] = user["id"]

            return redirect(url_for("home"))

        return render_template(
            "login.html",
            error="Invalid email or password"
        )

    return render_template("login.html")


@app.route("/logout")
@login_required
def logout():

    session.clear()

    return redirect(url_for("login"))


@app.route("/")
@login_required
def home():

    return render_template("index.html")


# ==========================================
# ADD MEDICINE
# ==========================================

@app.route("/add_medicine", methods=["POST"])
@login_required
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
        INSERT INTO medicines (name, dosage, time, user_id)
        VALUES (?, ?, ?, ?)
    """, (
        name,
        dosage,
        medicine_time,
        session["user_id"]
    ))

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Medicine added successfully"
    })


# ==========================================
# GET ALL MEDICINES
# ==========================================

@app.route("/get_medicines", methods=["GET"])
@login_required
def get_medicines():

    connection = get_db_connection()

    medicines = connection.execute("""
        SELECT * FROM medicines
        WHERE user_id = ?
        ORDER BY id DESC
    """, (session["user_id"],)).fetchall()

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
@login_required
def delete_medicine(medicine_id):

    connection = get_db_connection()

    medicine = connection.execute("""
        SELECT id FROM medicines
        WHERE id = ? AND user_id = ?
    """, (
        medicine_id,
        session["user_id"]
    )).fetchone()

    if medicine is None:

        connection.close()

        return jsonify({
            "error": "Medicine not found"
        }), 404

    connection.execute("""
        DELETE FROM medicines
        WHERE id = ? AND user_id = ?
    """, (
        medicine_id,
        session["user_id"]
    ))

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
@login_required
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
        SELECT id, time FROM medicines
        WHERE id = ? AND user_id = ?
    """, (
        medicine_id,
        session["user_id"]
    )).fetchone()

    if medicine is None:

        connection.close()

        return jsonify({
            "error": "Medicine not found"
        }), 404

    from datetime import datetime, date, time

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

    connection.execute("""
        UPDATE medicines
        SET status = ?
        WHERE id = ? AND user_id = ?
    """, (
        status,
        medicine_id,
        session["user_id"]
    ))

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
# SYNTHETIC ML PREDICTION FOR ONE MEDICINE
# ==========================================

@app.route(
    "/predict_missed/<int:medicine_id>",
    methods=["GET"]
)
@login_required
def predict_missed(medicine_id):

    connection = get_db_connection()

    medicine = connection.execute("""
        SELECT id, name FROM medicines
        WHERE id = ? AND user_id = ?
    """, (
        medicine_id,
        session["user_id"]
    )).fetchone()

    connection.close()

    if medicine is None:

        return jsonify({
            "error": "Medicine not found"
        }), 404

    try:

        result = predict_synthetic_medicine(
            medicine_id
        )

        result["medicine_id"] = medicine["id"]
        result["medicine_name"] = medicine["name"]

        return jsonify(result)

    except Exception:

        app.logger.exception(
            "Synthetic prediction failed for medicine %s",
            medicine_id
        )

        return jsonify({
            "error": "Unable to generate synthetic prediction"
        }), 500


# ==========================================
# GET SYNTHETIC PREDICTIONS FOR ALL MEDICINES
# ==========================================


@app.route("/get_predictions", methods=["GET"])
@login_required
def get_predictions():

    connection = get_db_connection()

    medicines = connection.execute("""
        SELECT id, name
        FROM medicines
        WHERE user_id = ?
        ORDER BY id DESC
    """, (session["user_id"],)).fetchall()

    connection.close()

    predictions = []

    for medicine in medicines:
        try:
            result = predict_synthetic_medicine(medicine["id"])

            result["medicine_id"] = medicine["id"]
            result["medicine_name"] = medicine["name"]

            predictions.append(result)

        except Exception:
            app.logger.exception(
                "Synthetic prediction failed for medicine %s",
                medicine["id"]
            )

    return jsonify(predictions)



# ==========================================
# RUN APPLICATION
# ==========================================

if __name__ == "__main__":

    create_table()

    app.run(debug=True)