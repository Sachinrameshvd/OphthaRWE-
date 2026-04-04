# 👁️ OphthaRWE
### Integrated Real-World Evidence Intelligence System for Ophthalmology

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![PyTorch](https://img.shields.io/badge/PyTorch-%23EE4C2C.svg?style=for-the-badge&logo=PyTorch&logoColor=white)](https://pytorch.org/)
[![SQLite](https://img.shields.io/badge/sqlite-%2307405e.svg?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)

**OphthaRWE** is a cutting-edge, multimodal AI platform designed to transform ophthalmology clinics through predictive analytics and Real-World Evidence (RWE). Built for doctors, researchers, and CMOs, it leverages foundational models like RETFound/ViT to provide high-fidelity disease progression insights.

---

## 🔮 Core Intelligence Matrix

- **Multimodal Fusion**: Combines clinical history (BCVA, injections, comorbidities) with raw OCT and Fundus imaging data.
- **Disease Progression Engine**: Predicts 3-year risk scores and interval recommendations using linear regression and vision transformers.
- **Explainable AI (XAI)**: Integrated SHAP waterfall and force plots to provide transparent feature attribution for every prediction.
- **Digital Twin (Forecasting)**: Generates 24-month longitudinal OCT trajectories based on treatment protocols (Aflibercept, Faricimab, etc.).

---

## 🚀 Key Features

### 👨‍⚕️ Clinical Workstation
- **Patient Longitudinal Files**: Complete history of BCVA readings and anti-VEGF injection burden.
- **AI-Driven Intervals**: Dynamic treatment interval recommendations (Treat & Extend) optimized for visual outcomes.
- **Clinical AI Reports**: Generate high-end PDF summaries for patient counseling and peer review.

### 🔬 Multi-Omics Research Lab
- **Cohort Analytics**: Compare drug efficacy and resolution deltas (IRF/SRF) across real-world populations.
- **Federated Learning**: Sync model weights across hospital nodes to improve prediction accuracy without moving sensitive data.
- **Trial Matching**: Automated FDA clinical trial matching based on patient risk categories and tachyphylaxis probability.

### ⚙️ CMO Fleet Command
- **Population Health**: Real-time monitoring of high-risk alerts across entire hospital fleets.
- **Financial Impact**: Health economic modeling showing drug waste reduction and clinic ROI.
- **Trust Architecture**: Cryptographic ZK-Proof receipts to verify AI model integrity and input data anchors.

---

## 🛠️ Tech Stack

- **Backend**: Python 3.11, FastAPI, SQLAlchemy, SQLite, Scikit-Learn, PyTorch.
- **Frontend**: TypeScript, React 19, Vite, TailwindCSS, Recharts, Three.js (for volumetric visualization).
- **Security**: RBAC (Role-Based Access Control), JWT Authentication, ZK-Proof verification.

---

## ⚡ Quick Start

### 1. Prerequisites
- Python 3.11+
- Node.js 18+
- npm or yarn

### 2. Backend Setup
```bash
# Clone the repository
git clone https://github.com/Sachinrameshvd/OphthaRWE-.git
cd OphthaRWE-

# Setup virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Initialize and Seed Database
python3 backend/seed_db.py

# Launch API
python3 -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Admin Access
- **URL**: `http://localhost:5173`
- **Email**: `admin@ophtharwe.com`
- **Password**: `admin123`

---

## 📜 License
This project is licensed under the Apache 2.0 License.

---
*Built with ❤️ for the Ophthalmology Community.*

