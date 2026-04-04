from typing import Dict, Any, List
import random
import time

class EconomicsEngine:
    def __init__(self):
        # Constants for financial impact calculations
        self.COST_PER_INJECTION = 1800.0  # Average cost of anti-VEGF injection + drug (Vabysmo/Eylea)
        self.CHAIR_TIME_PER_VISIT = 45.0  # Minutes
        self.PHYSICIAN_TIME_PER_VISIT = 15.0  # Minutes
        self.MISSED_VISIT_COST = 250.0  # Loss due to scheduling inefficiencies

    def calculate_impact(self, patient_id: int, recommended_weeks: int, current_weeks: int = 4) -> Dict[str, Any]:
        """
        Calculates the financial and operational impact of AI-optimized scheduling.
        Comparing the AI recommendation (e.g. 12 weeks) vs standard fixed-dose (e.g. 4 weeks).
        """
        # Calculate visits per year
        standard_visits = 52 // current_weeks
        ai_visits = 52 // recommended_weeks
        
        visits_saved = max(0, standard_visits - ai_visits)
        money_saved = visits_saved * self.COST_PER_INJECTION
        chair_time_saved = visits_saved * self.CHAIR_TIME_PER_VISIT
        physician_time_saved = visits_saved * self.PHYSICIAN_TIME_PER_VISIT
        
        # Simulated ROI metrics
        roi_percentage = (money_saved / 500.0) * 100.0  # Assuming $500 software cost per patient
        
        return {
            "patient_id": patient_id,
            "annual_visits_standard": int(standard_visits),
            "annual_visits_ai": int(ai_visits),
            "visits_saved": int(visits_saved),
            "financial_savings": float(round(money_saved, 2)),
            "chair_time_saved_hours": float(round(chair_time_saved / 60.0, 1)),
            "physician_time_saved_hours": float(round(physician_time_saved / 60.0, 1)),
            "roi_percentage": float(round(roi_percentage, 1)),
            "efficiency_gain": f"{round(float(visits_saved / standard_visits) * 100, 1)}% reduction in treatment burden"
        }

def get_economics_engine():
    return EconomicsEngine()
