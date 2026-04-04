#!/bin/bash

# OphthaRWE Local Development Launcher (No Docker)
# This script runs the backend and frontend concurrently.

echo "🚀 Starting OphthaRWE AI Command Center..."

# 1. Environment Setup
if [ -d "venv" ]; then
    echo "🐍 Activating existing virtual environment..."
    source venv/bin/activate
else
    echo "🐍 Creating new virtual environment..."
    python3 -m venv venv
    source venv/bin/activate
fi

# 2. Install Backend dependencies
echo "📦 Installing Backend dependencies (including reportlab)..."
pip install --upgrade pip
pip install -r requirements.txt
pip install reportlab # Redundant check to ensure Phase 11/13 stability

# 3. Seed Database (Demo data)
echo "🌱 Initializing demo database Case Files..."
python3 backend/seed_db.py

# 4. Launch Backend
echo "🧠 Launching AI Backend (FastAPI) from root..."
export PYTHONPATH=$PYTHONPATH:$(pwd)
# Run from root so 'from backend.ml' imports work correctly
python3 -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# 4. Launch Frontend
echo "🖥️ Launching AI Dashboard (Vite)..."
cd frontend
# Check if node_modules exists, if not install
if [ ! -d "node_modules" ]; then
    echo "📦 Installing Frontend dependencies..."
    npm install
fi
npm run dev &
FRONTEND_PID=$!

echo "✨ OphthaRWE is LIVE!"
echo "Backend: http://localhost:8000"
echo "Frontend: http://localhost:5173"

# Cleanup on exit
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT TERM EXIT

wait
