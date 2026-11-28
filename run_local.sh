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
echo "📦 Installing Backend dependencies..."
pip install -q --upgrade pip
pip install -q -r requirements.txt
pip install -q reportlab

# 3. Seed Database (Demo data)
export PYTHONPATH="$(pwd):${PYTHONPATH:-}"
echo "🌱 Initializing demo database Case Files..."
venv/bin/python3 backend/seed_db.py

# 4. Launch Backend
echo "🧠 Launching AI Backend (FastAPI)..."
venv/bin/python3 -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# 5. Launch Frontend
echo "🖥️ Launching AI Dashboard (Vite)..."
cd frontend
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
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM EXIT

wait
