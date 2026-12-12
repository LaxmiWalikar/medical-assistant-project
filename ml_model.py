
from datetime import datetime
from collections import defaultdict
import random
import math

from sklearn.ensemble import RandomForestClassifier


FEATURES = [
    "missed_before",
    "snoozed_before",
    "dose_hour",
    "day_of_week"
]


def build_training_data(history):
    records = sorted(
        history,
        key=lambda row: row["scheduled_datetime"]
    )

    missed_counts = defaultdict(int)
    snoozed_counts = defaultdict(int)

    X = []
    y = []

    for record in records:
        medicine_id = record["medicine_id"]

        scheduled_time = datetime.fromisoformat(
            record["scheduled_datetime"]
        )

        features = [
            missed_counts[medicine_id],
            snoozed_counts[medicine_id],
            scheduled_time.hour,
            scheduled_time.weekday()
        ]

        status = record["status"]

        if status in ("Taken", "Missed"):
            X.append(features)
            y.append(1 if status == "Missed" else 0)

        if status == "Missed":
            missed_counts[medicine_id] += 1

        snoozed_counts[medicine_id] += int(
            record["snooze_count"] or 0
        )

    return X, y


def build_demo_training_data():
    X = []
    y = []

    rng = random.Random(42)

    for missed in range(7):
        for snoozed in range(4):
            for hour in range(24):
                for day in range(7):

                    score = (
                        -3.0
                        + missed * 0.85
                        + snoozed * 0.45
                        + (hour - 12) * 0.04
                        + (day - 3) * 0.08
                    )

                    probability = 1 / (
                        1 + math.exp(-score)
                    )

                    label = (
                        1 if rng.random() < probability else 0
                    )

                    X.append([
                        missed,
                        snoozed,
                        hour,
                        day
                    ])

                    y.append(label)

    return X, y


def train_model(X, y):
    model = RandomForestClassifier(
        n_estimators=150,
        max_depth=8,
        min_samples_leaf=8,
        random_state=42
    )

    model.fit(X, y)

    return model


def make_prediction(
    model,
    missed_before,
    snoozed_before,
    scheduled_time
):
    if isinstance(scheduled_time, str):
        scheduled_time = datetime.fromisoformat(
            scheduled_time
        )

    features = [[
        missed_before,
        snoozed_before,
        scheduled_time.hour,
        scheduled_time.weekday()
    ]]

    probabilities = model.predict_proba(features)[0]

    missed_index = list(model.classes_).index(1)

    probability = float(probabilities[missed_index])

    percentage = round(probability * 100, 2)

    if percentage < 30:
        risk = "Low"
    elif percentage < 60:
        risk = "Medium"
    else:
        risk = "High"

    return {
        "model_trained": True,
        "prediction_available": True,
        "risk": risk,
        "probability": percentage
    }


def predict_missed_dose(
    history,
    scheduled_time,
    medicine_id,
    demo_mode=True
):
    if isinstance(scheduled_time, str):
        scheduled_time = datetime.fromisoformat(
            scheduled_time
        )

    X, y = build_training_data(history)

    missed_samples = sum(y)
    taken_samples = len(y) - missed_samples

    medicine_history = [
        row for row in history
        if row["medicine_id"] == medicine_id
    ]

    missed_before = sum(
        1 for row in medicine_history
        if row["status"] == "Missed"
    )

    snoozed_before = sum(
        int(row["snooze_count"] or 0)
        for row in medicine_history
    )

    if (
        len(y) >= 12
        and missed_samples >= 3
        and taken_samples >= 3
    ):
        model = train_model(X, y)

        result = make_prediction(
            model,
            missed_before,
            snoozed_before,
            scheduled_time
        )

        result["prediction_source"] = "Real History"

        result["message"] = (
            "Prediction generated from recorded medicine history. "
            "This model is experimental and not clinically validated."
        )

        return result

    if demo_mode:
        demo_X, demo_y = build_demo_training_data()

        model = train_model(demo_X, demo_y)

        result = make_prediction(
            model,
            missed_before,
            snoozed_before,
            scheduled_time
        )

        result["prediction_source"] = "Synthetic Demo Data"

        result["message"] = (
            "DEMO ONLY: This illustrative prediction uses "
            "synthetic training data, not actual medicine history. "
            "It is not clinically validated."
        )

        return result

    return {
        "model_trained": False,
        "prediction_available": False,
        "prediction_source": "Insufficient Data",
        "risk": "Insufficient Data",
        "probability": None,
        "message": "More historical medicine records are required."
    }
