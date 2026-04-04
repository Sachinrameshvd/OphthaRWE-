from flask import Blueprint, request, jsonify
from backend.database import get_db
from backend.auth import decode_access_token

bcva_bp = Blueprint("bcva", __name__)

@bcva_bp.route("/", methods=["POST"])
def add_bcva():
    token = request.headers.get("Authorization")
    if not token:
        return jsonify({"error": "Token required"}), 401
    email, role = decode_access_token(token.split(" ")[1])
    if not email:
        return jsonify({"error": "Invalid token"}), 401
    data = request.json
    patient_id = data["patient_id"]
    bcva_value = data["bcva_value"]
    visit_date = data["visit_date"]
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO bcva (patient_id, bcva_value, visit_date) VALUES (?, ?, ?)",
        (patient_id, bcva_value, visit_date)
    )
    db.commit()
    return jsonify({"message": "BCVA added"})

@bcva_bp.route("/<patient_id>", methods=["GET"])
def get_bcva(patient_id):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM bcva WHERE patient_id = ?", (patient_id,))
    rows = cursor.fetchall()
    return jsonify([dict(row) for row in rows])