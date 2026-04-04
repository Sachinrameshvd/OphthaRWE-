CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS patients (
    patient_id INTEGER PRIMARY KEY AUTOINCREMENT,
    age INTEGER,
    gender TEXT,
    diagnosis_code TEXT,
    comorbidities TEXT,  -- JSON string
    genomic_markers TEXT -- JSON string
);

CREATE TABLE IF NOT EXISTS bcva (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER,
    bcva_value REAL,
    visit_date DATE,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
);

CREATE TABLE IF NOT EXISTS injections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER,
    drug_name TEXT,
    injection_date DATE,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
);

CREATE TABLE IF NOT EXISTS oct_biomarkers (
    oct_id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER,
    irf BOOLEAN,
    srf BOOLEAN,
    hrf BOOLEAN,
    hard_exudates BOOLEAN,
    scan_date DATE,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
);

CREATE TABLE IF NOT EXISTS adverse_events (
    ae_id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER,
    event_type TEXT,
    severity TEXT,
    event_date DATE,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
);