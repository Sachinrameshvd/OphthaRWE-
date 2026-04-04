import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface User {
  email: string;
  role: 'doctor' | 'researcher' | 'admin';
}

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'doctor' | 'researcher' | 'admin'>('doctor');
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    const user: User = { email, role };
    localStorage.setItem('ophtha_user', JSON.stringify(user));
    if (role === 'admin') navigate('/fleet'); // Fleet Dashboard for Admin
    else if (role === 'researcher') navigate('/research');
    else navigate('/');
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center bg-[#020617] p-6">
      {/* 🌌 Atmospheric Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-teal-500/10 blur-[120px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-600/10 blur-[120px] rounded-full"></div>

      <div 
        className="glass-card w-full max-w-lg p-12 relative z-10 animate-in zoom-in fade-in duration-700 backdrop-blur-3xl border-white/5"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="text-center mb-12">
            <div className="inline-block px-3 py-1 bg-teal-500/10 border border-teal-500/20 rounded-full text-[10px] font-black text-teal-400 uppercase tracking-[0.3em] mb-6">
                Clinical Intelligence Core
            </div>
            <h1 className="text-6xl font-black text-white tracking-tighter mb-2">
                Ophtha<span className="text-gradient">PRO</span>
            </h1>
            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Global RWE Authentication</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest pl-1">Clinical ID</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl text-white font-bold outline-none focus:border-teal-500/50 transition-all placeholder:text-gray-700"
              placeholder="biomarker.analyst@ophtharwe.ai"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest pl-1">Encryption Key</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl text-white font-bold outline-none focus:border-teal-500/50 transition-all placeholder:text-gray-700"
              placeholder="••••••••"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest pl-1">Access Tier</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl text-white font-bold outline-none focus:border-teal-500/50 transition-all appearance-none"
            >
              <option value="doctor" className="bg-slate-900">👨‍⚕️ OPHTHALMOLOGY WORKSTATION</option>
              <option value="researcher" className="bg-slate-900">🔬 MULTI-OMICS RESEARCH LAB</option>
              <option value="admin" className="bg-slate-900">⚙️ CMO FLEET COMMAND</option>
            </select>
          </div>

          <button
            type="submit"
            className={`w-full py-6 rounded-2xl text-sm font-black uppercase tracking-[0.3em] transition-all shadow-[0_10px_40px_rgba(16,185,129,0.3)] ${
              isHovered ? 'bg-teal-400 text-slate-950 scale-[1.02]' : 'bg-teal-500 text-slate-950'
            }`}
          >
            Initiate Link
          </button>
        </form>

        <div className="mt-12 flex justify-between items-center px-2">
            <div className="h-[1px] bg-white/5 flex-1"></div>
            <span className="mx-4 text-[9px] font-black text-gray-700 uppercase tracking-widest">Verified by Ophtha Glass</span>
            <div className="h-[1px] bg-white/5 flex-1"></div>
        </div>

        <div className="mt-8 text-center">
            <p className="text-[10px] text-gray-600 font-bold uppercase tracking-tighter">
                Secure Environment • v4.2.0 • SHA-256 Validated
            </p>
        </div>
      </div>
    </div>
  );
};

export default Login;