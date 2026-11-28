# OphthaPRO (IRIS-RWE) — Interactive 3D Showcase

> **Interactive 3D WebGL Showcase & Digital Twin**  
> *Engineered for direct linking from the "Projects" section of AI/ML & Full-Stack resumes.*

---

## 🌟 Quick Start

Run the showcase locally on port **5176**:

```bash
cd showcase
./start.sh
```

Or using npm:
```bash
cd showcase
npm run dev
```

Visit in your browser:  
👉 **http://localhost:5176**

*(Note: The main OphthaPRO clinical application runs independently on `http://localhost:3000`.)*

---

## 🎨 Features & Interactive Modules

1. **Dual-Persona Switcher (`Recruiter View` vs `Staff Eng View`)**:
   - **Recruiter View**: Highlights clinical & financial ROI ($16,200/patient/yr saved, 69.2% injection burden reduction, 0.942 ROC-AUC).
   - **Staff Eng View**: Surfaces ONNX tensor shapes (`[1, 3, 224, 224]` → `768-D`), SHAP log-odds decomposition, `FedAvg + DP-SGD` (`ε=0.5`), and `OPHTHA_ZK_MERKLE_v2.0` commitments.
2. **Procedural 3D Volumetric Macular Twin (Three.js + UnrealBloom)**:
   - 4-layer macular OCT model (ILM/RNFL, Inner Plexiform, Photoreceptor IS/OS, RPE/Bruch) with real-time subretinal fluid morphing and 18.4ms optical scan laser sweep.
3. **24-Month Anti-VEGF Dosing & Economics Simulator**:
   - Interactive interval slider (`4w`–`16w`) calculating annual cost savings, visits saved, clinic chair time freed, and 24-month projected BCVA curve.
4. **SHAP XAI & Zero-Knowledge Merkle Verifier**:
   - Live SHA-256 Merkle commitment verification (`34.2ms` circuit time) + SHAP clinical driver breakdown.
5. **12-Hospital Federated Learning Consortium**:
   - Interactive `FedAvg + DP-SGD` round trigger with animated 3D gradient packets across 12 hospital nodes.

---

## 🚀 Deployment (1-Click for Resume Link)

The showcase is 100% standalone and client-side (no backend required).

```bash
cd showcase
npm run build
```

Deploy `showcase/dist/` to **Vercel** (root directory: `showcase`), **Netlify**, or **GitHub Pages**.

