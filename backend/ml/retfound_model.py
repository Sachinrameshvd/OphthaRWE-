"""
RETFound/Vision Transformer Model Wrapper for OphthaRWE
=====================================================
Loads RETFound (retinal foundation model) or falls back to a lightweight ViT
for OCT/fundus image feature extraction. Supports ONNX export for <500ms inference.

Architecture:
  - Uses HuggingFace transformers ViT as base
  - RETFound weights loaded when available (single config change)
  - ONNX Runtime for production inference
  - 768-dim embedding output per image
"""

import os
import io
import logging
import hashlib
from typing import Optional, Tuple
from pathlib import Path

import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------
MODEL_DIR = Path(__file__).resolve().parent.parent.parent / "models"
ONNX_PATH = MODEL_DIR / "retfound_encoder.onnx"
IMAGE_SIZE = 224
EMBEDDING_DIM = 768
RETFOUND_HF_REPO = "google/vit-base-patch16-224-in21k"  # swap to "RETFound" repo when available


# ---------------------------------------------------------------------------
# Lazy imports (heavy libraries loaded only when needed)
# ---------------------------------------------------------------------------
def _import_torch():
    try:
        import torch
        return torch
    except ImportError:
        logger.warning("PyTorch not installed – image features will use fallback.")
        return None


def _import_transformers():
    try:
        from transformers import ViTModel, ViTFeatureExtractor
        return ViTModel, ViTFeatureExtractor
    except ImportError:
        logger.warning("transformers not installed – using fallback embeddings.")
        return None, None


def _import_onnxruntime():
    try:
        import onnxruntime as ort
        return ort
    except ImportError:
        logger.info("ONNX Runtime not available – using PyTorch inference.")
        return None


# ---------------------------------------------------------------------------
# Image Pre-processing
# ---------------------------------------------------------------------------
def preprocess_oct_image(
    image_bytes: bytes,
    target_size: Tuple[int, int] = (IMAGE_SIZE, IMAGE_SIZE),
) -> np.ndarray:
    """Standardize OCT/fundus image to (1, 3, H, W) float32 array."""
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize(target_size, Image.LANCZOS)
    arr = np.array(img, dtype=np.float32) / 255.0
    # ImageNet normalization
    mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
    std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
    arr = (arr - mean) / std
    # HWC -> CHW -> NCHW
    arr = arr.transpose(2, 0, 1)[np.newaxis, ...]
    return arr


def _image_hash(image_bytes: bytes) -> str:
    return hashlib.md5(image_bytes).hexdigest()[:12]


# ---------------------------------------------------------------------------
# RETFound Wrapper
# ---------------------------------------------------------------------------
class RetFoundWrapper:
    """
    Wraps ViT / RETFound for retinal image embedding extraction.

    Priority order:
      1. ONNX Runtime (fastest, production)
      2. PyTorch ViT model (development)
      3. Deterministic fallback (no ML libs installed)
    """

    def __init__(self):
        self._ort_session = None
        self._torch_model = None
        self._feature_extractor = None
        self._mode = "uninitialized"
        self._load()

    # ------------------------------------------------------------------
    def _load(self):
        # Try ONNX first
        ort = _import_onnxruntime()
        if ort and ONNX_PATH.exists():
            self._ort_session = ort.InferenceSession(
                str(ONNX_PATH),
                providers=["CUDAExecutionProvider", "CPUExecutionProvider"],
            )
            self._mode = "onnx"
            logger.info("RETFound loaded via ONNX Runtime (%s)", ONNX_PATH)
            return

        # Try PyTorch
        torch = _import_torch()
        ViTModel, ViTFeatureExtractor = _import_transformers()
        if torch and ViTModel:
            try:
                self._torch_model = ViTModel.from_pretrained(RETFOUND_HF_REPO)
                self._torch_model.eval()
                self._feature_extractor = ViTFeatureExtractor.from_pretrained(
                    RETFOUND_HF_REPO
                )
                self._mode = "pytorch"
                logger.info("RETFound loaded via PyTorch (%s)", RETFOUND_HF_REPO)
                return
            except Exception as exc:
                logger.warning("Failed to load ViT model: %s", exc)

        # Fallback – deterministic pseudo-embeddings
        self._mode = "fallback"
        logger.warning("Using FALLBACK mode – no real image model loaded.")

    # ------------------------------------------------------------------
    @property
    def mode(self) -> str:
        return self._mode

    # ------------------------------------------------------------------
    def extract_image_embeddings(self, image_bytes: bytes) -> np.ndarray:
        """Return (768,) embedding vector from an OCT/fundus image."""
        if self._mode == "onnx":
            return self._infer_onnx(image_bytes)
        elif self._mode == "pytorch":
            return self._infer_pytorch(image_bytes)
        else:
            return self._infer_fallback(image_bytes)

    # ------------------------------------------------------------------
    def _infer_onnx(self, image_bytes: bytes) -> np.ndarray:
        pixel_values = preprocess_oct_image(image_bytes)
        outputs = self._ort_session.run(None, {"pixel_values": pixel_values})
        # outputs[0] = last_hidden_state (1, seq, 768) – use CLS token
        return outputs[0][0, 0, :].astype(np.float32)

    def _infer_pytorch(self, image_bytes: bytes) -> np.ndarray:
        torch = _import_torch()
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        inputs = self._feature_extractor(images=img, return_tensors="pt")
        with torch.no_grad():
            outputs = self._torch_model(**inputs)
        cls_emb = outputs.last_hidden_state[:, 0, :]  # CLS token
        return cls_emb.squeeze().cpu().numpy().astype(np.float32)

    def _infer_fallback(self, image_bytes: bytes) -> np.ndarray:
        """Deterministic pseudo-embedding based on image hash."""
        h = _image_hash(image_bytes)
        rng = np.random.RandomState(int(h, 16) % (2**31))
        emb = rng.randn(EMBEDDING_DIM).astype(np.float32)
        emb = emb / (np.linalg.norm(emb) + 1e-8)
        return emb

    # ------------------------------------------------------------------
    def export_to_onnx(self, output_path: Optional[str] = None) -> str:
        """Export PyTorch model to ONNX. Returns path to .onnx file."""
        if self._mode != "pytorch":
            raise RuntimeError(
                f"Cannot export in mode '{self._mode}' – need PyTorch model."
            )
        torch = _import_torch()
        out = Path(output_path) if output_path else ONNX_PATH
        out.parent.mkdir(parents=True, exist_ok=True)

        dummy = torch.randn(1, 3, IMAGE_SIZE, IMAGE_SIZE)
        torch.onnx.export(
            self._torch_model,
            (dummy,),
            str(out),
            input_names=["pixel_values"],
            output_names=["last_hidden_state"],
            dynamic_axes={
                "pixel_values": {0: "batch"},
                "last_hidden_state": {0: "batch"},
            },
            opset_version=14,
        )
        logger.info("ONNX model exported to %s", out)
        return str(out)

    # ------------------------------------------------------------------
    def health(self) -> dict:
        return {
            "model": "RETFound/ViT-Base-Patch16",
            "mode": self._mode,
            "embedding_dim": EMBEDDING_DIM,
            "image_size": IMAGE_SIZE,
            "onnx_available": ONNX_PATH.exists(),
        }


# ---------------------------------------------------------------------------
# Module-level singleton
# ---------------------------------------------------------------------------
_instance: Optional[RetFoundWrapper] = None


def get_retfound_model() -> RetFoundWrapper:
    global _instance
    if _instance is None:
        _instance = RetFoundWrapper()
    return _instance
