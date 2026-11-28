import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, DollarSign, Clock, Zap } from 'lucide-react';

interface EconomicsData {
  patient_id: number;
  annual_visits_standard: number;
  annual_visits_ai: number;
  visits_saved: number;
  financial_savings: number;
  chair_time_saved_hours: number;
  physician_time_saved_hours: number;
  roi_percentage: number;
  efficiency_gain: string;
}

interface Props {
  patientId: number | null;
}

const EconomicsDashboard: React.FC<Props> = ({ patientId }) => {
  const [data, setData] = useState<EconomicsData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (patientId) {
      fetchImpact(patientId);
    }
  }, [patientId]);

  const fetchImpact = async (id: number) => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:8000/economics/impact/${id}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error("Failed to fetch economics impact", err);
    } finally {
      setLoading(false);
    }
  };

  if (!data || loading) return null;

  const chartData = [
    { name: 'Standard Regimen', visits: data.annual_visits_standard, color: '#475569' },
    { name: 'AI Optimized', visits: data.annual_visits_ai, color: '#10B981' },
  ];

  return (
    <div className="glass-card p-6 lg:p-8 border-l-4 border-l-emerald-500 relative overflow-hidden shadow-xl">
      {/* Background radial glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none"></div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Column: Financial Summary & Metrics */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                Health Economics &amp; ROI Analysis
              </h3>
            </div>
            <p className="text-xs text-gray-400 mb-4">Personalized cost-optimization &amp; clinical efficiency output</p>

            <div className="inline-flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-3.5 py-1.5 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-500/10">
              <Zap className="w-3.5 h-3.5" /> ROI: {data.roi_percentage}%
            </div>
          </div>

          <div className="space-y-3">
            {/* Metric 1 */}
            <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5 hover:border-emerald-500/30 transition-all flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-emerald-400" /> Annual Savings
                </span>
                <p className="text-xs text-gray-400 mt-0.5">Drug &amp; clinic overhead</p>
              </div>
              <span className="text-2xl font-black text-emerald-400">${data.financial_savings.toLocaleString()}</span>
            </div>

            {/* Metric 2 */}
            <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5 hover:border-teal-500/30 transition-all flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-teal-400" /> Clinic Capacity
                </span>
                <p className="text-xs text-gray-400 mt-0.5">Recovered chair-time / yr</p>
              </div>
              <span className="text-2xl font-black text-teal-400">+{data.chair_time_saved_hours} hrs</span>
            </div>

            {/* Metric 3 */}
            <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5 hover:border-cyan-500/30 transition-all flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-cyan-400" /> Efficiency Gain
                </span>
                <p className="text-xs text-gray-400 mt-0.5">Treatment burden reduction</p>
              </div>
              <span className="text-sm font-bold text-white bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">{data.efficiency_gain}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Visualization Chart */}
        <div className="lg:col-span-7 bg-slate-900/60 p-5 lg:p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
              Injections Per Year: Standard vs AI
            </span>
            <span className="text-[10px] font-mono text-teal-400 font-bold bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">
              Saved {data.visits_saved} Injections/yr
            </span>
          </div>

          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}
                  itemStyle={{ color: '#F8FAFC', fontWeight: 'bold' }}
                />
                <Bar dataKey="visits" radius={[8, 8, 0, 0]} barSize={48}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EconomicsDashboard;
