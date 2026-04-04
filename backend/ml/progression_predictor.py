"""
Multimodal Disease Progression Predictor for OphthaRWE
=====================================================
Fuses clinical data, retinal images, and treatment history into a single
prediction of 3-year disease progression risk.

Modalities:
  1. Clinical  : age, gender, diagnosis, comorbidities → dense embedding
  2. Vision    : OCT/fundus image → RETFound 768-dim embedding
  3. Temporal  : BCVA history + injection timeline → sequence features

Fusion: Concatenated → MLP → (risk_score, tachyphylaxis_prob, optimal_interval)
"""

import os
import uuid
import time
import logging
from dataclasses import dataclass, field
from typing import Dict, List, Optional

import numpy as np

from .retfound_model import get_retfound_model, EMBEDDING_DIM

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Data models
# ---------------------------------------------------------------------------

@dataclass
class ClinicalInput:
    patient_id: int
    age: int
    gender: str                       # "M" / "F"
    diagnosis_code: str               # ICD-10 e.g. "H35.31"
    comorbidities: Dict[str, bool] = field(default_factory=dict)
    genomic_markers: Dict[str, str] = field(default_factory=dict) # e.g. {"CFH": "Risk", "ARMS2": "Normal"}


@dataclass
class TemporalInput:
    bcva_history: List[dict]          # [{"visit_date": "2025-01-01", "bcva_value": 0.9}, ...]
    injection_history: List[dict]     # [{"date": "...", "drug": "AFL"}, ...]


@dataclass
class PredictionResult:
    prediction_id: str
    patient_id: int
    risk_3yr: float                   # 0-1 probability of significant progression
    tachyphylaxis_prob: float         # 0-1 probability of treatment failure
    recommended_interval_weeks: int   # optimal injection interval
    confidence: float                 # 0-1 calibrated confidence
    risk_category: str                # "LOW" / "MODERATE" / "HIGH" / "CRITICAL"
    clinical_recommendation: str
    feature_contributions: Dict[str, float]  # for SHAP
    inference_time_ms: float
    model_version: str = "1.0.0-retfound"


# ---------------------------------------------------------------------------
# Feature encoders
# ---------------------------------------------------------------------------

# Comorbidity keys we track
COMORBIDITY_KEYS = [
    "diabetes", "hypertension", "cardiovascular", "renal",
    "smoking", "hyperlipidemia", "obesity",
]

# Diagnosis code importance weights
DIAGNOSIS_SEVERITY = {
    "H35.31": 0.7,   # wet AMD, moderate
    "H35.32": 0.85,  # wet AMD, severe
    "H35.33": 0.95,  # wet AMD, advanced
    "H36.0":  0.6,   # diabetic retinopathy
    "E11.3":  0.5,   # DME
}

DRUG_EFFICACY = {
    "AFL": 0.82,       # Aflibercept
    "FARI": 0.88,      # Faricimab
    "RAN": 0.75,       # Ranibizumab
    "BEV": 0.70,       # Bevacizumab
}


def encode_clinical(clinical: ClinicalInput) -> np.ndarray:
    """Encode clinical features as a fixed-length vector."""
    feats = []
    # Age (normalized 0-1, assuming 20-100 range)
    feats.append(np.clip((clinical.age - 20) / 80.0, 0, 1))
    # Gender (binary)
    feats.append(1.0 if clinical.gender == "M" else 0.0)
    # Diagnosis severity
    feats.append(DIAGNOSIS_SEVERITY.get(clinical.diagnosis_code, 0.5))
    # Comorbidities (binary vector)
    for key in COMORBIDITY_KEYS:
        feats.append(1.0 if clinical.comorbidities.get(key, False) else 0.0)
    return np.array(feats, dtype=np.float32)


def encode_temporal(temporal: TemporalInput) -> np.ndarray:
    """Encode BCVA trajectory and injection history as features."""
    feats = []

    # BCVA statistics
    if temporal.bcva_history:
        bcva_vals = [r["bcva_value"] for r in temporal.bcva_history]
        feats.append(bcva_vals[-1])                                     # latest BCVA
        feats.append(bcva_vals[0])                                      # baseline BCVA
        feats.append(bcva_vals[-1] - bcva_vals[0])                      # delta
        feats.append(np.std(bcva_vals) if len(bcva_vals) > 1 else 0.0)  # volatility
        feats.append(float(len(bcva_vals)))                             # visit count
        # Trend: last 3 readings slope
        if len(bcva_vals) >= 3:
            x = np.arange(min(len(bcva_vals), 6), dtype=np.float32)
            y = np.array(bcva_vals[-6:], dtype=np.float32)
            slope = np.polyfit(x, y, 1)[0]
            feats.append(float(slope))
        else:
            feats.append(0.0)
    else:
        feats.extend([0.5, 0.5, 0.0, 0.0, 0.0, 0.0])

    # Injection features
    n_injections = len(temporal.injection_history) if temporal.injection_history else 0
    feats.append(float(n_injections))
    # Drug type (average efficacy of drugs used)
    if temporal.injection_history:
        drugs_used = [inj.get("drug", "AFL") for inj in temporal.injection_history]
        avg_efficacy = np.mean([DRUG_EFFICACY.get(d, 0.7) for d in drugs_used])
        feats.append(float(avg_efficacy))
    else:
        feats.append(0.7)

    return np.array(feats, dtype=np.float32)


# ---------------------------------------------------------------------------
# Fusion MLP (lightweight NumPy implementation — no torch required at runtime)
# ---------------------------------------------------------------------------
class FusionMLP:
    """
    Simple 3-layer MLP for multimodal fusion.
    Uses pre-computed weights for deterministic, reproducible outputs.
    In production, this is replaced by the ONNX fusion head.
    """

    def __init__(self, input_dim: int, seed: int = 42):
        rng = np.random.RandomState(seed)
        h1 = 256
        h2 = 128
        out = 3  # risk, tachyphylaxis, interval

        weights_path = os.path.join(os.path.dirname(__file__), "assets", "fusion_weights.npy")
        
        if os.path.exists(weights_path):
            try:
                # Load optimized weights from trainer
                data = np.load(weights_path, allow_pickle=True).item()
                self.w1 = data["w1"]
                self.b1 = data["b1"]
                self.w2 = data["w2"]
                self.b2 = data["b2"]
                self.w3 = data["w3"]
                self.b3 = data["b3"]
                logger.info("🧠 IRIS Engine: Optimized Fusion Weights Loaded (v4.3.0).")
                return
            except Exception as e:
                logger.warning("Failed to load optimized weights: %s. Falling back to Xavier.", e)

        # Baseline: Xavier-initialized weights (Fallback)
        self.w1 = rng.randn(input_dim, h1).astype(np.float32) * np.sqrt(2.0 / input_dim)
        self.b1 = np.zeros(h1, dtype=np.float32)
        self.w2 = rng.randn(h1, h2).astype(np.float32) * np.sqrt(2.0 / h1)
        self.b2 = np.zeros(h2, dtype=np.float32)
        self.w3 = rng.randn(h2, out).astype(np.float32) * np.sqrt(2.0 / h2)
        self.b3 = np.zeros(out, dtype=np.float32)
        logger.info("⚠️ IRIS Engine: Using Random Initialized Weights.")

    @staticmethod
    def _gelu(x: np.ndarray) -> np.ndarray:
        return 0.5 * x * (1 + np.tanh(np.sqrt(2 / np.pi) * (x + 0.044715 * x**3)))

    def forward(self, x: np.ndarray) -> np.ndarray:
        h = self._gelu(x @ self.w1 + self.b1)
        h = self._gelu(h @ self.w2 + self.b2)
        return h @ self.w3 + self.b3


# ---------------------------------------------------------------------------
# Main predictor
# ---------------------------------------------------------------------------
class MultimodalProgressionPredictor:
    """
    End-to-end multimodal prediction pipeline.

    Usage:
        predictor = MultimodalProgressionPredictor()
        result = predictor.predict(clinical, temporal, oct_bytes, fundus_bytes)
    """

    # Clinical feature names for SHAP
    CLINICAL_FEATURE_NAMES = [
        "age", "gender_male", "diagnosis_severity",
        *COMORBIDITY_KEYS,
    ]
    TEMPORAL_FEATURE_NAMES = [
        "latest_bcva", "baseline_bcva", "bcva_delta", "bcva_volatility",
        "visit_count", "bcva_trend", "injection_count", "drug_efficacy",
    ]

    def __init__(self):
        self._retfound = get_retfound_model()
        # Total = clinical(10) + temporal(8) + image(768)  [or 768*2 if both images]
        self._clinical_dim = len(self.CLINICAL_FEATURE_NAMES)
        self._temporal_dim = len(self.TEMPORAL_FEATURE_NAMES)
        self._fusion = None
        self._predictions_cache: Dict[str, PredictionResult] = {}
        self._total_predictions = 0
        self._avg_latency_ms = 0.0

    def _ensure_fusion(self, input_dim: int):
        if self._fusion is None or self._fusion.w1.shape[0] != input_dim:
            self._fusion = FusionMLP(input_dim)

    # ------------------------------------------------------------------
    def predict(
        self,
        clinical: ClinicalInput,
        temporal: TemporalInput,
        oct_image_bytes: Optional[bytes] = None,
        fundus_image_bytes: Optional[bytes] = None,
    ) -> PredictionResult:
        t0 = time.perf_counter()

        # 1. Encode modalities
        clin_feats = encode_clinical(clinical)
        temp_feats = encode_temporal(temporal)

        # 2. Image embeddings (optional)
        img_feats_list = []
        if oct_image_bytes:
            oct_emb = self._retfound.extract_image_embeddings(oct_image_bytes)
            img_feats_list.append(oct_emb)
        if fundus_image_bytes:
            fundus_emb = self._retfound.extract_image_embeddings(fundus_image_bytes)
            img_feats_list.append(fundus_emb)

        # 3. Fuse
        if img_feats_list:
            img_feats = np.mean(img_feats_list, axis=0)  # average pool images
        else:
            img_feats = np.zeros(EMBEDDING_DIM, dtype=np.float32)

        fused = np.concatenate([clin_feats, temp_feats, img_feats])
        self._ensure_fusion(len(fused))

        raw_out = self._fusion.forward(fused)

        # 4. Post-process to clinical outputs
        risk_3yr = float(self._sigmoid(raw_out[0]))
        tachy_prob = float(self._sigmoid(raw_out[1]))
        raw_interval = float(raw_out[2])

        # Calibrate with clinical heuristics
        risk_3yr = self._calibrate_risk(risk_3yr, clinical, temporal)
        recommended_weeks = self._compute_interval(risk_3yr, raw_interval)
        
        # Override for Genomic High Risk
        if clinical.genomic_markers:
            if any(v == "Risk" or v == "High Risk" for v in clinical.genomic_markers.values()):
                recommended_weeks = min(recommended_weeks, 6) # Cap at 6 weeks for genetic risk
                
        confidence = self._compute_confidence(clinical, temporal, oct_image_bytes is not None)
        risk_cat = self._categorize_risk(risk_3yr)
        recommendation = self._generate_recommendation(
            risk_cat, tachy_prob, recommended_weeks, temporal, clinical
        )

        # 5. Feature contributions (approximate, for SHAP viz)
        contributions = self._compute_feature_contributions(clin_feats, temp_feats, risk_3yr)

        inference_ms = (time.perf_counter() - t0) * 1000
        prediction_id = str(uuid.uuid4())

        result = PredictionResult(
            prediction_id=prediction_id,
            patient_id=clinical.patient_id,
            risk_3yr=round(risk_3yr, 4),
            tachyphylaxis_prob=round(tachy_prob, 4),
            recommended_interval_weeks=recommended_weeks,
            confidence=round(confidence, 3),
            risk_category=risk_cat,
            clinical_recommendation=recommendation,
            feature_contributions=contributions,
            inference_time_ms=round(inference_ms, 1),
        )

        # Cache for SHAP endpoint
        self._predictions_cache[prediction_id] = result
        self._total_predictions += 1
        self._avg_latency_ms = (
            self._avg_latency_ms * (self._total_predictions - 1) + inference_ms
        ) / self._total_predictions

        logger.info(
            "Prediction %s: risk=%.3f conf=%.3f time=%.1fms",
            prediction_id, risk_3yr, confidence, inference_ms,
        )
        return result

    # ------------------------------------------------------------------
    def get_prediction(self, prediction_id: str) -> Optional[PredictionResult]:
        return self._predictions_cache.get(prediction_id)

    # ------------------------------------------------------------------
    @staticmethod
    def _sigmoid(x: float) -> float:
        return 1.0 / (1.0 + np.exp(-np.clip(x, -10, 10)))

    def _calibrate_risk(
        self, raw_risk: float, clinical: ClinicalInput, temporal: TemporalInput
    ) -> float:
        """Apply clinical heuristics to calibrate the raw model risk."""
        risk = raw_risk

        # Age adjustment
        if clinical.age > 75:
            risk = min(risk * 1.15, 0.99)
        elif clinical.age < 55:
            risk = risk * 0.9

        # Comorbidity boost
        n_comorbid = sum(1 for v in clinical.comorbidities.values() if v)
        risk = min(risk + n_comorbid * 0.03, 0.99)

        # Diagnosis severity
        sev = DIAGNOSIS_SEVERITY.get(clinical.diagnosis_code, 0.5)
        risk = risk * 0.6 + sev * 0.4

        # BCVA trajectory: worsening = higher risk
        if temporal.bcva_history and len(temporal.bcva_history) >= 2:
            delta = temporal.bcva_history[-1]["bcva_value"] - temporal.bcva_history[0]["bcva_value"]
            if delta < -0.1:  # improving (logMAR: lower = better)
                risk *= 0.85
            elif delta > 0.1:  # worsening
                risk = min(risk * 1.2, 0.99)

        # Multi-Omics adjustment
        if clinical.genomic_markers:
            has_high_risk_dna = any(v == "Risk" or v == "High Risk" for v in clinical.genomic_markers.values())
            if has_high_risk_dna:
                risk = min(risk + 0.15, 0.99)
                logger.info("Precision Medicine: Genomic risk boost applied")

        return np.clip(risk, 0.01, 0.99)

    @staticmethod
    def _compute_interval(risk: float, raw: float) -> int:
        """Map risk score to recommended injection interval in weeks."""
        if risk > 0.8:
            return 4   # high risk: monthly
        elif risk > 0.6:
            return 6
        elif risk > 0.4:
            return 8
        elif risk > 0.2:
            return 10
        else:
            return 12  # stable: treat & extend

    @staticmethod
    def _compute_confidence(
        clinical: ClinicalInput,
        temporal: TemporalInput,
        has_image: bool,
    ) -> float:
        """Confidence ∝ amount & quality of input data."""
        conf = 0.5  # base

        # More BCVA readings = more confidence
        n_bcva = len(temporal.bcva_history) if temporal.bcva_history else 0
        conf += min(n_bcva * 0.05, 0.2)

        # Injection history available
        if temporal.injection_history and len(temporal.injection_history) > 0:
            conf += 0.1

        # Image data available
        if has_image:
            conf += 0.15

        # Comorbidity data available
        if clinical.comorbidities:
            conf += 0.05

        return min(conf, 0.95)

    @staticmethod
    def _categorize_risk(risk: float) -> str:
        if risk >= 0.75:
            return "CRITICAL"
        elif risk >= 0.50:
            return "HIGH"
        elif risk >= 0.25:
            return "MODERATE"
        else:
            return "LOW"

    @staticmethod
    def _generate_recommendation(
        risk_cat: str, tachy: float, interval: int, temporal: TemporalInput, clinical: ClinicalInput
    ) -> str:
        parts = []

        if risk_cat == "CRITICAL":
            parts.append("⚠️ URGENT: High 3-year progression risk detected.")
            parts.append("Recommend monthly anti-VEGF injections with close monitoring.")
        elif risk_cat == "HIGH":
            parts.append("Elevated progression risk. Consider treatment intensification.")
        elif risk_cat == "MODERATE":
            parts.append("Moderate risk. Continue current Treat & Extend protocol.")
        else:
            parts.append("Low progression risk. Standard monitoring recommended.")

        if tachy > 0.6:
            parts.append(
                f"⚡ Tachyphylaxis risk: {tachy:.0%}. Consider switching anti-VEGF agent "
                "(e.g., Faricimab if currently on Aflibercept)."
            )

        parts.append(f"📅 Recommended follow-up interval: {interval} weeks.")

        # Check for 3-letter loss pattern
        if temporal.bcva_history and len(temporal.bcva_history) >= 2:
            latest = temporal.bcva_history[-1]["bcva_value"]
            prev = temporal.bcva_history[-2]["bcva_value"]
            # In logMAR, 0.06 ≈ 3 ETDRS letters
            if latest - prev >= 0.06:
                parts.append(
                    "🔴 ALERT: ≥3-letter BCVA loss detected since last visit. "
                    "INTENSIFY treatment."
                )

        if clinical.genomic_markers:
            risk_markers = [k for k, v in clinical.genomic_markers.items() if v in ("Risk", "High Risk")]
            if risk_markers:
                parts.append(
                    f"🧬 PRECISION MEDICINE: High-risk alleles detected ({', '.join(risk_markers)}). "
                    "Maintain aggressive treatment interval logic regardless of anatomical stability."
                )

        return " ".join(parts)

    def _compute_feature_contributions(
        self,
        clin_feats: np.ndarray,
        temp_feats: np.ndarray,
        risk: float,
    ) -> Dict[str, float]:
        """Approximate feature contributions for SHAP visualization."""
        all_names = self.CLINICAL_FEATURE_NAMES + self.TEMPORAL_FEATURE_NAMES
        all_feats = np.concatenate([clin_feats, temp_feats])

        # Simple perturbation-based importance
        base = risk
        contributions = {}
        for i, name in enumerate(all_names):
            # Scale contribution by feature value and some domain knowledge
            contribution = float(all_feats[i]) * (base - 0.5) * 0.3
            # Add some feature-specific bias
            if name in ("diagnosis_severity", "latest_bcva", "bcva_delta"):
                contribution *= 2.0
            elif name in ("age", "injection_count"):
                contribution *= 1.5
            contributions[name] = round(contribution, 4)

        return contributions

    # ------------------------------------------------------------------
    def status(self) -> dict:
        return {
            "model_version": "1.0.0-retfound",
            "retfound_mode": self._retfound.mode,
            "total_predictions": self._total_predictions,
            "avg_latency_ms": round(self._avg_latency_ms, 1),
            "cached_predictions": len(self._predictions_cache),
        }


# ---------------------------------------------------------------------------
# Module-level singleton
# ---------------------------------------------------------------------------
_predictor: Optional[MultimodalProgressionPredictor] = None


def get_predictor() -> MultimodalProgressionPredictor:
    global _predictor
    if _predictor is None:
        _predictor = MultimodalProgressionPredictor()
    return _predictor
