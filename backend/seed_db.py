import json
from datetime import datetime, timedelta
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from backend.main import Base, PatientDB, BCVADB, InjectionDB, PredictionDB

# Use same DB as main app
ENGINE = create_engine("sqlite:///./ophtha_rwe.db")
SessionLocal = sessionmaker(bind=ENGINE)

def seed():
    db = SessionLocal()
    Base.metadata.create_all(bind=ENGINE)
    
    if db.query(PatientDB).count() > 0:
        print("✅ Database already seeded. Skipping.")
        db.close()
        return
    
    # 1. Create Demo Patient 1: John Doe (Chronic nAMD)
    john = PatientDB(
        age=72,
        gender="M",
        diagnosis_code="H35.31",
        comorbidities=json.dumps({"diabetes": True, "hypertension": True}),
        genomic_markers=json.dumps({"CFH": "Risk", "ARMS2": "High Risk"})
    )
    db.add(john)
    db.flush() # Get ID
    
    # Historical BCVA for John (Showing decline)
    base_date = datetime.now() - timedelta(days=365)
    for i in range(6):
        db.add(BCVADB(
            patient_id=john.patient_id,
            bcva_value=85 - (i * 3) + (i % 2), # 85 -> 70 path
            visit_date=(base_date + timedelta(days=i*60)).date()
        ))
        
    # Injection history for John (Frequent burden)
    for i in range(8):
        db.add(InjectionDB(
            patient_id=john.patient_id,
            drug_name="Eylea",
            injection_date=(base_date + timedelta(days=i*45)).date()
        ))
        
    # A past prediction for John
    db.add(PredictionDB(
        prediction_id="PRED_JOHN_001",
        patient_id=john.patient_id,
        risk_3yr=0.85,
        tachyphylaxis_prob=0.72,
        recommended_interval=4, # Baseline interval
        confidence=0.92,
        risk_category="High",
        recommendation="Consider switching to Vabysmo or Faricimab due to suspected tachyphylaxis.",
        feature_contributions=json.dumps({"injection_burden": 0.4, "bcva_trend": 0.3, "age": 0.15}),
        inference_time_ms=124.5
    ))

    # 2. Create Demo Patient 2: Sarah Smith (Early Responsive)
    sarah = PatientDB(
        age=68,
        gender="F",
        diagnosis_code="H35.32",
        comorbidities=json.dumps({"hypertension": False}),
        genomic_markers=json.dumps({"CFH": "Normal", "ARMS2": "Normal"})
    )
    db.add(sarah)
    db.flush()
    
    # Sarah historical
    for i in range(4):
        db.add(BCVADB(
            patient_id=sarah.patient_id,
            bcva_value=75 + (i * 2), # Improving
            visit_date=(base_date + timedelta(days=i*90)).date()
        ))
        
    db.add(PredictionDB(
        prediction_id="PRED_SARAH_001",
        patient_id=sarah.patient_id,
        risk_3yr=0.15,
        tachyphylaxis_prob=0.05,
        recommended_interval=12, # Optimized long interval
        confidence=0.88,
        risk_category="Low",
        recommendation="Stable response. Extending interval to 12 weeks to reduce treatment burden.",
        feature_contributions=json.dumps({"bcva_stability": 0.5, "younger_age": 0.2}),
        inference_time_ms=98.2
    ))

    db.commit()
    print("✅ Database seeded with high-fidelity ophthalmic cases (A to Z complete).")
    db.close()

if __name__ == "__main__":
    seed()
