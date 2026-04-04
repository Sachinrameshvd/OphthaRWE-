# Define models as classes for clarity (not ORM, since using raw SQL)
class User:
    def __init__(self, id, email, password_hash, role):
        self.id = id
        self.email = email
        self.password_hash = password_hash
        self.role = role

class Patient:
    def __init__(self, patient_id, age, gender, diagnosis_code, comorbidities):
        self.patient_id = patient_id
        self.age = age
        self.gender = gender
        self.diagnosis_code = diagnosis_code
        self.comorbidities = comorbidities

# Add more as needed: BCVA, Injection, OCT, AdverseEvent