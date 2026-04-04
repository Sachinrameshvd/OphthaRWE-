import sqlite3
import random
from datetime import datetime, timedelta
import json

DB_PATH = '/Users/SAC project/OphthaRWE/ophtha_rwe.db'

def seed_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Initialize schema
    with open('/Users/SAC project/OphthaRWE/db/schema.sql', 'r') as f:
        schema_sql = f.read()
    cursor.executescript(schema_sql)

    
    # 1. Add some users (if not exists)
    cursor.execute("INSERT OR IGNORE INTO users (email, password_hash, role) VALUES ('admin@ophtharwe.com', 'dummy_hash', 'admin')")
    cursor.execute("INSERT OR IGNORE INTO users (email, password_hash, role) VALUES ('doctor@ophtharwe.com', 'dummy_hash', 'doctor')")
    
    # 2. Add patients
    patients_data = [
        (1, 65, 'Male', 'AMD (wAMD)', json.dumps({"hypertension": True, "diabetes_type_2": True})),
        (2, 72, 'Female', 'DME', json.dumps({"diabetes_type_2": True})),
        (3, 58, 'Male', 'RVO', json.dumps({"hyperlipidemia": True})),
        (4, 69, 'Female', 'AMD (wAMD)', json.dumps({"hypertension": True, "arthritis": True})),
        (5, 50, 'Female', 'DME', json.dumps({"diabetes_type_1": True})),
    ]
    
    cursor.executemany("INSERT OR IGNORE INTO patients (patient_id, age, gender, diagnosis_code, comorbidities) VALUES (?, ?, ?, ?, ?)", patients_data)
    
    # 3. Add BCVA (Best Corrected Visual Acuity) over time
    bcva_data = []
    base_date = datetime(2025, 1, 1)
    for p in patients_data:
        patient_id = p[0]
        base_val = random.uniform(0.3, 0.7)
        for i in range(5):
            date_val = base_date + timedelta(days=i*30)
            val = max(0.1, min(1.0, base_val + random.uniform(-0.1, 0.15)))
            bcva_data.append((patient_id, round(val, 2), date_val.strftime('%Y-%m-%d')))
            base_val = val
            
    cursor.executemany("INSERT INTO bcva (patient_id, bcva_value, visit_date) VALUES (?, ?, ?)", bcva_data)
    
    # 4. Add Injections
    drugs = ['Aflibercept', 'Ranibizumab', 'Bevacizumab', 'Faricimab']
    injections_data = []
    for p in patients_data:
        patient_id = p[0]
        for i in range(random.randint(2, 5)):
            date_val = base_date + timedelta(days=i*30)
            injections_data.append((patient_id, random.choice(drugs), date_val.strftime('%Y-%m-%d')))
            
    cursor.executemany("INSERT INTO injections (patient_id, drug_name, injection_date) VALUES (?, ?, ?)", injections_data)
    
    # 5. Add OCT Biomarkers
    oct_data = []
    for p in patients_data:
        patient_id = p[0]
        for i in range(random.randint(1, 4)):
            date_val = base_date + timedelta(days=i*30 + 5)
            oct_data.append((
                patient_id, 
                random.choice([True, False]), 
                random.choice([True, False]), 
                random.choice([True, False]), 
                random.choice([True, False]), 
                date_val.strftime('%Y-%m-%d')
            ))
            
    cursor.executemany("INSERT INTO oct_biomarkers (patient_id, irf, srf, hrf, hard_exudates, scan_date) VALUES (?, ?, ?, ?, ?, ?)", oct_data)
    
    # 6. Add Adverse Events
    ae_events = ['Endophthalmitis', 'Intraocular Inflammation', 'Retinal Detachment', 'Mild Pain']
    ae_data = []
    for _ in range(3):
        patient_id = random.choice(patients_data)[0]
        date_val = base_date + timedelta(days=random.randint(10, 100))
        severity = random.choice(['Mild', 'Moderate', 'Severe'])
        ae_data.append((patient_id, random.choice(ae_events), severity, date_val.strftime('%Y-%m-%d')))
        
    cursor.executemany("INSERT INTO adverse_events (patient_id, event_type, severity, event_date) VALUES (?, ?, ?, ?)", ae_data)

    conn.commit()
    conn.close()
    print("Database seeded with dummy data successfully.")

if __name__ == '__main__':
    seed_db()
