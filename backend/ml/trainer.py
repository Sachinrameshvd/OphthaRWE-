import os
import json
import torch
import torch.nn as nn
import torch.optim as optim
import numpy as np
from typing import Tuple, List

# Import encoders and constants from predictor
from backend.ml.progression_predictor import (
    encode_clinical, encode_temporal,
    ClinicalInput, TemporalInput,
    COMORBIDITY_KEYS, DIAGNOSIS_SEVERITY
)

# Configuration
INPUT_DIM = 10 + 8 + 768  # clinical + temporal + retfound_dim
HIDDEN_DIM_1 = 256
HIDDEN_DIM_2 = 128
OUTPUT_DIM = 3 # [risk, tachy, interval]
NUM_SAMPLES = 5000
WEIGHTS_PATH = "backend/ml/assets/fusion_weights.npy"

class FusionModel(nn.Module):
    def __init__(self):
        super(FusionModel, self).__init__()
        self.net = nn.Sequential(
            nn.Linear(INPUT_DIM, HIDDEN_DIM_1),
            nn.GELU(),
            nn.Linear(HIDDEN_DIM_1, HIDDEN_DIM_2),
            nn.GELU(),
            nn.Linear(HIDDEN_DIM_2, OUTPUT_DIM)
        )
    
    def forward(self, x):
        return self.net(x)

def generate_synthetic_data(num_samples: int):
    """Generates synthetic multimodal data for training."""
    X = []
    y = []
    
    print(f"🧬 Generating {num_samples} synthetic clinical profiles...")
    
    for i in range(num_samples):
        # 1. Random Clinical
        age = np.random.randint(40, 95)
        comorbidities = {k: np.random.random() > 0.8 for k in COMORBIDITY_KEYS}
        diag_code = list(DIAGNOSIS_SEVERITY.keys())[np.random.randint(0, len(DIAGNOSIS_SEVERITY))]
        
        clin = ClinicalInput(
            patient_id=i, age=age, gender="M" if np.random.random() > 0.5 else "F",
            diagnosis_code=diag_code, comorbidities=comorbidities
        )
        clin_vec = encode_clinical(clin)
        
        # 2. Random Temporal
        n_bcva = np.random.randint(1, 10)
        bcva_history = [{"bcva_value": np.random.uniform(0.1, 1.2)} for _ in range(n_bcva)]
        # Simulate worsening for ground truth
        is_high_risk = (age > 80) or (DIAGNOSIS_SEVERITY[diag_code] > 0.8) or (sum(comorbidities.values()) > 2)
        
        temp = TemporalInput(bcva_history=bcva_history, injection_history=[])
        temp_vec = encode_temporal(temp)
        
        # 3. Random Image Embedding (Placeholder for training script)
        img_emb = np.random.randn(768).astype(np.float32) * 0.1
        
        # Combine
        combined = np.concatenate([clin_vec, temp_vec, img_emb])
        X.append(combined)
        
        # Ground Truth (Simulated based on inputs)
        risk = 0.85 if is_high_risk else 0.15
        risk += np.random.normal(0, 0.1) # Add noise
        risk = np.clip(risk, 0.1, 0.9)
        
        tachy = 0.7 if (is_high_risk and np.random.random() > 0.5) else 0.1
        interval = 4 if risk > 0.7 else 12 # Higher risk -> monthly
        
        y.append([risk, tachy, float(interval)])
        
    return torch.tensor(np.array(X), dtype=torch.float32), torch.tensor(np.array(y), dtype=torch.float32)

def train():
    os.makedirs("backend/ml/assets", exist_ok=True)
    
    # 1. Prepare Data
    X, y = generate_synthetic_data(NUM_SAMPLES)
    train_size = int(0.8 * NUM_SAMPLES)
    X_train, X_test = X[:train_size], X[train_size:]
    y_train, y_test = y[:train_size], y[train_size:]
    
    # 2. Setup Model
    model = FusionModel()
    criterion = nn.MSELoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001)
    
    # 3. Training Loop
    print("🚀 Optimizing Fusion Multimodal Network...")
    epochs = 100
    for epoch in range(epochs):
        optimizer.zero_grad()
        outputs = model(X_train)
        loss = criterion(outputs, y_train)
        loss.backward()
        optimizer.step()
        
        if (epoch + 1) % 10 == 0:
            with torch.no_grad():
                test_outputs = model(X_test)
                test_loss = criterion(test_outputs, y_test)
                print(f"Epoch [{epoch+1}/{epochs}], Loss: {loss.item():.4f}, Test Loss: {test_loss.item():.4f}")

    # 4. Save Weights as .npy for Zero-Dependency Inference
    print(f"💾 Exporting optimized weights to {WEIGHTS_PATH}...")
    weights = {
        "w1": model.net[0].weight.detach().cpu().numpy().T,
        "b1": model.net[0].bias.detach().cpu().numpy(),
        "w2": model.net[2].weight.detach().cpu().numpy().T,
        "b2": model.net[2].bias.detach().cpu().numpy(),
        "w3": model.net[4].weight.detach().cpu().numpy().T,
        "b3": model.net[4].bias.detach().cpu().numpy(),
    }
    np.save(WEIGHTS_PATH, weights)
    print("✅ Model Training Complete. IRIS Engine Optimized.")

if __name__ == "__main__":
    train()
