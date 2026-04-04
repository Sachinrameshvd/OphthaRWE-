"""
OphthaRWE Machine Learning Module
=================================
Multimodal disease progression prediction using RETFound/ViT.
"""

from .retfound_model import get_retfound_model
from .progression_predictor import get_predictor
from .shap_explainer import generate_shap_explanation

__all__ = [
    "get_retfound_model",
    "get_predictor",
    "generate_shap_explanation",
]
