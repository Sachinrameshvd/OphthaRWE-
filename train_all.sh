#!/bin/bash

# OphthaRWE Model Optimization Pipeline (v4.3.0)
# This script trains the multimodal fusion layer to its peak performance.

echo "🧠 OphthaRWE: Starting Full-Scale Model Optimization..."

# 1. Environment Setup
if [ -d "venv" ]; then
    source venv/bin/activate
else
    echo "⚠️ Virtual environment not found. Please run ./run_local.sh first."
    exit 1
fi

# 2. Run Trainer
export PYTHONPATH=$PYTHONPATH:$(pwd)
echo "🧬 Triggering Multimodal Fusion Trainer (PyTorch) @ 5,000 samples..."
python3 backend/ml/trainer.py

# 3. Verify
if [ -f "backend/ml/assets/fusion_weights.npy" ]; then
    echo "✨ SUCCESS: Ophtha Engine Optimized. New weights deployed to backend/ml/assets/."
    echo "Restart the platform to take effect."
else
    echo "❌ ERROR: Training failed. Check logs."
    exit 1
fi
