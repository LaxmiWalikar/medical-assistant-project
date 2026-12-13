from functools import lru_cache
import math
import random

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score
)


FEATURES = [
    "missed_before",
    "snoozed_before",
    "dose_hour",
    "day_of_week",
    "recent_missed_rate",
    "recent_snoozed_count"
]


# ==========================================
# GENERATE SYNTHETIC TRAINING DATA
# ==========================================

def build_synthetic_demo_data(
    n_samples=2000,
    random_state=42
):

    rng = random.Random(random_state)

    X = []
    y = []

    for _ in range(n_samples):

        missed_before = rng.randint(0, 8)
        snoozed_before = rng.randint(0, 8)
        dose_hour = rng.randint(0, 23)
        day_of_week = rng.randint(0, 6)

        recent_missed_rate = round(
            rng.uniform(0, 1), 2
        )

        recent_snoozed_count = rng.randint(0, 10)

        score = (
            -3.0
            + 0.45 * missed_before
            + 0.20 * snoozed_before
            + 2.0 * recent_missed_rate
            + 0.12 * recent_snoozed_count
            + (0.45 if dose_hour < 6 else 0)
            + (0.20 if dose_hour >= 22 else 0)
        )

        probability = 1 / (1 + math.exp(-score))

        label = 1 if rng.random() < probability else 0

        X.append([
            missed_before,
            snoozed_before,
            dose_hour,
            day_of_week,
            recent_missed_rate,
            recent_snoozed_count
        ])

        y.append(label)

    return X, y


# ==========================================
# TRAIN RANDOM FOREST MODEL
# ==========================================

def train_model(X, y):

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=8,
        min_samples_leaf=3,
        class_weight="balanced",
        random_state=42
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    print("\nSYNTHETIC RANDOM FOREST EVALUATION")
    print("----------------------------------")
    print("Training records:", len(X_train))
    print("Testing records:", len(X_test))
    print("Accuracy:", accuracy_score(y_test, predictions))
    print(
        "Precision:",
        precision_score(y_test, predictions, zero_division=0)
    )
    print(
        "Recall:",
        recall_score(y_test, predictions, zero_division=0)
    )
    print(
        "F1 Score:",
        f1_score(y_test, predictions, zero_division=0)
    )

    # Train the final model on all synthetic records.
    model.fit(X, y)

    return model


# ==========================================
# TRAIN MODEL ONLY ONCE
# ==========================================

@lru_cache(maxsize=1)
def train_synthetic_demo_model():

    X, y = build_synthetic_demo_data(
        n_samples=2000,
        random_state=42
    )

    print("\nSYNTHETIC DATA MODEL")
    print("--------------------")
    print("Total synthetic records:", len(X))
    print("Missed labels:", sum(y))
    print("Taken labels:", len(y) - sum(y))

    return train_model(X, y)


# ==========================================
# GENERATE SYNTHETIC INPUT FOR A MEDICINE
# ==========================================

def build_synthetic_prediction_input(medicine_id):

    # Each medicine gets a repeatable artificial scenario.
    rng = random.Random(10000 + int(medicine_id))

    return [[
        rng.randint(0, 8),
        rng.randint(0, 8),
        rng.randint(0, 23),
        rng.randint(0, 6),
        round(rng.uniform(0, 1), 2),
        rng.randint(0, 10)
    ]]


# ==========================================
# PREDICT USING SYNTHETIC DATA ONLY
# ==========================================

def predict_synthetic_medicine(medicine_id):

    model = train_synthetic_demo_model()

    features = build_synthetic_prediction_input(
        medicine_id
    )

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
        "prediction_source": "Synthetic Data – Demo Only",
        "risk": risk,
        "probability": percentage,
        "message": (
            "This demonstration prediction was generated "
            "using a Random Forest model trained on artificial "
            "data. It does not represent actual medicine-taking "
            "behaviour or provide medical advice."
        )
    }