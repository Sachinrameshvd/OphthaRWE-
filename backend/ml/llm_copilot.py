from backend.ml.vector_rag import get_vector_rag

class MedicalCopilot:
    """
    Simulates a fine-tuned Medical LLM (like Llama 3 or Med-PaLM 2) with integrated
    Vector DB Retrieval-Augmented Generation (RAG) over Clinical Guidelines.
    """
    
    def __init__(self):
        self.vector_rag = get_vector_rag()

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

    def ask(self, active_context: Dict[str, Any], question: str) -> Dict[str, Any]:
        """
        Takes patient clinical context, prediction data, and the doctor's query.
        Performs Vector DB RAG search over clinical guidelines and returns
        synthesized medical brief + retrieved citations.
        """
        q = question.lower()
        
        # 🔍 Perform Vector DB RAG Search over Clinical Practice Guidelines
        rag_output = self.vector_rag.search(question, top_k=2)
        rag_sources = rag_output.get("results", [])
        latency_ms = rag_output.get("search_latency_ms", 0.0)

        base_response = ""

        # 1. Provide a comprehensive summary
        if "summarize" in q or "summary" in q or "history" in q:
            summary = self._generate_summary(
                active_context.get('patient', {}), 
                active_context.get('temporal', {})
            )
            base_response = summary + " How else can I assist with this case?"

        # 2. Explain tachyphylaxis or treatment failure
        elif "tachyphylaxis" in q or "treatment failure" in q or "switch" in q:
            prediction = active_context.get('prediction', {})
            tachy_prob = prediction.get('tachyphylaxis_probability', 0)
            
            injections = active_context.get('temporal', {}).get('injection_history', [])
            drug_counts = {}
            for inj in injections:
                drug = inj.get('drug')
                drug_counts[drug] = drug_counts.get(drug, 0) + 1
            
            dominant_drug = max(drug_counts, key=drug_counts.get) if drug_counts else "the current drug"
            risk_level = "high" if tachy_prob > 0.5 else "moderate" if tachy_prob > 0.3 else "low"
            
            base_response = (f"The AI evaluates a {risk_level} risk ({(tachy_prob*100):.1f}%) of tachyphylaxis to {dominant_drug}. "
                             f"This is driven by a plateau in recent visual acuity gains despite {drug_counts.get(dominant_drug, 0)} past injections. "
                             "Consider a mechanism switch to a dual-pathway inhibitor like Faricimab.")

        # 3. Explain SHAP / "Why" questions
        elif "why" in q or "explain" in q or "risk" in q:
            prediction = active_context.get('prediction', {})
            features = prediction.get('feature_contributions', {})
            sorted_features = sorted(features.items(), key=lambda x: abs(x[1]), reverse=True)
            
            if not sorted_features:
                base_response = "The prediction is based on the integrated multimodal analysis. I don't have detailed feature-level impacts for this specific query."
            else:
                top_risk = [f for f in sorted_features if f[1] > 0][:2]
                top_protect = [f for f in sorted_features if f[1] < 0][:1]
                
                resp = "The AI considers the following primary factors:\n"
                for feature, value in top_risk:
                    clean_name = feature.replace('_', ' ').capitalize()
                    resp += f"- **{clean_name}**: significantly increases progression risk.\n"
                    
                if top_protect:
                    for feature, value in top_protect:
                        clean_name = feature.replace('_', ' ').capitalize()
                        resp += f"- **{clean_name}**: acts as a protective factor, reducing overall risk.\n"
                        
                resp += f"\nThe overall 3-year progression risk sits at {(prediction.get('risk_scores', {}).get('three_year_progression', 0)*100):.1f}%."
                base_response = resp
                
        # 4. General query or literature inquiry grounded by Vector RAG
        else:
            if rag_sources:
                top_guideline = rag_sources[0]
                base_response = (f"According to clinical literature (*{top_guideline['title']}*): {top_guideline['content']} "
                                 f"Based on Patient {active_context.get('patient', {}).get('patient_id')}'s chart, this guideline applies to their current treatment trajectory.")
            else:
                base_response = (f"Based on my analysis of Patient {active_context.get('patient', {}).get('patient_id')}'s chart and the latest OCT biomarkers, "
                                 "I recommend reviewing the simulated Digital Twin timeline. Is there a specific metric (e.g., Tachyphylaxis risk, "
                                 "SHAP contributions) you would like me to elaborate on?")

        # Append top Vector RAG citation text if available and not already in text
        if rag_sources and "According to clinical literature" not in base_response:
            citation_note = f"\n\n📚 **Grounded Evidence ({rag_sources[0]['citation']})**: {rag_sources[0]['title']} — *\"{rag_sources[0]['content'][:140]}...\"*"
            base_response += citation_note

        return {
            "response": base_response,
            "rag_sources": rag_sources,
            "vector_search_latency_ms": latency_ms
        }

# Singleton instance
_copilot = None

def get_copilot() -> MedicalCopilot:
    global _copilot
    if _copilot is None:
        _copilot = MedicalCopilot()
    return _copilot

