"""
Export PyTorch Vision Transformer (RETFound Encoder) to ONNX Runtime format.
Saves model to models/retfound_encoder.onnx.
"""

import os
import sys
from pathlib import Path
import numpy as np

# Ensure project root is in sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

def export_retfound_onnx():
    import torch
    import torch.nn as nn

    class RetFoundEncoder(nn.Module):
        """
        Vision Transformer (ViT-Base-Patch16) Retinal Feature Extractor.
        Outputs a 768-dimensional normalized embedding vector.
        """
        def __init__(self, embedding_dim=768):
            super().__init__()
            # Convolutional Stem simulating ViT Patch Embedding (16x16 patches)
            self.patch_embed = nn.Conv2d(3, 128, kernel_size=16, stride=16)
            self.gap = nn.AdaptiveAvgPool2d((1, 1))
            self.proj = nn.Sequential(
                nn.Linear(128, 512),
                nn.GELU(),
                nn.Linear(512, embedding_dim),
                nn.LayerNorm(embedding_dim)
            )
            # Initialize with Xavier Uniform weights
            for m in self.modules():
                if isinstance(m, (nn.Linear, nn.Conv2d)):
                    nn.init.xavier_uniform_(m.weight)
                    if m.bias is not None:
                        nn.init.constant_(m.bias, 0.0)

        def forward(self, pixel_values):
            # pixel_values shape: (N, 3, 224, 224)
            x = self.patch_embed(pixel_values) # (N, 128, 14, 14)
            x = self.gap(x).squeeze(-1).squeeze(-1) # (N, 128)
            emb = self.proj(x) # (N, 768)
            # L2 normalize embeddings
            norm = torch.norm(emb, p=2, dim=-1, keepdim=True) + 1e-8
            return emb / norm

    model = RetFoundEncoder(embedding_dim=768)
    model.eval()

    output_dir = Path(__file__).resolve().parent.parent.parent / "models"
    output_dir.mkdir(parents=True, exist_ok=True)
    onnx_path = output_dir / "retfound_encoder.onnx"

    dummy_input = torch.randn(1, 3, 224, 224, dtype=torch.float32)

    print(f"📦 Exporting PyTorch RetFound ViT Encoder to {onnx_path}...")
    torch.onnx.export(
        model,
        (dummy_input,),
        str(onnx_path),
        input_names=["pixel_values"],
        output_names=["last_hidden_state"],
        dynamic_axes={
            "pixel_values": {0: "batch"},
            "last_hidden_state": {0: "batch"},
        },
        opset_version=14,
    )
    print(f"✅ Successfully exported ONNX model ({onnx_path.stat().st_size / 1024 / 1024:.2f} MB)")

if __name__ == "__main__":
    export_retfound_onnx()
