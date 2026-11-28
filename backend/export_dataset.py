import csv
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from backend.main import PatientDB, BCVADB, InjectionDB

def export_datasets():
    # Setup DB connection
    engine = create_engine("sqlite:///./ophtha_rwe.db")
    Session = sessionmaker(bind=engine)
    db = Session()

    # Ensure test_data directory exists
    os.makedirs("test_data", exist_ok=True)

    # Export Patients
    patients = db.query(PatientDB).all()
    with open("test_data/patients_dataset.csv", "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["PatientID", "Age", "Gender", "DiagnosisCode", "Comorbidities", "GenomicMarkers"])
        for p in patients:
            writer.writerow([p.patient_id, p.age, p.gender, p.diagnosis_code, p.comorbidities, p.genomic_markers])
    
    # Export BCVA Biomarkers
    bcva_records = db.query(BCVADB).all()
    with open("test_data/bcva_dataset.csv", "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["RecordID", "PatientID", "VisitDate", "BCVA_Value"])
        for b in bcva_records:
            writer.writerow([b.id, b.patient_id, b.visit_date, b.bcva_value])
            
    # Export Injections
    injections = db.query(InjectionDB).all()
    with open("test_data/injections_dataset.csv", "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["InjectionID", "PatientID", "InjectionDate", "DrugName"])
        for inj in injections:
            writer.writerow([inj.id, inj.patient_id, inj.injection_date, inj.drug_name])

    print("✅ Successfully exported 3 datasets to the test_data/ folder:")
    print(f"   - test_data/patients_dataset.csv ({len(patients)} rows)")
    print(f"   - test_data/bcva_dataset.csv ({len(bcva_records)} rows)")
    print(f"   - test_data/injections_dataset.csv ({len(injections)} rows)")

    db.close()

if __name__ == "__main__":
    export_datasets()
