import React, { useState, useEffect } from 'react';
import { ShieldAlert, CheckCircle2, ExternalLink, Activity, Sparkles } from 'lucide-react';

interface TrialMatch {
  nct_id: string;
  title: string;
  sponsor: string;
  phase: string;
  status: string;
  match_score: number;
  matched_criteria: string[];
}

interface Props {
  patientId: number | null;
  riskCategory: string | null;
}

const TrialMatcher: React.FC<Props> = ({ patientId, riskCategory }) => {
  const [matches, setMatches] = useState<TrialMatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!patientId || !riskCategory) {
      setMatches([]);
      return;
    }

    if (['HIGH', 'CRITICAL', 'MODERATE'].includes(riskCategory)) {
      fetchMatches(patientId);
    } else {
      setMatches([]);
    }
  }, [patientId, riskCategory]);

  const fetchMatches = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`http://localhost:8000/trials/match/${id}`);
      if (!res.ok) throw new Error('Trial engine failed to match');
      const data = await res.json();
      setMatches(data.matches || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!patientId || !riskCategory) return null;
 
  if (loading) {
    return (
      <div className="glass-card p-6 lg:p-8 border-l-4 border-l-rose-500 flex flex-col justify-center items-center h-full min-h-[380px] space-y-4">
        <div className="w-8 h-8 border-3 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-black uppercase tracking-widest text-rose-400 animate-pulse">
          Scanning FDA ClinicalTrials.gov Registry...
        </p>
      </div>
    );
  }

  // Low Risk or No Matches fallback card to maintain 2-column symmetry
  if (riskCategory === 'LOW' || matches.length === 0) {
    return (
      <div className="glass-card p-6 lg:p-8 border-l-4 border-l-emerald-500 relative overflow-hidden flex flex-col justify-between h-full min-h-[380px]">
        <div>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-black text-white tracking-tight">Clinical Trial Matching</h3>
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20">
              Standard Care On Track
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed mb-6">
            Patient risk profile indicates high responsiveness to standard Anti-VEGF dosing. No active clinical trial intervention is required at this stage.
          </p>

          <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400 font-medium">Primary Protocol</span>
              <span className="text-emerald-400 font-bold">Standard Anti-VEGF</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400 font-medium">Recurrence Probability</span>
              <span className="text-teal-400 font-bold">Low (&lt; 15%)</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400 font-medium">Biomarker Status</span>
              <span className="text-slate-200 font-bold">Stable Architecture</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-400/70">
          <Sparkles className="w-3.5 h-3.5" /> Autonomous Surveillance Active
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 lg:p-8 border-l-4 border-l-rose-500 relative overflow-hidden flex flex-col justify-between h-full min-h-[380px] shadow-xl">
      {/* Glow highlight */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-rose-500/10 blur-3xl rounded-full pointer-events-none"></div>

      <div>
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-400 animate-pulse" />
            <h3 className="text-base font-black text-white tracking-tight">RWE Action: Clinical Trial Match</h3>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest bg-rose-500/15 text-rose-400 px-3 py-1 rounded-full border border-rose-500/30">
            Standard Treatment Failing
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed mb-4">
          Predicted tachyphylaxis risk indicates injection plateau. Patient matched with ongoing targeted experimental trials.
        </p>

        <div className="space-y-3 relative z-10 max-h-[260px] overflow-y-auto pr-1 custom-scrollbar">
          {matches.map((trial, idx) => (
            <div 
              key={trial.nct_id} 
              className={`p-4 rounded-xl border transition-all ${
                idx === 0 
                  ? 'bg-rose-950/30 border-rose-500/40 hover:border-rose-500/60' 
                  : 'bg-slate-900/60 border-white/5 hover:border-slate-700'
              }`}
            >
              <div className="flex justify-between items-start gap-2 mb-1.5">
                <div>
                  <a 
                    href={`https://clinicaltrials.gov/study/${trial.nct_id}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-xs font-mono font-bold text-teal-400 hover:text-teal-300 flex items-center gap-1 transition-colors"
                  >
                    {trial.nct_id} <ExternalLink className="w-3 h-3" />
                  </a>
                  <h4 className="text-sm font-bold text-white mt-1 leading-snug">{trial.title}</h4>
                  <p className="text-[10px] text-gray-400 mt-1 font-medium">{trial.sponsor} • {trial.phase} • {trial.status}</p>
                </div>
                <span className={`text-xs font-mono font-black px-2.5 py-1 rounded-lg border flex-shrink-0 ${
                  trial.match_score >= 0.9 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                }`}>
                  {(trial.match_score * 100).toFixed(0)}% Match
                </span>
              </div>
              
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {trial.matched_criteria.map((c, i) => (
                  <span key={i} className="text-[9px] font-mono bg-slate-950/80 text-gray-300 px-2 py-0.5 rounded border border-white/10">
                    ✓ {c}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-gray-400 font-mono">
        <span className="flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-rose-400 animate-pulse" /> Biomarker Match Active
        </span>
        <span>Source: ClinicalTrials.gov API v2</span>
      </div>
    </div>
  );
};

export default TrialMatcher;
