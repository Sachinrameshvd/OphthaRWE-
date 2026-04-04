import React, { useState } from 'react';

interface Snapshot {
  month: number;
  status: string;
  image_base64: string;
}

interface TrajectoryData {
  treatment: string;
  trajectory: Snapshot[];
}

interface Props {
  baselineImage: File | null;
  baselinePreview: string | null;
  onGenerate: (treatment: string) => Promise<TrajectoryData | null>;
  onMonthChange?: (month: number) => void;
}

const DigitalTwinViewer: React.FC<Props> = ({ baselineImage, baselinePreview, onGenerate, onMonthChange }) => {
  const [loading, setLoading] = useState(false);
  const [treatment, setTreatment] = useState('None');
  const [activeData, setActiveData] = useState<TrajectoryData | null>(null);
  const [monthIndex, setMonthIndex] = useState(0);

  const handleGenerate = async () => {
    if (!baselineImage) return;
    setLoading(true);
    try {
      const data = await onGenerate(treatment);
      setActiveData(data);
      setMonthIndex(0); // Reset to baseline
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const currentSnapshot = activeData?.trajectory[monthIndex];

  return (
    <div className="bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 shadow-xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h3 className="text-xl font-bold bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent flex items-center gap-2">
            🧬 Longitudinal AI Digital Twin
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            Visual forecasting of OCT progression under different treatment scenarios
          </p>
        </div>
        
        <div className="flex gap-3 mt-4 md:mt-0 w-full md:w-auto">
          <select
            value={treatment}
            onChange={(e) => setTreatment(e.target.value)}
            className="flex-1 md:w-48 p-2.5 bg-gray-700/50 rounded-xl text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="None">No Treatment</option>
            <option value="Aflibercept">Aflibercept (Standard)</option>
            <option value="Faricimab">Faricimab (Intensive)</option>
          </select>
          <button
            onClick={handleGenerate}
            disabled={!baselineImage || loading}
            className={`px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg ${
              baselineImage && !loading
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/30'
                : 'bg-gray-700 text-gray-400 cursor-not-allowed'
            }`}
          >
            {loading ? 'Simulating...' : 'Forecast'}
          </button>
        </div>
      </div>

      {!activeData && !loading && (
        <div className="flex flex-col md:flex-row gap-6 items-center">
          <div className="flex-1 w-full bg-gray-900 rounded-xl border border-gray-700 h-64 flex flex-col items-center justify-center p-4">
            {baselinePreview ? (
              <img src={baselinePreview} alt="Baseline" className="max-h-56 object-contain rounded-lg opacity-80 mix-blend-screen" />
            ) : (
              <span className="text-gray-500">Upload an OCT scan to generate a Digital Twin.</span>
            )}
            <span className="mt-2 text-xs font-mono text-gray-500">BASELINE</span>
          </div>
          <div className="hidden md:flex flex-col items-center justify-center text-gray-600 px-4">
            <span className="text-2xl">⚡</span>
            <span className="text-xs tracking-widest mt-1">AI</span>
          </div>
          <div className="flex-1 w-full bg-gray-900/50 rounded-xl border border-gray-800 border-dashed h-64 flex flex-col items-center justify-center">
            <span className="text-5xl mb-3 opacity-20">🔮</span>
            <span className="text-gray-600 text-sm">Target future state will appear here</span>
          </div>
        </div>
      )}

      {loading && (
        <div className="h-64 flex flex-col items-center justify-center bg-gray-900 rounded-xl border border-gray-700">
          <div className="relative w-24 h-24 mb-4">
            <div className="absolute inset-0 border-4 border-t-blue-500 border-blue-500/20 rounded-full animate-spin"></div>
            <div className="absolute inset-2 border-4 border-b-teal-500 border-teal-500/20 rounded-full animate-spin-reverse"></div>
          </div>
          <span className="text-blue-400 font-mono animate-pulse">Running Monte Carlo Diffusion Simulation...</span>
        </div>
      )}

      {activeData && !loading && currentSnapshot && (
        <div className="space-y-6">
          {/* Dual View Compare */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-900 rounded-xl p-3 border border-gray-700 relative overflow-hidden group">
              <span className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold text-gray-300 border border-gray-600">
                Baseline (Month 0)
              </span>
              <img src={`data:image/jpeg;base64,${activeData.trajectory[0].image_base64}`} alt="Baseline" className="w-full h-56 object-contain rounded-lg" />
            </div>

            <div className="bg-gray-900 rounded-xl p-3 border border-gray-700 relative overflow-hidden ring-1 ring-blue-500/30">
              <span className="absolute top-4 left-4 z-10 bg-blue-900/80 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold text-blue-200 border border-blue-500/50">
                Forecast: Month {currentSnapshot.month}
              </span>
              <img src={`data:image/jpeg;base64,${currentSnapshot.image_base64}`} alt={`Month ${currentSnapshot.month}`} className="w-full h-56 object-contain rounded-lg" />
              
              {/* Status overlay */}
              <div className="absolute bottom-4 inset-x-0 flex justify-center">
                <span className={`px-4 py-1.5 rounded-full text-xs font-bold shadow-lg border backdrop-blur-md ${
                  currentSnapshot.status.includes('Worsening') 
                    ? 'bg-red-900/80 text-red-200 border-red-500/50' 
                    : currentSnapshot.status.includes('Improving')
                    ? 'bg-emerald-900/80 text-emerald-200 border-emerald-500/50'
                    : 'bg-blue-900/80 text-blue-200 border-blue-500/50'
                }`}>
                  {currentSnapshot.status}
                </span>
              </div>
            </div>
          </div>

          {/* Timeline Slider */}
          <div className="bg-gray-900/60 rounded-xl p-5 border border-gray-700">
            <div className="flex justify-between text-xs text-gray-400 font-mono mb-2">
              <span>0 M</span>
              <span>6 M</span>
              <span>12 M</span>
              <span>18 M</span>
              <span>24 M</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="4" 
              value={monthIndex}
              onChange={(e) => {
                const idx = parseInt(e.target.value);
                setMonthIndex(idx);
                if (onMonthChange) onMonthChange(idx);
              }}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="mt-4 text-center">
              <span className="text-lg font-bold text-white">Month {currentSnapshot.month} Projection</span>
              <p className="text-gray-400 text-sm mt-1">Treatment Plan: <span className="text-blue-400 font-semibold">{activeData.treatment}</span></p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DigitalTwinViewer;
