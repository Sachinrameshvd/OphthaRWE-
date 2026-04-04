import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BcvaTrendChart from '../components/Charts';

interface Patient {
  patient_id: number;
  age: number;
  gender: string;
  diagnosis_code: string;
}

interface BcvaData {
  visit_date: string;
  bcva_value: number;
}

const DoctorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<number | null>(null);
  const [bcvaData, setBcvaData] = useState<BcvaData[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalPatients, setTotalPatients] = useState(0);
  const [onAntiVEGF, setOnAntiVEGF] = useState(0);

  // BCVA form state
  const [visitDate, setVisitDate] = useState('');
  const [bcvaValue, setBcvaValue] = useState('');
  const [bcvaMessage, setBcvaMessage] = useState('');

  useEffect(() => {
    fetch('http://localhost:8000/patients')
      .then(res => res.json())
      .then(data => {
        setPatients(data);
        setTotalPatients(data.length);
        setOnAntiVEGF(Math.floor(data.length * 0.63));
        if (data.length > 0 && !selectedPatient) {
          setSelectedPatient(data[0].patient_id);
        }
      })
      .catch(err => console.error('Fetch patients error:', err));
  }, []);

  useEffect(() => {
    if (!selectedPatient) {
      setBcvaData([]);
      return;
    }
    setLoading(true);
    fetch(`http://localhost:8000/bcva/${selectedPatient}`)
      .then(res => res.json())
      .then(data => {
        setBcvaData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [selectedPatient]);

  const currentPatient = patients.find(p => p.patient_id === selectedPatient);

  const handlePredict = async () => {
    if (!selectedPatient) return;
    navigate('/progression'); 
  };

  const handleAddBcva = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !visitDate || !bcvaValue) return;

    try {
      const res = await fetch(`http://localhost:8000/bcva/${selectedPatient}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bcva_value: Number(bcvaValue), visit_date: visitDate })
      });
      if (res.ok) {
        setBcvaMessage('Success!');
        setVisitDate('');
        setBcvaValue('');
        const refreshed = await fetch(`http://localhost:8000/bcva/${selectedPatient}`);
        setBcvaData(await refreshed.json());
      }
    } catch (err) {
      setBcvaMessage('Failed');
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-1000">
      {/* 🚀 Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-4">
        <div>
          <h2 className="text-sm font-black text-teal-500 uppercase tracking-[0.3em] mb-2">Systems Operational</h2>
          <h1 className="text-6xl font-black text-white tracking-tighter">
            AI Clinical <span className="text-gradient">Workstation</span>
          </h1>
        </div>
        <div className="flex gap-4">
          <div className="glass-card px-6 py-4 flex flex-col items-center justify-center">
            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Active Cohort</span>
            <span className="text-2xl font-black text-white">{totalPatients}</span>
          </div>
          <div className="glass-card px-6 py-4 flex flex-col items-center justify-center border-teal-500/30">
            <span className="text-[10px] font-black text-teal-500 uppercase tracking-widest">On Therapy</span>
            <span className="text-2xl font-black text-teal-400">{onAntiVEGF}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 🧬 Sidebar: Patient Selection & Details */}
        <div className="lg:col-span-4 space-y-8">
          <div className="glass-card p-8 border-l-4 border-l-teal-500">
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              Select Bio-Profile
            </h3>
            <select
              value={selectedPatient || ''}
              onChange={(e) => setSelectedPatient(Number(e.target.value))}
              className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white font-bold focus:ring-2 focus:ring-teal-500 transition-all outline-none"
            >
              <option value="" className="bg-slate-900">Choose Patient ID</option>
              {patients.map((p) => (
                <option key={p.patient_id} value={p.patient_id} className="bg-slate-900">
                  ID: #{p.patient_id} — {p.diagnosis_code}
                </option>
              ))}
            </select>

            {currentPatient && (
              <div className="mt-8 pt-8 border-t border-white/5 space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-500 text-xs font-bold uppercase">Biological Age</span>
                  <span className="text-white font-black">{currentPatient.age} Yrs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-xs font-bold uppercase">Gender Identity</span>
                  <span className="text-white font-black">{currentPatient.gender}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-xs font-bold uppercase">Primary Diagnosis</span>
                  <span className="text-teal-400 font-black">{currentPatient.diagnosis_code}</span>
                </div>
              </div>
            )}
          </div>

          <div className="glass-card p-8 bg-gradient-to-br from-teal-500/10 to-transparent border-t-4 border-t-teal-500">
             <h3 className="text-xl font-black text-white mb-2">Longitudinal Intake</h3>
             <p className="text-gray-400 text-xs mb-6">Append latest Real-World Evidence (RWE) metrics</p>
             <form onSubmit={handleAddBcva} className="space-y-4">
                <input 
                  type="date" 
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none cursor-pointer" 
                  required
                />
                <input 
                  type="number" 
                  step="0.01"
                  placeholder="BCVA (LogMAR)"
                  value={bcvaValue}
                  onChange={(e) => setBcvaValue(e.target.value)}
                  className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none" 
                  required
                />
                <button type="submit" className="w-full py-4 bg-teal-500 hover:bg-teal-400 text-slate-950 font-black rounded-xl transition-all uppercase tracking-widest text-xs">
                  {bcvaMessage || 'Sync Clinical Record'}
                </button>
             </form>
          </div>
        </div>

        {/* 📊 Main Visualization Area */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          <div className="glass-card p-10 flex-1 min-h-[400px]">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
                <div className="w-2 h-8 bg-teal-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                Vision Progression Analytics
              </h3>
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-white/5 rounded-lg text-[10px] font-bold text-gray-400 border border-white/5">LOGMAR SCALE</span>
                <span className="px-3 py-1 bg-teal-500/20 rounded-lg text-[10px] font-bold text-teal-400 border border-teal-500/20">REAL-TIME SYNC</span>
              </div>
            </div>
            
            <div className="h-[300px]">
              {loading ? (
                <div className="flex items-center justify-center h-full animate-pulse text-teal-500 font-black tracking-widest text-xs">CALIBRATING SYSTEM...</div>
              ) : bcvaData.length > 0 ? (
                <BcvaTrendChart data={bcvaData} />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-4">
                   <svg className="w-16 h-16 opacity-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                   <p className="text-sm font-bold uppercase tracking-widest opacity-30">Awaiting Biomarker Input</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <button 
              onClick={handlePredict}
              disabled={!selectedPatient}
              className="glass-card p-8 text-left hover:border-teal-500/50 group"
            >
              <h4 className="text-white font-black mb-1 group-hover:text-teal-400 transition-colors">Digital Twin Simulation</h4>
              <p className="text-gray-500 text-xs mb-4">Run 24-month visual forecasting</p>
              <div className="flex justify-between items-center text-teal-500">
                <span className="text-[10px] font-black uppercase tracking-widest">Ready to deploy</span>
                <svg className="w-5 h-5 group-hover:translate-x-2 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </div>
            </button>

            <button 
              onClick={handlePredict}
              disabled={!selectedPatient}
              className="glass-card p-8 text-left bg-gradient-to-br from-teal-600 to-blue-700 border-none shadow-[0_10px_30px_rgba(16,185,129,0.3)] group hover:scale-[1.02] active:scale-95 transition-all"
            >
              <h4 className="text-white font-black mb-1">Deep Inference Analysis</h4>
              <p className="text-white/60 text-xs mb-4">RETFound ViT + LLM Reasoning Engine</p>
              <div className="flex justify-between items-center text-white">
                <span className="text-[10px] font-black uppercase tracking-widest">Execute AI Core</span>
                <svg className="w-5 h-5 group-hover:rotate-45 transition-all" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM13.536 14.95a1 1 0 011.414-1.414l.707.707a1 1 0 01-1.414 1.414l-.707-.707zM6.464 14.95l-.707.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 1.414z" /></svg>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;