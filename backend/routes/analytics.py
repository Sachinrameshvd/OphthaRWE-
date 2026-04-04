from flask import Blueprint, jsonify
from backend.ml.outcome_model import predict_outcome  # Hook to ML

analytics_bp = Blueprint("analytics", __name__)

@analytics_bp.route("/cohort_comparison", methods=["GET"])
def cohort_comparison():
    # Simulate analytics
    return jsonify({"drug_a": {"avg_bcva_gain": 0.15}, "drug_b": {"avg_bcva_gain": 0.12}})

@analytics_bp.route("/predict/<patient_id>", methods=["GET"])
def predict(patient_id):
    # Call ML model
    prediction = predict_outcome(patient_id)  # Dummy call
    return jsonify({"predicted_bcva_improvement": prediction})