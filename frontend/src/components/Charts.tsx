import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface BcvaData {
  visit_date: string;
  bcva_value: number;
}

interface ChartProps {
  data: BcvaData[];
  title?: string;
}

const BcvaTrendChart: React.FC<ChartProps> = ({ data, title = "BCVA Trend (LogMAR)" }) => {
  return (
    <div className="bg-gray-800 p-8 rounded-xl shadow-2xl">
      <h3 className="text-2xl font-semibold text-teal-300 mb-6">{title}</h3>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="visit_date" stroke="#9ca3af" />
          <YAxis stroke="#9ca3af" />
          <Tooltip
            contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
            labelStyle={{ color: '#64d6c0' }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="bcva_value"
            stroke="#14b8a6"
            strokeWidth={4}
            dot={{ fill: '#14b8a6', r: 6 }}
            name="Best Corrected Visual Acuity"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BcvaTrendChart;