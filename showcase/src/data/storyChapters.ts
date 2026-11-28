export interface ChapterSpec {
  label: string;
  value: string;
  colorClass?: 'emerald' | 'gold' | 'violet' | 'cyan' | 'coral';
}

export interface ChapterData {
  id: number;
  phaseNumber: string;
  shortName: string;
  tag: string;
  headline: string;
  subhead: string;
  highlightBadge?: {
    type: 'info' | 'hazard' | 'solution';
    label: string;
    text: string;
  };
  engineerDetails: string;
  recruiterTakeaway: string;
  heroStats: { value: string; label: string; colorClass?: 'emerald' | 'cyan' | 'gold' | 'violet' | 'coral' }[];
  specs: ChapterSpec[];
  alignment: 'left' | 'right' | 'center';
  actionBtnText: string;
  actionType: 'next_phase' | 'retinal_scan' | 'dosing_modal' | 'zk_modal' | 'copilot_modal' | 'federated_modal';
  camPos: [number, number, number];
  camTarget: [number, number, number];
  sceneFocus: 'clinic_consult' | 'doctor_screen' | 'eye_retfound' | 'digital_twin' | 'shap_zk' | 'copilot_trials' | 'federated_swarm';
}

export const CHAPTERS: ChapterData[] = [
  {
    id: 0,
    phaseNumber: "01",
    shortName: "Clinic Visit",
    tag: "01 // PATIENT CONSULTATION & EHR",
    headline: "Patient Sits. Doctor Launches OphthaPRO.",
    subhead: "A wet-AMD patient (ICD-10 H35.31, CFH/ARMS2 risk markers) sits at the OCT diagnostic chair. The clinician loads longitudinal BCVA readings and anti-VEGF injection logs in DoctorDashboard.",
    highlightBadge: {
      type: "info",
      label: "CLINICAL INTAKE WORKFLOW",
      text: "FastAPI + SQLAlchemy ingests patient demographics, comorbidities, genomic markers, and prior BCVA/injection timelines."
    },
    recruiterTakeaway: "Built an end-to-end clinical platform where doctors intake patient EHR, genomics, and OCT/Fundus scans in one unified dashboard.",
    engineerDetails: "React DoctorDashboard & AddPatient -> FastAPI /patients & /bcva endpoints -> SQLite/SQLAlchemy (PatientDB, BCVADB, InjectionDB) with role-based access (doctor, researcher, admin).",
    heroStats: [
      { value: "H35.31", label: "Wet-AMD Diagnosis Code", colorClass: "cyan" },
      { value: "58 Ltrs", label: "Baseline BCVA Score", colorClass: "gold" },
      { value: "CFH+", label: "Genomic Risk Marker", colorClass: "coral" }
    ],
    specs: [
      { label: "Clinical Intake", value: "DoctorDashboard + AddPatient", colorClass: "cyan" },
      { label: "Longitudinal Data", value: "BCVA + Anti-VEGF Logs", colorClass: "emerald" },
      { label: "Genomic Markers", value: "CFH / ARMS2 Risk Fusion", colorClass: "violet" },
      { label: "Backend Store", value: "FastAPI + SQLAlchemy", colorClass: "gold" }
    ],
    alignment: "left",
    actionBtnText: "Zoom to Doctor's IRIS-RWE Screen →",
    actionType: "next_phase",
    camPos: [-3.4, 1.45, 6.4],
    camTarget: [-1.4, 0.2, -0.6],
    sceneFocus: "clinic_consult"
  },
  {
    id: 1,
    phaseNumber: "02",
    shortName: "IRIS-RWE Screen",
    tag: "02 // INTRODUCING OPHTHAPRO / IRIS-RWE",
    headline: "Inside the Doctor's Workstation: IRIS-RWE.",
    subhead: "On the clinic monitor, OphthaPRO fuses the patient's OCT & Fundus scans with longitudinal EHR & CFH/ARMS2 data—introducing our full-stack Multimodal Ophthalmology RWE AI platform.",
    highlightBadge: {
      type: "solution",
      label: "OPHTHAPRO / IRIS-RWE v2.0",
      text: "FastAPI + SQLAlchemy backend paired with React 19 + Three.js + RETFound-ViT ONNX inference in one unified clinical OS."
    },
    recruiterTakeaway: "Built a full-stack clinical AI workstation (FastAPI + React + Three.js + ONNX) that turns raw eye scans and EHR records into actionable treatment plans.",
    engineerDetails: "App.tsx routes DoctorDashboard, ProgressionAnalysis, ResearchDashboard & FleetDashboard over FastAPI endpoints (/patients, /bcva, /predict, /fleet/stats).",
    heroStats: [
      { value: "FastAPI", label: "Python 3.11 + ONNX Backend", colorClass: "cyan" },
      { value: "React 19", label: "TypeScript + Three.js UI", colorClass: "violet" },
      { value: "5 Modules", label: "3D Twin, SHAP, ZK, RAG, FedAvg", colorClass: "emerald" }
    ],
    specs: [
      { label: "Platform Name", value: "OphthaPRO / IRIS-RWE", colorClass: "cyan" },
      { label: "Core Model", value: "RETFound-ViT + Dynamics", colorClass: "violet" },
      { label: "Clinical Roles", value: "Doctor, Researcher, CMO", colorClass: "emerald" },
      { label: "Audit & Privacy", value: "ZK Merkle + DP-SGD", colorClass: "gold" }
    ],
    alignment: "left",
    actionBtnText: "Dive Into 3D Eye & RETFound-ViT →",
    actionType: "next_phase",
    camPos: [1.72, -0.18, 1.25],
    camTarget: [0.36, -0.29, 0.68],
    sceneFocus: "doctor_screen"
  },
  {
    id: 2,
    phaseNumber: "03",
    shortName: "3D Eye & ViT",
    tag: "02 // ANATOMICAL EYE & RETFOUND-ViT",
    headline: "OCT + Fundus → 768-D Embeddings in 18.4ms.",
    subhead: "As the OCT laser sweeps the macula, RETFound-ViT (ONNX Runtime) extracts a 768-dimensional retinal vector and fuses it with EHR covariates to predict 3-year progression & tachyphylaxis.",
    highlightBadge: {
      type: "solution",
      label: "MULTIMODAL RETFOUND-ViT-v2.1 (ONNX)",
      text: "Outputs 3-year progression risk, tachyphylaxis probability, and optimal anti-VEGF interval with 0.942 ROC-AUC."
    },
    recruiterTakeaway: "Deployed a Vision Transformer (RETFound/ViT) exported to ONNX Runtime for sub-20ms multimodal inference combining eye scans and EHR data.",
    engineerDetails: "retfound_model.py: 224×224 OCT/Fundus -> retfound_encoder.onnx (768-D) + Temporal/Clinical covariates -> Dynamics Head (ROC-AUC 0.942, Brier 0.089, 18.4ms mean latency).",
    heroStats: [
      { value: "18.4 ms", label: "ONNX Inference Latency", colorClass: "emerald" },
      { value: "768-D", label: "RETFound Latent Vector", colorClass: "violet" },
      { value: "0.942", label: "Validation ROC-AUC", colorClass: "cyan" }
    ],
    specs: [
      { label: "Vision Backbone", value: "RETFound-ViT-v2.1 ONNX", colorClass: "cyan" },
      { label: "Prediction 1", value: "3-Year Progression Risk", colorClass: "coral" },
      { label: "Prediction 2", value: "Tachyphylaxis Probability", colorClass: "gold" },
      { label: "Prediction 3", value: "Optimal Anti-VEGF Interval", colorClass: "emerald" }
    ],
    alignment: "left",
    actionBtnText: "Trigger 18.4ms Eye OCT Scan ⚡",
    actionType: "retinal_scan",
    camPos: [-0.9, 1.3, 12.2],
    camTarget: [-0.9, 0.1, 0],
    sceneFocus: "eye_retfound"
  },
  {
    id: 3,
    phaseNumber: "04",
    shortName: "4D Time Machine",
    tag: "03 // VOLUMETRIC OCT & ECONOMICS",
    headline: "4D Volumetric Time Machine & ROI Engine.",
    subhead: "Clinicians scrub through 24 months of 3D macular OCT layers—seeing subretinal fluid resolve under AI-optimized 12-week dosing instead of rigid 4-week injections.",
    highlightBadge: {
      type: "solution",
      label: "ECONOMICS & DOSING OPTIMIZER",
      text: "Cuts annual injections from 13 to 4 visits—saving $16,200/patient/year and 6.8 clinic chair hours."
    },
    recruiterTakeaway: "Built an interactive Three.js 4D macular visualizer and health economics engine that reduces treatment burden by 69.2%.",
    engineerDetails: "VolumetricTimeMachine.tsx + oct_forecaster.py + economics_engine.py: projects macular thickness & ETDRS BCVA across 24 months and computes annual visit/cost savings.",
    heroStats: [
      { value: "$16,200", label: "Annual Savings / Patient", colorClass: "emerald" },
      { value: "69.2%", label: "Injection Burden Cut", colorClass: "cyan" },
      { value: "24 Mo", label: "4D Volumetric Forecast", colorClass: "violet" }
    ],
    specs: [
      { label: "3D Component", value: "VolumetricTimeMachine.tsx", colorClass: "violet" },
      { label: "Visit Reduction", value: "13 Visits → 4 Visits / Yr", colorClass: "emerald" },
      { label: "Chair Time Saved", value: "6.8 Hours / Patient / Yr", colorClass: "cyan" },
      { label: "Economics Engine", value: "economics_engine.py", colorClass: "gold" }
    ],
    alignment: "right",
    actionBtnText: "Launch 4D Dosing & ROI Simulator 🧬",
    actionType: "dosing_modal",
    camPos: [2.2, 2.3, 12.8],
    camTarget: [2.4, 0.2, 0],
    sceneFocus: "digital_twin"
  },
  {
    id: 4,
    phaseNumber: "05",
    shortName: "SHAP & ZK Proof",
    tag: "04 // EXPLAINABILITY & MERKLE AUDIT",
    headline: "SHAP Drivers + ZK Merkle Verification.",
    subhead: "No black-box guesses: SHAP waterfall plots reveal how BCVA, subretinal fluid, and CFH markers drove the risk score, while ZKProofEngine seals the output in a SHA-256 Merkle receipt.",
    highlightBadge: {
      type: "info",
      label: "OPHTHA_ZK_MERKLE_v2.0",
      text: "Verifies model weights, input EHR state, and prediction output in 34.2ms for tamper-proof clinical audits."
    },
    recruiterTakeaway: "Combined SHAP explainable AI with a cryptographic Zero-Knowledge Merkle proof engine for auditable medical decisions.",
    engineerDetails: "shap_explainer.py generates waterfall/force attributions; zk_engine.py computes 4-layer model weights Merkle root + input/output SHA-256 anchors (34.2ms verification).",
    heroStats: [
      { value: "34.2 ms", label: "ZK Circuit Verification", colorClass: "violet" },
      { value: "SHAP", label: "Feature Attribution XAI", colorClass: "cyan" },
      { value: "SHA-256", label: "Merkle Integrity Proof", colorClass: "emerald" }
    ],
    specs: [
      { label: "XAI Module", value: "ShapVisualization.tsx", colorClass: "cyan" },
      { label: "ZK Engine", value: "OPHTHA_ZK_MERKLE_v2.0", colorClass: "violet" },
      { label: "Top Risk Driver", value: "Latest BCVA + Fluid (µm)", colorClass: "coral" },
      { label: "Audit Status", value: "VERIFIED_GOLD_STANDARD", colorClass: "emerald" }
    ],
    alignment: "left",
    actionBtnText: "Inspect SHAP & Verify ZK Receipt 🔒",
    actionType: "zk_modal",
    camPos: [-1.1, 1.3, 12.6],
    camTarget: [-1.1, 0.1, 0],
    sceneFocus: "shap_zk"
  },
  {
    id: 5,
    phaseNumber: "06",
    shortName: "Copilot & Trials",
    tag: "05 // VECTOR RAG & TRIAL MATCHER",
    headline: "Medical LLM Copilot & Clinical Trial Matcher.",
    subhead: "The doctor queries the RAG-grounded Medical Copilot over ophthalmology guidelines (clinical_guidelines.json) and matches the patient to eligible Phase III retinal trials.",
    highlightBadge: {
      type: "solution",
      label: "VECTOR RAG + ELIGIBILITY ENGINE",
      text: "Grounds LLM clinical recommendations in verified ophthalmology guidelines and matches NCT trials automatically."
    },
    recruiterTakeaway: "Built a Vector RAG Medical Copilot and automated Clinical Trial Matcher to turn AI predictions into immediate clinical action.",
    engineerDetails: "vector_rag.py + llm_copilot.py index clinical_guidelines.json; trial_matcher.py scores patient BCVA, diagnosis_code, and age against active Phase II/III ophthalmology trials.",
    heroStats: [
      { value: "RAG", label: "Grounded Clinical Guidelines", colorClass: "cyan" },
      { value: "94%", label: "Trial Eligibility Match", colorClass: "emerald" },
      { value: "< 1.2s", label: "Copilot Reasoning Latency", colorClass: "violet" }
    ],
    specs: [
      { label: "LLM Copilot", value: "MedicalCopilot.tsx + Vector RAG", colorClass: "cyan" },
      { label: "Knowledge Base", value: "clinical_guidelines.json", colorClass: "violet" },
      { label: "Trial Engine", value: "TrialMatcher.tsx", colorClass: "emerald" },
      { label: "Verification", value: "pytest RAG & API Suite", colorClass: "gold" }
    ],
    alignment: "right",
    actionBtnText: "Open Medical Copilot & Trial Matcher 🤖",
    actionType: "copilot_modal",
    camPos: [2.0, 1.3, 12.4],
    camTarget: [2.0, 0.1, 0],
    sceneFocus: "copilot_trials"
  },
  {
    id: 6,
    phaseNumber: "07",
    shortName: "CMO Fleet & FedAvg",
    tag: "06 // CMO FLEET & FEDERATED SWARM",
    headline: "CMO Fleet Command & 12-Hospital FedAvg.",
    subhead: "Zooming out to the hospital fleet: CMOs monitor population-level high-risk alerts and ROI in FleetDashboard, while 12 hospitals sync encrypted DP-SGD weights with zero raw OCTs shared.",
    highlightBadge: {
      type: "solution",
      label: "FEDAVG + DP-SGD (ε=0.5, δ=1e-5)",
      text: "AES-256 Diffie-Hellman weight aggregation across 12 hospital nodes—0 bytes of patient imagery leave any clinic."
    },
    recruiterTakeaway: "Architected CMO Fleet Command analytics and a privacy-preserving 12-node Federated Learning pipeline (FedAvg + DP-SGD).",
    engineerDetails: "FleetDashboard.tsx (/fleet/stats, /fleet/alerts) + federated_node.py: local gradient updates with Gaussian DP noise (ε=0.5, δ=1e-5) and SHA-256 delta commitments.",
    heroStats: [
      { value: "12 Nodes", label: "Federated Hospital Fleet", colorClass: "cyan" },
      { value: "ε = 0.5", label: "DP-SGD Privacy Budget", colorClass: "emerald" },
      { value: "0 Bytes", label: "Raw OCTs Transmitted", colorClass: "emerald" }
    ],
    specs: [
      { label: "CMO View", value: "FleetDashboard.tsx", colorClass: "cyan" },
      { label: "Federated Sync", value: "FedAvg + DP-SGD (Epoch #142)", colorClass: "emerald" },
      { label: "Transport", value: "AES-256 Diffie-Hellman", colorClass: "violet" },
      { label: "Research View", value: "ResearchDashboard + Benchmarks", colorClass: "gold" }
    ],
    alignment: "left",
    actionBtnText: "Run 12-Hospital FedAvg Round ⚡",
    actionType: "federated_modal",
    camPos: [-1.2, 5.4, 15.6],
    camTarget: [-1.4, 0.8, 0],
    sceneFocus: "federated_swarm"
  }
];
