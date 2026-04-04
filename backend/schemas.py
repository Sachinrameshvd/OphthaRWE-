# Simple validation dicts (or use Pydantic if installed)
patient_schema = {
    "age": int,
    "gender": str,
    "diagnosis_code": str,
    "comorbidities": dict  # e.g., {"diabetes": True}
}

# Add schemas for other entities