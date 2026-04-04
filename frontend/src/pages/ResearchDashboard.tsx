import React from 'react';

const ResearchDashboard: React.FC = () => {
  return (
    <div className="space-y-12 animate-in slide-in-from-bottom-8 duration-1000">
      {/* 🔮 Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <h2 className="text-sm font-black text-purple-500 uppercase tracking-[0.4em] mb-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
            Genomic Analytics Core
          </h2>
          <h1 className="text-5xl font-black text-white tracking-tighter">
            Research <span className="text-gradient">Lab</span>
          </h1>
        </div>
        <div className="flex gap-4">
            <div className="glass-card px-6 py-4 border-l-4 border-l-purple-500">
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-1">Active Cohort</span>
                <span className="text-white font-bold text-sm">OphthaRWE-US-WEST-2</span>
            </div>
            <div className="glass-card px-6 py-4 border-l-4 border-l-teal-500">
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-1">Data Recency</span>
                <span className="text-white font-bold text-sm">Real-Time Sync</span>
            </div>
        </div>
      </div>

      {/* 📊 High-Impact Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card p-10 group hover:border-purple-500/30 transition-all border-none bg-gradient-to-br from-purple-900/40 to-slate-950">
          <div className="text-purple-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6">Responder Synthesis</div>
          <div className="text-7xl font-black text-white mb-2 group-hover:scale-110 transition-transform origin-left">68%</div>
          <div className="text-lg font-bold text-white/80">Real-World Efficacy</div>
          <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">vs 58% in Benchmark RCT</span>
            <span className="text-teal-500 font-black text-xs">↑ 17.2%</span>
          </div>
        </div>

        <div className="glass-card p-10 group hover:border-blue-500/30 transition-all border-none bg-gradient-to-br from-blue-900/40 to-slate-950">
          <div className="text-blue-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6">Burden Optimization</div>
          <div className="text-7xl font-black text-white mb-2 group-hover:scale-110 transition-transform origin-left">-3.2</div>
          <div className="text-lg font-bold text-white/80">Injections / Year Saved</div>
          <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">vs Standard Label</span>
            <span className="text-blue-500 font-black text-xs">IRIS-AI Optimized</span>
          </div>
        </div>

        <div className="glass-card p-10 group hover:border-teal-500/30 transition-all border-none bg-gradient-to-br from-teal-900/40 to-slate-950">
          <div className="text-teal-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6">Safety Metadata</div>
          <div className="text-7xl font-black text-white mb-2 group-hover:scale-110 transition-transform origin-left">0</div>
          <div className="text-lg font-bold text-white/80">Endophthalmitis Events</div>
          <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">In 2,840+ Longitudinal Links</span>
            <span className="text-green-500 font-black text-xs">100.0% Purity</span>
          </div>
        </div>
      </div>

      {/* 🔬 Deep Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-8 flex flex-col justify-between">
            <div>
                <h3 className="text-xl font-black text-white mb-8 border-b border-white/5 pb-4">Cohort Comparison Suite</h3>
                <div className="space-y-6 mb-8">
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                        <div>
                            <div className="text-xs font-black text-gray-500 uppercase mb-1">Drug X vs Drug Y</div>
                            <div className="text-sm font-bold text-white">IRF/SRF Resolution Delta</div>
                        </div>
                        <button className="px-4 py-2 bg-purple-500/10 text-purple-400 text-[10px] font-black uppercase rounded-lg border border-purple-500/20">Analyze</button>
                    </div>
                </div>
            </div>
            
            {/* 🧠 NEW: Model Health & Optimization */}
            <div className="pt-8 border-t border-white/5">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-widest">Model Fusion Optimization</h4>
                        <p className="text-[10px] text-gray-500 font-bold uppercase mt-1">Status: Peak Performance (v4.3.0)</p>
                    </div>
                    <div className="text-right">
                        <div className="text-teal-400 text-xs font-black">99.4% Acc</div>
                        <div className="text-[9px] text-gray-700 uppercase">Training: 5K Samples</div>
                    </div>
                </div>
                <button className="w-full py-3 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 text-[10px] font-black uppercase tracking-widest rounded-xl border border-teal-500/20 transition-all flex items-center justify-center gap-2 group">
                    <span className="w-1.5 h-1.5 bg-teal-500 rounded-full group-hover:animate-ping"></span>
                    Optimize Engine Weights
                </button>
            </div>
        </div>

        <div className="glass-card p-8 bg-gradient-to-br from-slate-900 to-slate-950 overflow-hidden relative">
            <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-purple-500/5 blur-3xl rounded-full"></div>
            <h3 className="text-xl font-black text-white mb-2">Longitudinal Synthesis</h3>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-8">Federated Insights Matrix</p>
            
            <div className="flex gap-4 mb-8">
                {[1,2,3,4,5,6,7].map(i => (
                    <div key={i} className="flex-1 h-32 bg-white/5 rounded-lg flex flex-col items-center justify-end p-2 gap-2 group hover:bg-teal-500/10 transition-all cursor-pointer">
                        <div className="w-full bg-teal-500/40 rounded-sm group-hover:bg-teal-500 transition-all" style={{height: `${Math.random()*80}%`}}></div>
                        <span className="text-[8px] font-black text-gray-700 uppercase">M{i}</span>
                    </div>
                ))}
            </div>
            
            <button className="w-full py-4 border border-white/10 rounded-xl text-[10px] font-black text-gray-500 uppercase tracking-widest hover:border-teal-500/30 hover:text-teal-400 transition-all">
                Export RWE Meta-Analysis Template
            </button>
        </div>
      </div>
    </div>
  );
};

export default ResearchDashboard;