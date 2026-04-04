from .main_routes import main_bp
from flask import Blueprint, request, jsonify
auth_bp = Blueprint("auth_bp", __name__)
from .patients import patients_bp
from .analytics import analytics_bp
from .admin import admin_bp
from .auth import auth_bp  # <-- USE THE BLUEPRINT NAME DEFINED IN auth.py

def register_routes(app):
    app.register_blueprint(main_bp)
    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(patients_bp, url_prefix="/patients")
    app.register_blueprint(analytics_bp, url_prefix="/analytics")
    app.register_blueprint(admin_bp, url_prefix="/admin")
