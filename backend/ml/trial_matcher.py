import random
from typing import Dict, Any, List

class TrialMatcher:
    """
    Simulates NLP matching of patient records against ClinicalTrials.gov descriptions.
    In a real RWE (Real-World Evidence) engine, this runs semantic search (e.g., embeddings)
    against the FDA trial database.
    """
    
    # Mock FDA Clinical Trials Database
    ACTIVE_TRIALS = [
        {
            "nct_id": "NCT05244301",
            "title": "Phase 3 Gene Therapy (RGX-314) for Neovascular AMD",
            "sponsor": "Regenxbio & AbbVie",
            "phase": "Phase 3",
            "status": "Recruiting",
            "criteria_keywords": ["refractory to anti-VEGF", "tachyphylaxis", "high injection burden", "neovascular amd"],
            "base_match_weight": 0.85 
        },
        {
            "nct_id": "NCT04740882",
            "title": "High-Dose Aflibercept (8 mg) in Treatment-Resistant Macular Edema",
            "sponsor": "Regeneron Pharmaceuticals",
            "phase": "Phase 3",
            "status": "Active, Not Recruiting",
            "criteria_keywords": ["treatment-resistant", "anti-vegf failure", "diabetic macular edema", "amd"],
            "base_match_weight": 0.60
        },
        {
            "nct_id": "NCT05510001",
            "title": "Novel Tyrosine Kinase Inhibitor (TKI) Drops for Early AMD",
            "sponsor": "PanOptica",
            "phase": "Phase 2",
            "status": "Recruiting",
            "criteria_keywords": ["early amd", "treatment-naïve", "stable", "low injection burden"],
            "base_match_weight": 0.70
        },
        {
            "nct_id": "NCT04108151",
            "title": "Port Delivery System (PDS) with Ranibizumab Long-term Study",
            "sponsor": "Genentech / Roche",
            "phase": "Phase 3",
            "status": "Recruiting",
            "criteria_keywords": ["high injection burden", "stable on anti-vegf", "frequent visits"],
            "base_match_weight": 0.55
        }
    ]

    def find_matches(self, patient: Dict, temporal: Dict, prediction: Dict) -> List[Dict]:
        """
        Scans active trials and returns weighted match scores based on patient data.
        """
        matches = []
        
        # Extract features
        tachy_prob = prediction.get('tachyphylaxis_probability', 0)
        risk_category = prediction.get('risk_category', 'LOW')
        injections = temporal.get('injection_history', [])
        inj_count = len(injections)
        diag = patient.get('diagnosis_code', '').lower()
        
        # Heavy injection burden heuristic
        high_burden = inj_count >= 5
        
        for trial in self.ACTIVE_TRIALS:
            score = float(trial.get('base_match_weight', 0.0))
            matched_criteria = []
            
            # 1. Match Gene Therapy (Tachyphylaxis / Treatment Resistance)
            if "tachyphylaxis" in trial['criteria_keywords'] or "anti-vegf failure" in trial['criteria_keywords']:
                if tachy_prob > 0.6:
                    score += 0.35
                    matched_criteria.append("High Tachyphylaxis Risk (>60%)")
                elif tachy_prob > 0.3:
                    score += 0.15
                    matched_criteria.append("Moderate Treatment Resistance")
                else:
                    score -= 0.40 # Not a match if responding well
            
            # 2. Match Injection Burden
            if "high injection burden" in trial['criteria_keywords'] and high_burden:
                score += 0.20
                matched_criteria.append(f"High Injection Burden ({inj_count} prior injections)")
                
            if "low injection burden" in trial['criteria_keywords'] and not high_burden:
                score += 0.25
                matched_criteria.append(f"Low Injection Burden ({inj_count} prior injections)")
                
            # 3. Match Risk Category
            if "early amd" in trial['criteria_keywords'] and risk_category in ['LOW', 'MODERATE']:
                score += 0.20
                matched_criteria.append("Early/Stable Disease Profile")
                
            if "treatment-resistant" in trial['criteria_keywords'] and risk_category in ['HIGH', 'CRITICAL']:
                score += 0.25
                matched_criteria.append("Critical Progression Risk")
                
            # Normalize score
            final_score = min(max(score, 0.0), 0.99)
            
            if final_score > 0.4: # Only return plausible matches
                matches.append({
                    "nct_id": trial['nct_id'],
                    "title": trial['title'],
                    "sponsor": trial['sponsor'],
                    "phase": trial['phase'],
                    "status": trial['status'],
                    "match_score": round(final_score, 3),
                    "matched_criteria": matched_criteria
                })
                
        # Sort by match score descending
        matches.sort(key=lambda x: x['match_score'], reverse=True)
        return matches[:3]

# Singleton
_matcher = None

def get_trial_matcher() -> TrialMatcher:
    global _matcher
    if _matcher is None:
        _matcher = TrialMatcher()
    return _matcher
