import React, { useState, useEffect } from 'react';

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

    // Only auto-trigger deep clinical trial scan if risk is Moderate/High/Critical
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
      setMatches(data.matches);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!patientId || !riskCategory) return null;
  if (riskCategory === 'LOW') return null; // Save UI space for low risk
  if (loading) return (
    <div className="bg-gray-800/80 rounded-2xl p-6 border border-gray-700/50 shadow-xl flex items-center gap-3 text-gray-400">
      <div className="w-5 h-5 border-2 border-t-teal-500 rounded-full animate-spin"></div>
      Scanning FDA ClinicalTrials.gov for eligible experimental treatments...
    </div>
  );

  if (matches.length === 0) return null; // No trials matched

  return (
    <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 border-l-4 border-l-red-500 shadow-2xl relative overflow-hidden">
      {/* Background glow for critical matches */}
      {matches[0].match_score > 0.8 && (
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/10 blur-3xl rounded-full"></div>
      )}

      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl animate-pulse">⚠️</span>
        <h3 className="text-xl font-bold text-red-400">RWE Action: Clinical Trial Match</h3>
        <span className="ml-auto text-xs bg-red-900/50 text-red-300 px-3 py-1 rounded-full font-bold border border-red-500/30">
          Standard Treatment Failing
        </span>
      </div>

      <p className="text-gray-300 text-sm mb-5">
        Because of the predicted tachyphylaxis risk and injection plateau, this patient has been automatically matched with ongoing experimental trials targeting their specific biomarkers.
      </p>

      <div className="space-y-4 relative z-10">
        {matches.map((trial, idx) => (
          <div key={trial.nct_id} className={`p-4 rounded-xl border ${idx === 0 ? 'bg-red-950/40 border-red-500/50' : 'bg-gray-800/50 border-gray-700'}`}>
            <div className="flex justify-between items-start mb-2">
              <div>
                <a href={`https://clinicaltrials.gov/study/${trial.nct_id}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-teal-300 hover:text-teal-200 hover:underline">
                  {trial.nct_id}
                </a>
                <h4 className="text-md font-bold text-white mt-1">{trial.title}</h4>
                <p className="text-xs text-gray-400 mt-1">{trial.sponsor} • {trial.phase} • {trial.status}</p>
              </div>
              <div className="text-right">
                <span className={`text-xl font-black ${trial.match_score >= 0.9 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {(trial.match_score * 100).toFixed(1)}% Match
                </span>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 mt-3">
              {trial.matched_criteria.map((c, i) => (
                <span key={i} className="text-[10px] font-mono bg-gray-900 text-gray-300 px-2 py-1 rounded-md border border-gray-700">
                  ✓ {c}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrialMatcher;
