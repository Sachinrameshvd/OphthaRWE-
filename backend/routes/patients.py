from flask import Blueprint, request, jsonify
from backend.database import get_db
from backend.auth import decode_access_token

patients_bp = Blueprint("patients", __name__)

@patients_bp.route("/", methods=["POST"])
def create_patient():
    token = request.headers.get("Authorization")
    if not token:
        return jsonify({"error": "Token required"}), 401
    email, role = decode_access_token(token.split(" ")[1])
    if not email or role not in ["admin", "doctor"]:
        return jsonify({"error": "Unauthorized"}), 403
    data = request.json
    age = data["age"]
    gender = data["gender"]
    diagnosis_code = data["diagnosis_code"]
    comorbidities = str(data["comorbidities"])  # JSON string
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO patients (age, gender, diagnosis_code, comorbidities) VALUES (?, ?, ?, ?)",
        (age, gender, diagnosis_code, comorbidities)
    )
    db.commit()
    return jsonify({"patient_id": cursor.lastrowid})

@patients_bp.route("/<patient_id>", methods=["GET"])
def get_patient(patient_id):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM patients WHERE patient_id = ?", (patient_id,))
    row = cursor.fetchone()
    if row:
        return jsonify(dict(row))
    return jsonify({"error": "Patient not found"}), 404 