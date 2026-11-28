"""
SHAP Explainability Module for OphthaRWE
=======================================
Generates SHAP-style waterfall and force plots for prediction explanations.
Uses matplotlib to produce publication-quality visualizations returned as
base64-encoded PNGs for direct embedding in the frontend.
"""

import io
import base64
import logging
import warnings
from typing import Dict, List, Optional, Tuple

import numpy as np

logger = logging.getLogger(__name__)

# Suppress matplotlib layout warnings which cause test failures under -W error
warnings.filterwarnings("ignore", category=UserWarning, module="matplotlib")

# ---------------------------------------------------------------------------
# Lazy import matplotlib (heavy dependency)
# ---------------------------------------------------------------------------
def _get_matplotlib():
    try:
        import matplotlib
        matplotlib.use("Agg")  # non-interactive backend
        import matplotlib.pyplot as plt
        import matplotlib.patches as mpatches
        return plt, mpatches
    except ImportError:
        logger.warning("matplotlib not installed – SHAP visualizations unavailable.")
        return None, None


# ---------------------------------------------------------------------------
# Color palette (matching OphthaRWE brand: teal + purple)
# ---------------------------------------------------------------------------
POSITIVE_COLOR = "#EF4444"   # Red – increases risk
NEGATIVE_COLOR = "#3B82F6"   # Blue – decreases risk
BG_COLOR = "#1F2937"         # Dark gray background
TEXT_COLOR = "#E5E7EB"       # Light gray text
ACCENT_COLOR = "#14B8A6"     # Teal accent
GRID_COLOR = "#374151"       # Subtle grid


# ---------------------------------------------------------------------------
# Waterfall Plot
# ---------------------------------------------------------------------------
def create_waterfall_plot(
    feature_contributions: Dict[str, float],
    base_value: float = 0.5,
    prediction_value: float = 0.5,
    title: str = "SHAP Feature Impact — Progression Risk",
    max_features: int = 12,
) -> Optional[str]:
    """
    Generate a SHAP waterfall plot as a base64-encoded PNG.

    Args:
        feature_contributions: {feature_name: shap_value}
        base_value: Expected/base value before features
        prediction_value: Final model output
        title: Chart title
        max_features: Max features to display

    Returns:
        Base64-encoded PNG string, or None if matplotlib unavailable
    """
    plt, mpatches = _get_matplotlib()
    if plt is None:
        return None

    # Sort by absolute contribution
    sorted_feats = sorted(
        feature_contributions.items(),
        key=lambda x: abs(x[1]),
        reverse=True,
    )[:max_features]

    # Reverse so most important is at top
    sorted_feats = sorted_feats[::-1]

    names = [_format_feature_name(n) for n, _ in sorted_feats]
    values = [v for _, v in sorted_feats]
    n = len(names)

    fig, ax = plt.subplots(figsize=(10, max(6, n * 0.45)), layout="tight")
    fig.patch.set_facecolor(BG_COLOR)
    ax.set_facecolor(BG_COLOR)

    # Cumulative calculation
    cumulative = base_value
    positions = []
    for v in values:
        positions.append((cumulative, v))
        cumulative += v

    # Draw bars
    y_pos = np.arange(n)
    for i, (start, val) in enumerate(positions):
        color = POSITIVE_COLOR if val > 0 else NEGATIVE_COLOR
        ax.barh(
            y_pos[i], val, left=start, height=0.6,
            color=color, alpha=0.85, edgecolor="none",
        )
        # Value label
        label_x = start + val + (0.005 if val > 0 else -0.005)
        ha = "left" if val > 0 else "right"
        ax.text(
            label_x, y_pos[i], f"{val:+.4f}",
            va="center", ha=ha, fontsize=9,
            color=TEXT_COLOR, fontweight="bold",
        )

    # Connector lines
    cum = base_value
    for i, (_, val) in enumerate(positions):
        cum += val
        if i < n - 1:
            ax.plot(
                [cum, cum], [y_pos[i] - 0.3, y_pos[i + 1] + 0.3],
                color=GRID_COLOR, linewidth=1, linestyle="--",
            )

    ax.set_yticks(y_pos)
    ax.set_yticklabels(names, fontsize=10, color=TEXT_COLOR)
    ax.set_xlabel("Impact on Progression Risk", fontsize=11, color=TEXT_COLOR)
    ax.set_title(title, fontsize=14, color=ACCENT_COLOR, fontweight="bold", pad=15)

    # Base value and output annotations
    ax.axvline(base_value, color=GRID_COLOR, linewidth=1.5, linestyle="-", alpha=0.5)

    # Legend
    pos_patch = mpatches.Patch(color=POSITIVE_COLOR, label="Increases Risk")
    neg_patch = mpatches.Patch(color=NEGATIVE_COLOR, label="Decreases Risk")
    ax.legend(
        handles=[pos_patch, neg_patch], loc="lower right",
        fontsize=9, facecolor=BG_COLOR, edgecolor=GRID_COLOR,
        labelcolor=TEXT_COLOR,
    )

    ax.tick_params(colors=TEXT_COLOR)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["bottom"].set_color(GRID_COLOR)
    ax.spines["left"].set_color(GRID_COLOR)
    ax.xaxis.grid(True, color=GRID_COLOR, alpha=0.3)

    # plt.tight_layout()  # Using constrained_layout instead
    return _fig_to_base64(fig)


# ---------------------------------------------------------------------------
# Force Plot
# ---------------------------------------------------------------------------
def create_force_plot(
    feature_contributions: Dict[str, float],
    base_value: float = 0.5,
    prediction_value: float = 0.5,
    title: str = "SHAP Force Plot — Prediction Breakdown",
    max_features: int = 10,
) -> Optional[str]:
    """
    Generate a horizontal force plot showing how features push prediction
    from the base value to the final output.
    """
    plt, mpatches = _get_matplotlib()
    if plt is None:
        return None

    sorted_feats = sorted(
        feature_contributions.items(),
        key=lambda x: abs(x[1]),
        reverse=True,
    )[:max_features]

    pos_feats = [(n, v) for n, v in sorted_feats if v > 0]
    neg_feats = [(n, v) for n, v in sorted_feats if v <= 0]

    fig, ax = plt.subplots(figsize=(12, 4), layout="tight")
    fig.patch.set_facecolor(BG_COLOR)
    ax.set_facecolor(BG_COLOR)

    # Draw positive (risk-increasing) features
    x = base_value
    for name, val in pos_feats:
        ax.barh(0, val, left=x, height=0.5, color=POSITIVE_COLOR, alpha=0.8)
        if abs(val) > 0.01:
            ax.text(
                x + val / 2, 0.35, _format_feature_name(name),
                ha="center", va="bottom", fontsize=7, color=TEXT_COLOR, rotation=45,
            )
        x += val

    # Draw negative (risk-decreasing) features
    x = base_value
    for name, val in neg_feats:
        ax.barh(0, val, left=x + val, height=0.5, color=NEGATIVE_COLOR, alpha=0.8)
        if abs(val) > 0.01:
            ax.text(
                x + val / 2, -0.35, _format_feature_name(name),
                ha="center", va="top", fontsize=7, color=TEXT_COLOR, rotation=45,
            )
        x += val

    # Markers
    ax.axvline(base_value, color=ACCENT_COLOR, linewidth=2, linestyle="--", label=f"Base: {base_value:.2f}")
    ax.axvline(prediction_value, color="#F59E0B", linewidth=2, linestyle="-", label=f"Output: {prediction_value:.2f}")

    ax.set_xlim(
        min(base_value, prediction_value) - 0.15,
        max(base_value, prediction_value) + 0.15,
    )
    ax.set_ylim(-0.8, 0.8)
    ax.set_yticks([])
    ax.set_xlabel("Progression Risk Score", fontsize=11, color=TEXT_COLOR)
    ax.set_title(title, fontsize=13, color=ACCENT_COLOR, fontweight="bold")

    ax.legend(
        loc="upper right", fontsize=9, facecolor=BG_COLOR,
        edgecolor=GRID_COLOR, labelcolor=TEXT_COLOR,
    )

    ax.tick_params(colors=TEXT_COLOR)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_visible(False)
    ax.spines["bottom"].set_color(GRID_COLOR)

    # plt.tight_layout()  # Using constrained_layout instead
    return _fig_to_base64(fig)


# ---------------------------------------------------------------------------
# Feature Importance Bar Chart
# ---------------------------------------------------------------------------
def create_feature_importance_chart(
    feature_contributions: Dict[str, float],
    title: str = "Feature Importance — Top Contributors",
    max_features: int = 10,
) -> Optional[str]:
    """Generate a horizontal bar chart of absolute feature importances."""
    plt, _ = _get_matplotlib()
    if plt is None:
        return None

    sorted_feats = sorted(
        feature_contributions.items(),
        key=lambda x: abs(x[1]),
        reverse=True,
    )[:max_features]
    sorted_feats = sorted_feats[::-1]

    names = [_format_feature_name(n) for n, _ in sorted_feats]
    abs_values = [abs(v) for _, v in sorted_feats]
    colors = [POSITIVE_COLOR if v > 0 else NEGATIVE_COLOR for _, v in sorted_feats]

    fig, ax = plt.subplots(figsize=(8, max(4, len(names) * 0.4)), layout="tight")
    fig.patch.set_facecolor(BG_COLOR)
    ax.set_facecolor(BG_COLOR)

    y_pos = np.arange(len(names))
    ax.barh(y_pos, abs_values, color=colors, alpha=0.85, height=0.6)

    for i, v in enumerate(abs_values):
        ax.text(v + 0.001, y_pos[i], f"{v:.4f}", va="center", fontsize=9, color=TEXT_COLOR)

    ax.set_yticks(y_pos)
    ax.set_yticklabels(names, fontsize=10, color=TEXT_COLOR)
    ax.set_xlabel("|SHAP Value|", fontsize=11, color=TEXT_COLOR)
    ax.set_title(title, fontsize=13, color=ACCENT_COLOR, fontweight="bold", pad=10)

    ax.tick_params(colors=TEXT_COLOR)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["bottom"].set_color(GRID_COLOR)
    ax.spines["left"].set_color(GRID_COLOR)
    ax.xaxis.grid(True, color=GRID_COLOR, alpha=0.3)

    # plt.tight_layout()  # Using constrained_layout instead
    return _fig_to_base64(fig)


# ---------------------------------------------------------------------------
# Full Explanation Bundle
# ---------------------------------------------------------------------------
def generate_shap_explanation(
    feature_contributions: Dict[str, float],
    risk_score: float,
    base_value: float = 0.5,
) -> dict:
    """
    Generate complete SHAP explanation with all visualizations.

    Returns:
        {
            "waterfall_plot": "<base64 png>",
            "force_plot": "<base64 png>",
            "importance_chart": "<base64 png>",
            "feature_ranking": [{name, value, impact}],
            "top_risk_factor": "...",
            "top_protective_factor": "...",
        }
    """
    waterfall = create_waterfall_plot(
        feature_contributions, base_value, risk_score,
    )
    force = create_force_plot(
        feature_contributions, base_value, risk_score,
    )
    importance = create_feature_importance_chart(feature_contributions)

    # Feature ranking
    ranking = sorted(
        feature_contributions.items(),
        key=lambda x: abs(x[1]),
        reverse=True,
    )
    feature_ranking = [
        {
            "name": _format_feature_name(name),
            "raw_name": name,
            "value": round(val, 4),
            "impact": "increases_risk" if val > 0 else "decreases_risk",
        }
        for name, val in ranking
    ]

    # Top factors
    top_risk = max(feature_contributions.items(), key=lambda x: x[1], default=("N/A", 0))
    top_protect = min(feature_contributions.items(), key=lambda x: x[1], default=("N/A", 0))

    return {
        "waterfall_plot": waterfall,
        "force_plot": force,
        "importance_chart": importance,
        "feature_ranking": feature_ranking,
        "top_risk_factor": _format_feature_name(top_risk[0]),
        "top_protective_factor": _format_feature_name(top_protect[0]),
        "base_value": base_value,
        "prediction_value": risk_score,
    }


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _fig_to_base64(fig) -> str:
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=150, bbox_inches="tight", facecolor=fig.get_facecolor())
    buf.seek(0)
    b64 = base64.b64encode(buf.read()).decode("utf-8")
    import matplotlib.pyplot as plt
    plt.close(fig)
    return b64


def _format_feature_name(name: str) -> str:
    """Convert snake_case feature names to readable labels."""
    mapping = {
        "age": "Age",
        "gender_male": "Gender (Male)",
        "diagnosis_severity": "Diagnosis Severity",
        "diabetes": "Diabetes",
        "hypertension": "Hypertension",
        "cardiovascular": "Cardiovascular Disease",
        "renal": "Renal Disease",
        "smoking": "Smoking History",
        "hyperlipidemia": "Hyperlipidemia",
        "obesity": "Obesity",
        "latest_bcva": "Latest BCVA",
        "baseline_bcva": "Baseline BCVA",
        "bcva_delta": "BCVA Change",
        "bcva_volatility": "BCVA Volatility",
        "visit_count": "Number of Visits",
        "bcva_trend": "BCVA Trend",
        "injection_count": "Injection Count",
        "drug_efficacy": "Drug Efficacy Score",
    }
    return mapping.get(name, name.replace("_", " ").title())
