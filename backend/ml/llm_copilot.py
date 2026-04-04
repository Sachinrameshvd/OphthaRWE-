import re
from typing import Dict, Any, List
import time

class MedicalCopilot:
    """
    Simulates a fine-tuned Medical LLM (like Llama 3 or Med-PaLM 2) via rule-based heuristics.
    In production, this would package the context block and send it to an inference API.
    """
    
    def __init__(self):
        # Add slight simulated latency for "typing" effect on the frontend if desired, 
        # but we'll keep the backend fast and let the frontend do the typing effect.
        pass

    def _generate_summary(self, patient: Dict, temporal: Dict) -> str:
        age_gender = f"a {patient.get('age', 'unknown')}-year-old {patient.get('gender', 'patient')}"
        diag = patient.get('diagnosis_code', 'unknown diagnosis')
        
        comorbidities = patient.get('comorbidities', {})
        cm_list = [k for k, v in comorbidities.items() if v]
        cm_str = f" with a history of {', '.join(cm_list)}" if cm_list else ""
        
        injections = temporal.get('injection_history', [])
        inj_count = len(injections)
        last_drugs = list(set([inj.get('drug', '') for inj in injections[-3:]])) if inj_count > 0 else []
        inj_str = f" They have received {inj_count} intravitreal injections to date"
        if last_drugs:
            inj_str += f", most recently using {', '.join(last_drugs)}."
            
        bcva = temporal.get('bcva_history', [])
        bcva_str = ""
        if len(bcva) >= 2:
            first = bcva[0].get('bcva_value', 0)
            last = bcva[-1].get('bcva_value', 0)
            trend = "stable"
            if last < (first - 0.1): trend = "declining"
            if last > (first + 0.1): trend = "improving"
            bcva_str = f" BCVA trend is {trend} (latest: {last})."
            
        return f"The patient is {age_gender} diagnosed with {diag}{cm_str}.{inj_str}{bcva_str}"

    def ask(self, active_context: Dict[str, Any], question: str) -> str:
        """
        Takes patient clinical context, prediction data, and the doctor's query,
        and returns a synthesized medical brief.
        """
        q = question.lower()
        
        # 1. Provide a comprehensive summary
        if "summarize" in q or "summary" in q or "history" in q:
            summary = self._generate_summary(
                active_context.get('patient', {}), 
                active_context.get('temporal', {})
            )
            return summary + " How else can I assist with this case?"

        # 2. Explain tachyphylaxis or treatment failure
        if "tachyphylaxis" in q or "treatment failure" in q or "switch" in q:
            prediction = active_context.get('prediction', {})
            tachy_prob = prediction.get('tachyphylaxis_probability', 0)
            
            injections = active_context.get('temporal', {}).get('injection_history', [])
            drug_counts = {}
            for inj in injections:
                drug = inj.get('drug')
                drug_counts[drug] = drug_counts.get(drug, 0) + 1
            
            dominant_drug = max(drug_counts, key=drug_counts.get) if drug_counts else "the current drug"
            
            risk_level = "high" if tachy_prob > 0.5 else "moderate" if tachy_prob > 0.3 else "low"
            
            return (f"The AI evaluates a {risk_level} risk ({(tachy_prob*100):.1f}%) of tachyphylaxis to {dominant_drug}. "
                    f"This is driven by a plateau in recent visual acuity gains despite {drug_counts.get(dominant_drug, 0)} past injections. "
                    "Consider a mechanism switch to a dual-pathway inhibitor like Faricimab.")

        # 3. Explain SHAP / "Why" questions
        if "why" in q or "explain" in q or "risk" in q:
            prediction = active_context.get('prediction', {})
            features = prediction.get('feature_contributions', {})
            
            # Sort features by absolute impact
            sorted_features = sorted(features.items(), key=lambda x: abs(x[1]), reverse=True)
            
            if not sorted_features:
                return "The prediction is based on the integrated multimodal analysis. I don't have detailed feature-level impacts for this specific query."
            
            top_risk = [f for f in sorted_features if f[1] > 0][:2]
            top_protect = [f for f in sorted_features if f[1] < 0][:1]
            
            response = "The AI considers the following primary factors:\n"
            for feature, value in top_risk:
                clean_name = feature.replace('_', ' ').capitalize()
                response += f"- **{clean_name}**: significantly increases progression risk.\n"
                
            if top_protect:
                for feature, value in top_protect:
                    clean_name = feature.replace('_', ' ').capitalize()
                    response += f"- **{clean_name}**: acts as a protective factor, reducing overall risk.\n"
                    
            response += f"\nThe overall 3-year progression risk sits at {(prediction.get('risk_scores', {}).get('three_year_progression', 0)*100):.1f}%."
            return response
            
        # 4. Fallback conversational response
        return (f"Based on my analysis of Patient {active_context.get('patient', {}).get('patient_id')}'s chart and the latest OCT biomarkers, "
                "I recommend reviewing the simulated Digital Twin timeline. Is there a specific metric (e.g., Tachyphylaxis risk, "
                "SHAP contributions) you would like me to elaborate on?")

# Singleton instance
_copilot = None

def get_copilot() -> MedicalCopilot:
    global _copilot
    if _copilot is None:
        _copilot = MedicalCopilot()
    return _copilot
