import os
from flask import Blueprint, request, jsonify
from passlib.context import CryptContext
import jwt
import datetime
import sqlite3
from backend.database import get_db

SECRET_KEY = os.getenv("SECRET_KEY", "OPHTHARWE_DEFAULT_DEV_SECRET")
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain, hashed):
    return pwd_context.verify(plain, hashed)

def create_access_token(email, role):
    expire = datetime.datetime.utcnow() + datetime.timedelta(hours=1)
    payload = {"sub": email, "role": role, "exp": expire}
    token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")
    return token

def decode_access_token(token):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload["sub"], payload["role"]
    except jwt.ExpiredSignatureError:
        return None, None
    except jwt.InvalidTokenError:
        return None, None

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/signup", methods=["POST"])
def signup():
    data = request.json
    email = data.get("email")
    password = data.get("password")
    role = data.get("role", "doctor")  # Default to doctor
    if not email or not password:
        return jsonify({"error": "Missing fields"}), 400
    hashed = hash_password(password)
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute(
            "INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)",
            (email, hashed, role)
        )
        db.commit()
        return jsonify({"message": "User created"}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "Email exists"}), 409

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT password_hash, role FROM users WHERE email = ?", (email,))
    row = cursor.fetchone()
    if row and verify_password(password, row[0]):
        token = create_access_token(email, row[1])
        return jsonify({"access_token": token, "role": row[1]})
    return jsonify({"error": "Invalid credentials"}), 401