import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AddPatient: React.FC = () => {
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('M');
  const [diagnosis, setDiagnosis] = useState('');
  const [diabetes, setDiabetes] = useState(false);
  const [hypertension, setHypertension] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!age || !diagnosis) return;
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: Number(age),
          gender,
          diagnosis_code: diagnosis,
          comorbidities: { diabetes, hypertension }
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessage(`SUCCESS: Patient #${data.patient_id} Synced`);
        setTimeout(() => navigate('/'), 1500);
      } else {
        setMessage('ERROR: System Refusal');
      }
    } catch (err) {
      setMessage('ERROR: Link Offline');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12 animate-in slide-in-from-bottom duration-700">
      <div className="text-center mb-12">
        <h2 className="text-sm font-black text-teal-500 uppercase tracking-[0.4em] mb-4">Secure Portal</h2>
        <h1 className="text-5xl font-black text-white tracking-tighter">
          Clinical <span className="text-gradient">Intake</span>
        </h1>
        <p className="text-gray-400 mt-4 font-medium italic">Register new biomarker profile for longitudinal tracking</p>
      </div>

      <div className="glass-card p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 blur-3xl rounded-full"></div>
        
        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-3">
              <label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Biological Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Years"
                className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl text-white font-bold outline-none focus:border-teal-500/50 transition-all"
                required
              />
            </div>

            <div className="space-y-3">
              <label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Gender Identity</label>
              <select 
                value={gender} 
                onChange={(e) => setGender(e.target.value)} 
                className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl text-white font-bold outline-none focus:border-teal-500/50 transition-all appearance-none"
              >
                <option value="M" className="bg-slate-900">Male / Cisgender</option>
                <option value="F" className="bg-slate-900">Female / Cisgender</option>
                <option value="O" className="bg-slate-900">Non-binary / Other</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Primary Diagnosis Code</label>
            <input
              type="text"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="e.g. H35.31 (nAMD)"
              className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl text-white font-bold outline-none focus:border-teal-500/50 transition-all placeholder:text-gray-600"
              required
            />
          </div>

          <div className="space-y-6 pt-4">
            <label className="text-xs font-black text-gray-500 uppercase tracking-widest pl-1">Comorbidity Matrix</label>
            <div className="flex flex-wrap gap-4">
              <label className={`flex items-center gap-3 px-6 py-4 rounded-2xl cursor-pointer border transition-all ${diabetes ? 'bg-teal-500/20 border-teal-500/50 text-teal-400' : 'bg-white/5 border-white/10 text-gray-400'}`}>
                <input type="checkbox" checked={diabetes} onChange={(e) => setDiabetes(e.target.checked)} className="hidden" />
                <span className="text-sm font-bold">DIABETES MELLITUS</span>
              </label>
              <label className={`flex items-center gap-3 px-6 py-4 rounded-2xl cursor-pointer border transition-all ${hypertension ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' : 'bg-white/5 border-white/10 text-gray-400'}`}>
                <input type="checkbox" checked={hypertension} onChange={(e) => setHypertension(e.target.checked)} className="hidden" />
                <span className="text-sm font-bold">HYPERTENSION</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-6 rounded-2xl text-lg font-black tracking-widest uppercase transition-all shadow-[0_10px_40px_rgba(16,185,129,0.3)] ${
              loading ? 'bg-gray-800 text-gray-500 italic' : 'bg-teal-500 hover:bg-teal-400 text-slate-950 hover:scale-[1.01] active:scale-95'
            }`}
          >
            {loading ? 'Transmitting Data...' : 'Finalize Registration'}
          </button>
        </form>

        {message && (
          <div className={`mt-8 p-4 rounded-xl text-center text-sm font-bold tracking-tight animate-in zoom-in duration-300 ${message.includes('SUCCESS') ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
            {message}
          </div>
        )}
      </div>
      
      <div className="mt-12 text-center text-[10px] text-gray-600 font-bold uppercase tracking-[0.5em]">
        End-to-End Encrypted Data Stream
      </div>
    </div>
  );
};

export default AddPatient;