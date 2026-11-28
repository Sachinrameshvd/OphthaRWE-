import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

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
    
    current_count = db.query(PatientDB).count()
    if current_count >= 200:
        print(f"✅ Database already has {current_count} patients. Skipping.")
        db.close()
        return

    print(f"🌱 Seeding database: current count {current_count}, adding more to reached 200...")
    
    # 1. Create Initial Demo Patients if DB is empty
    if current_count == 0:
        # John Doe (Chronic nAMD)
        john = PatientDB(
            age=72,
            gender="M",
            diagnosis_code="H35.31",
            comorbidities=json.dumps({"diabetes": True, "hypertension": True}),
            genomic_markers=json.dumps({"CFH": "Risk", "ARMS2": "High Risk"})
        )
        db.add(john)
        db.flush()
        
        base_date = datetime.now() - timedelta(days=365)
        for i in range(6):
            db.add(BCVADB(
                patient_id=john.patient_id,
                bcva_value=85 - (i * 3) + (i % 2), 
                visit_date=(base_date + timedelta(days=i*60)).date()
            ))
            
        for i in range(8):
            db.add(InjectionDB(
                patient_id=john.patient_id,
                drug_name="Eylea",
                injection_date=(base_date + timedelta(days=i*45)).date()
            ))
            
        db.add(PredictionDB(
            prediction_id=f"PRED_JOHN_{john.patient_id}",
            patient_id=john.patient_id,
            risk_3yr=0.85,
            tachyphylaxis_prob=0.72,
            recommended_interval=4,
            confidence=0.92,
            risk_category="High",
            recommendation="Consider switching to Vabysmo or Faricimab due to suspected tachyphylaxis.",
            feature_contributions=json.dumps({"injection_burden": 0.4, "bcva_trend": 0.3, "age": 0.15}),
            inference_time_ms=124.5
        ))

        # Sarah Smith (Early Responsive)
        sarah = PatientDB(
            age=68,
            gender="F",
            diagnosis_code="H35.32",
            comorbidities=json.dumps({"hypertension": False}),
            genomic_markers=json.dumps({"CFH": "Normal", "ARMS2": "Normal"})
        )
        db.add(sarah)
        db.flush()
        
        for i in range(4):
            db.add(BCVADB(
                patient_id=sarah.patient_id,
                bcva_value=75 + (i * 2),
                visit_date=(base_date + timedelta(days=i*90)).date()
            ))
            
        db.add(PredictionDB(
            prediction_id=f"PRED_SARAH_{sarah.patient_id}",
            patient_id=sarah.patient_id,
            risk_3yr=0.15,
            tachyphylaxis_prob=0.05,
            recommended_interval=12,
            confidence=0.88,
            risk_category="Low",
            recommendation="Stable response. Extending interval to 12 weeks to reduce treatment burden.",
            feature_contributions=json.dumps({"bcva_stability": 0.5, "younger_age": 0.2}),
            inference_time_ms=98.2
        ))

    # 3. Create Additional Dummy Patients to reach 10
    import random
    import uuid
    
    extra_needed = 200 - db.query(PatientDB).count()
    if extra_needed > 0:
        print(f"🧬 Generating {extra_needed} more patients...")
        diagnosis_codes = ["H35.31", "H35.32", "E11.3", "H36.0", "H35.33"]
        drugs = ["Eylea", "Lucentis", "Vabysmo", "Avastin"]
        
        for i in range(extra_needed):
            age = random.randint(55, 88)
            gender = random.choice(["M", "F"])
            diag = random.choice(diagnosis_codes)
            
            patient = PatientDB(
                age=age,
                gender=gender,
                diagnosis_code=diag,
                comorbidities=json.dumps({
                    "diabetes": random.random() > 0.6,
                    "hypertension": random.random() > 0.4,
                    "cardiovascular": random.random() > 0.8
                }),
                genomic_markers=json.dumps({
                    "CFH": random.choice(["Normal", "Risk", "High Risk"]),
                    "ARMS2": random.choice(["Normal", "Risk"])
                })
            )
            db.add(patient)
            db.flush()
            
            base_date = datetime.now() - timedelta(days=random.randint(300, 500))
            base_bcva = random.randint(60, 85)
            
            for v in range(random.randint(6, 10)):
                visit_date = (base_date + timedelta(days=v*45)).date()
                bcva_val = base_bcva + random.randint(-5, 5)
                db.add(BCVADB(
                    patient_id=patient.patient_id,
                    bcva_value=bcva_val,
                    visit_date=visit_date
                ))
                
                if random.random() > 0.3:
                    db.add(InjectionDB(
                        patient_id=patient.patient_id,
                        drug_name=random.choice(drugs),
                        injection_date=visit_date
                    ))

    db.commit()
    print(f"✅ Database seeded with {db.query(PatientDB).count()} high-fidelity ophthalmic cases.")
    db.close()

if __name__ == "__main__":
    seed()
