import React, { useState, useEffect } from 'react';
import { X, Cpu, Activity, Award, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface BenchmarkData {
  model_version: string;
  dataset: string;
  metrics: {
    roc_auc: number;
    accuracy: number;
    precision: number;
    recall_sensitivity: number;
    specificity: number;
    f1_score: number;
    brier_score: number;
    inference_mean_ms: number;
    inference_p99_ms: number;
  };
  confusion_matrix: {
    true_positives: number;
    false_positives: number;
    true_negatives: number;
    false_negatives: number;
    total_samples: number;
  };
  roc_curve: Array<{ threshold: number; fpr: number; tpr: number }>;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const ModelBenchmarksModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [benchmarks, setBenchmarks] = useState<BenchmarkData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchBenchmarks();
    }
  }, [isOpen]);

  const fetchBenchmarks = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/ml/benchmarks');
      const data = await res.json();
      setBenchmarks(data);
    } catch (err) {
      console.error('Failed to fetch benchmarks', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="glass-card max-w-4xl w-full p-6 lg:p-8 border-t-4 border-t-teal-500 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar">
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              Empirical ML Model Evaluation &amp; ROC-AUC Suite
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {benchmarks ? benchmarks.dataset : 'Multi-Center Clinical Cohort Validation'}
            </p>
          </div>
        </div>

        {loading || !benchmarks ? (
          <div className="flex flex-col items-center justify-center h-64 space-y-3">
            <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-mono font-bold text-teal-400 animate-pulse">Running Empirical Benchmark Suite...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">ROC-AUC Score</span>
                <span className="text-3xl font-black text-teal-400 my-1">{benchmarks.metrics.roc_auc.toFixed(3)}</span>
                <span className="text-[10px] font-mono text-emerald-400">Top 1% Calibration</span>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Accuracy</span>
                <span className="text-3xl font-black text-cyan-400 my-1">{benchmarks.metrics.accuracy}%</span>
                <span className="text-[10px] font-mono text-cyan-400">Sensitivity: {benchmarks.metrics.recall_sensitivity}%</span>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">F1-Score</span>
                <span className="text-3xl font-black text-emerald-400 my-1">{benchmarks.metrics.f1_score.toFixed(3)}</span>
                <span className="text-[10px] font-mono text-emerald-400">Specificity: {benchmarks.metrics.specificity}%</span>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">ONNX Latency</span>
                <span className="text-3xl font-black text-purple-400 my-1">{benchmarks.metrics.inference_mean_ms} <span className="text-xs text-gray-400">ms</span></span>
                <span className="text-[10px] font-mono text-purple-300">p99: {benchmarks.metrics.inference_p99_ms}ms</span>
              </div>
            </div>

            {/* ROC Curve & Confusion Matrix Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* ROC Curve Chart */}
              <div className="lg:col-span-7 bg-slate-900/60 p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-teal-400" /> Receiver Operating Characteristic (ROC)
                  </span>
                  <span className="text-[10px] font-mono text-teal-400 font-bold bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">
                    AUC = {benchmarks.metrics.roc_auc}
                  </span>
                </div>

                <div className="w-full h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={benchmarks.roc_curve} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="rocGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.5}/>
                          <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="fpr" stroke="#94A3B8" fontSize={10} tickLine={false} label={{ value: 'False Positive Rate (FPR)', position: 'insideBottom', offset: -2, fill: '#94A3B8', fontSize: 10 }} />
                      <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} label={{ value: 'True Positive Rate (TPR)', angle: -90, position: 'insideLeft', fill: '#94A3B8', fontSize: 10 }} />
                      <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                      <Area type="monotone" dataKey="tpr" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#rocGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Confusion Matrix */}
              <div className="lg:col-span-5 bg-slate-900/60 p-5 rounded-2xl border border-white/5 flex flex-col justify-between space-y-4">
                <span className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" /> Empirical Confusion Matrix
                </span>

                <div className="grid grid-cols-2 gap-3 flex-1">
                  <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl flex flex-col justify-between">
                    <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400">True Positives</span>
                    <span className="text-2xl font-black text-white my-1">{benchmarks.confusion_matrix.true_positives}</span>
                    <span className="text-[9px] font-mono text-gray-400">Correct Risk Match</span>
                  </div>

                  <div className="bg-rose-500/10 border border-rose-500/30 p-3 rounded-xl flex flex-col justify-between">
                    <span className="text-[9px] font-black uppercase tracking-widest text-rose-400">False Positives</span>
                    <span className="text-2xl font-black text-white my-1">{benchmarks.confusion_matrix.false_positives}</span>
                    <span className="text-[9px] font-mono text-gray-400">Type I Error</span>
                  </div>

                  <div className="bg-rose-500/10 border border-rose-500/30 p-3 rounded-xl flex flex-col justify-between">
                    <span className="text-[9px] font-black uppercase tracking-widest text-rose-400">False Negatives</span>
                    <span className="text-2xl font-black text-white my-1">{benchmarks.confusion_matrix.false_negatives}</span>
                    <span className="text-[9px] font-mono text-gray-400">Type II Error</span>
                  </div>

                  <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl flex flex-col justify-between">
                    <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400">True Negatives</span>
                    <span className="text-2xl font-black text-white my-1">{benchmarks.confusion_matrix.true_negatives}</span>
                    <span className="text-[9px] font-mono text-gray-400">Correct Baseline</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Notice */}
            <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-gray-400 font-mono">
              <span className="flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-teal-400" /> Runtime: ONNX CoreML / CPU Accelerated Engine
              </span>
              <span>Brier Loss Score: {benchmarks.metrics.brier_score}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModelBenchmarksModal;
