import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

def test_model_status():
    response = client.get("/model/status")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "retfound" in data
    assert "predictor" in data

def test_predict_progression_json_valid_patient():
    # Use seeded patient_id = 1
    payload = {
        "patient_id": 1,
        "bcva_history": [],
        "injection_history": [],
        "comorbidities": {}
    }
    with TestClient(app) as client:
        response = client.post("/predict_progression_json", json=payload)
        
        # Test missing patient case too while the client is open
        missing_payload = {
            "patient_id": 9999,
            "bcva_history": [],
            "injection_history": [],
            "comorbidities": {}
        }
        res_missing = client.post("/predict_progression_json", json=missing_payload)
        assert res_missing.status_code == 404

    assert response.status_code == 200
    data = response.json()
    
    # Check expected keys
    assert "prediction_id" in data
    assert "risk_scores" in data
    assert "recommended_interval_weeks" in data
    assert "confidence" in data
    assert "clinical_recommendation" in data
    assert "feature_contributions" in data
    
    # Store prediction_id for SHAP test
    pytest.prediction_id = data["prediction_id"]

@pytest.mark.filterwarnings("ignore::UserWarning")
def test_shap_explanation():
    # Use prediction_id from previous test
    assert hasattr(pytest, "prediction_id"), "Prediction ID not found"
    
    with TestClient(app) as client:
        response = client.get(f"/explain/{pytest.prediction_id}")
    
    assert response.status_code == 200
    data = response.json()
    
    assert "waterfall_plot" in data
    assert "force_plot" in data
    assert "importance_chart" in data
    assert "feature_ranking" in data
    assert len(data["feature_ranking"]) > 0
