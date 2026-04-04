import base64
import io
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from typing import Dict, Any

def buffer_to_image(image_bytes: bytes) -> Image.Image:
    """Convert bytes to PIL Image"""
    return Image.open(io.BytesIO(image_bytes)).convert("RGB")

def image_to_base64(img: Image.Image) -> str:
    """Convert PIL Image to base64 string"""
    buffered = io.BytesIO()
    img.save(buffered, format="JPEG", quality=85)
    return base64.b64encode(buffered.getvalue()).decode('utf-8')

class OCTForecaster:
    """
    Simulates longitudinal OCT changes (Digital Twin).
    In a true production environment, this would run a Diffusion model.
    Here, we use advanced morphological and localized filtration to simulate
    biological phenomena (e.g. Subretinal fluid accumulation or resolution).
    """

    def generate_timeline(
        self, 
        image_bytes: bytes, 
        months: int, 
        treatment: str = "None"
    ) -> Dict[str, Any]:
        """
        Takes a baseline image and generates the future predicted image.
        treatment: 'None', 'Aflibercept', 'Faricimab'
        """
        img = buffer_to_image(image_bytes)
        
        # Calculate impact factor based on months and treatment
        # Time factor: 0.0 (month 0) to 1.0 (month 24)
        time_factor = min(months / 24.0, 1.0)
        
        # Treatment effectiveness
        if treatment == "None":
            # Untreated: Edema worsens, fluid increases (blur + contrast drop)
            effect_multiplier = time_factor * 1.5
            result_img = self._simulate_worsening(img, effect_multiplier)
            status = "Worsening (Untreated)"
        elif treatment == "Faricimab":
            # Highly effective: Fluid resolves, retinal layers sharper
            effect_multiplier = time_factor * 1.2
            result_img = self._simulate_healing(img, effect_multiplier)
            status = "Improving (Optimal Treatment)"
        else: # Aflibercept (Standard)
            # Moderately effective: Some fluid resolution
            effect_multiplier = time_factor * 0.8
            result_img = self._simulate_healing(img, effect_multiplier)
            status = "Stabilized (Standard Treatment)"

        return {
            "month": months,
            "treatment": treatment,
            "status": status,
            "image_base64": image_to_base64(result_img)
        }

    def _simulate_worsening(self, img: Image.Image, intensity: float) -> Image.Image:
        """Simulates fluid accumulation (blurring and swelling effect)"""
        # Create a localized mask for the macula (center of the image)
        width, height = img.size
        
        # We'll apply a Gaussian blur that increases with intensity
        blur_radius = min(int(5 * intensity), 15)
        blurred = img.filter(ImageFilter.GaussianBlur(radius=blur_radius))
        
        # Drop contrast slightly to simulate edema (fluid)
        enhancer = ImageEnhance.Contrast(blurred)
        low_contrast = enhancer.enhance(max(1.0 - (0.3 * intensity), 0.5))
        
        # Brightness increases slightly where fluid pools
        brightener = ImageEnhance.Brightness(low_contrast)
        edema_img = brightener.enhance(min(1.0 + (0.2 * intensity), 1.3))
        
        # Blend original with worsened version focusing on the center
        # (This is a simplified global blend for the mock)
        blend_factor = min(intensity, 1.0)
        
        # In a real scenario we'd use a spatial radial mask to only affect the fovea
        # Here we just use a global blend for demonstration of the concept
        return Image.blend(img, edema_img, alpha=blend_factor)

    def _simulate_healing(self, img: Image.Image, intensity: float) -> Image.Image:
        """Simulates fluid resolution (sharpening and contrast improvement)"""
        # Sharpen the image slightly to simulate fluid leaving the retina
        sharpened = img.filter(ImageFilter.UnsharpMask(radius=2, percent=150))
        
        # Improve contrast slightly
        enhancer = ImageEnhance.Contrast(sharpened)
        high_contrast = enhancer.enhance(min(1.0 + (0.2 * intensity), 1.5))
        
        # Restore normal brightness
        brightener = ImageEnhance.Brightness(high_contrast)
        healed_img = brightener.enhance(max(1.0 - (0.1 * intensity), 0.8))
        
        blend_factor = min(intensity, 1.0)
        return Image.blend(img, healed_img, alpha=blend_factor)

    def generate_full_trajectory(self, image_bytes: bytes, treatment: str) -> list:
        """Generates snapshots for month 0, 6, 12, 18, 24"""
        timeline = []
        for month in [0, 6, 12, 18, 24]:
            if month == 0:
                # Baseline
                img_b64 = image_to_base64(buffer_to_image(image_bytes))
                timeline.append({"month": 0, "status": "Baseline", "image_base64": img_b64})
            else:
                res = self.generate_timeline(image_bytes, month, treatment)
                timeline.append(res)
        return timeline

# Singleton instance
_forecaster = None

def get_forecaster() -> OCTForecaster:
    global _forecaster
    if _forecaster is None:
        _forecaster = OCTForecaster()
    return _forecaster
