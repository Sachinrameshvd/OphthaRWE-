import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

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
    { name: 'Standard', visits: data.annual_visits_standard, color: '#4B5563' },
    { name: 'AI Optimized', visits: data.annual_visits_ai, color: '#10B981' },
  ];

  return (
    <div className="bg-gray-900 rounded-3xl p-8 border border-gray-800 shadow-2xl">
      <div className="flex flex-col gap-4 mb-8">
        <div>
          <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span className="text-emerald-400">💰</span> Health Economics & ROI
          </h3>
          <p className="text-gray-400 mt-1">Personalized cost-optimization analysis</p>
        </div>
        <div className="bg-emerald-500/10 text-emerald-400 px-4 py-2 rounded-2xl border border-emerald-500/20 font-bold text-sm w-fit">
          ROI: {data.roi_percentage}%
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 gap-4">
          <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700/50">
            <p className="text-gray-400 text-xs uppercase font-bold tracking-widest mb-1">Annual Savings</p>
            <p className="text-4xl font-black text-emerald-400">${data.financial_savings.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-2">Reduction in drug & clinic costs</p>
          </div>
          
          <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700/50">
            <p className="text-gray-400 text-xs uppercase font-bold tracking-widest mb-1">Clinic Capacity</p>
            <p className="text-3xl font-black text-teal-400">+{data.chair_time_saved_hours} hrs</p>
            <p className="text-xs text-gray-500 mt-2">Recovered chair-time per year</p>
          </div>

          <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700/50">
            <p className="text-gray-400 text-xs uppercase font-bold tracking-widest mb-1">Efficiency Gain</p>
            <p className="text-lg font-bold text-white">{data.efficiency_gain}</p>
          </div>
        </div>

        {/* Chart */}
        <div className="w-full h-56 bg-gray-800/30 rounded-2xl p-6 border border-gray-700/30 mt-2">
          <p className="text-gray-400 text-xs uppercase font-bold tracking-widest mb-6 text-center">Injections per Year: Standard vs AI</p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
              <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Bar dataKey="visits" radius={[4, 4, 0, 0]} barSize={60}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default EconomicsDashboard;
