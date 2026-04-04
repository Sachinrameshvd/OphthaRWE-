from .admin import admin_bp
from .analytics import analytics_bp
from .auth import auth_bp  # If auth is in routers, else from backend.auth
from .bcva import bcva_bp
from .main_routes import main_bp
from .patients import patients_bp

def register_routes(app):
    app.register_blueprint(main_bp)
    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(patients_bp, url_prefix="/patients")
    app.register_blueprint(analytics_bp, url_prefix="/analytics")
    app.register_blueprint(admin_bp, url_prefix="/admin")
    app.register_blueprint(bcva_bp, url_prefix="/bcva")