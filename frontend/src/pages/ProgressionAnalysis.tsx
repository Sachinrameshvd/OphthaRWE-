import React, { useState, useEffect, useCallback, useRef } from 'react';
import ShapVisualization from '../components/ShapVisualization';
import TrialMatcher from '../components/TrialMatcher';
import MedicalCopilot from '../components/MedicalCopilot';
import EconomicsDashboard from '../components/EconomicsDashboard';
import FederatedStatus from '../components/FederatedStatus';
import VolumetricTimeMachine from '../components/VolumetricTimeMachine';
import ModelBenchmarksModal from '../components/ModelBenchmarksModal';
import { motion } from 'framer-motion';
import { Download, Cpu, Play, Loader, ShieldAlert, Activity, Eye, Zap, Layers, Award } from 'lucide-react';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.08, delayChildren: 0.05 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
        opacity: 1, 
        y: 0, 
        transition: { type: "spring", stiffness: 90, damping: 16 }
    }
};

interface Patient {
    patient_id: number;
    age: number;
    gender: string;
    diagnosis_code: string;
    genomic_markers?: Record<string, string>;
}

interface RiskScores {
    three_year_progression: number;
    tachyphylaxis_probability: number;
    risk_category: string;
}

interface PredictionResult {
    prediction_id: string;
    patient_id: number;
    risk_scores: RiskScores;
    recommended_interval_weeks: number;
    confidence: number;
    clinical_recommendation: string;
    feature_contributions: Record<string, number>;
    inference_time_ms: number;
    model_version: string;
    images_analyzed?: { oct: boolean; fundus: boolean };
    zk_proof?: any;
}

interface ShapExplanation {
    prediction_id: string;
    waterfall_plot: string | null;
    force_plot: string | null;
    importance_chart: string | null;
    feature_ranking: Array<{ name: string; value: number; impact: string }>;
    top_risk_factor: string;
    top_protective_factor: string;
}

const API = 'http://localhost:8000';

const RISK_GRADIENTS: Record<string, string> = {
    CRITICAL: 'from-rose-600 to-red-700 shadow-red-900/40',
    HIGH: 'from-orange-500 to-amber-600 shadow-orange-900/40',
    MODERATE: 'from-amber-400 to-yellow-600 shadow-yellow-900/40',
    LOW: 'from-teal-400 to-emerald-600 shadow-teal-900/40',
};

const ProgressionAnalysis: React.FC = () => {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [selectedPatient, setSelectedPatient] = useState<number | null>(null);
    const [prediction, setPrediction] = useState<PredictionResult | null>(null);
    const [shapData, setShapData] = useState<ShapExplanation | null>(null);
    const [loading, setLoading] = useState(false);
    const [shapLoading, setShapLoading] = useState(false);
    const [octFile, setOctFile] = useState<File | null>(null);
    const [fundusFile, setFundusFile] = useState<File | null>(null);
    const [octPreview, setOctPreview] = useState<string | null>(null);
    const [fundusPreview, setFundusPreview] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [reportLoading, setReportLoading] = useState(false);
    const [timeMachineValue, setTimeMachineValue] = useState(0); 
    const [isBenchmarksOpen, setIsBenchmarksOpen] = useState(false);
    const octInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetch(`${API}/patients`)
            .then(r => r.json())
            .then(data => {
                setPatients(data);
                if (data.length > 0) setSelectedPatient(data[0].patient_id);
            })
            .catch(() => setError('Failed to load patients'));
    }, []);

    const handleImageSelect = useCallback((file: File, type: 'oct' | 'fundus') => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const url = e.target?.result as string;
            if (type === 'oct') {
                setOctFile(file);
                setOctPreview(url);
            } else {
                setFundusFile(file);
                setFundusPreview(url);
            }
        };
        reader.readAsDataURL(file);
    }, []);

    const runPrediction = async () => {
        if (!selectedPatient) return;
        setLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('patient_id', String(selectedPatient));
            if (octFile) formData.append('oct_image', octFile);
            if (fundusFile) formData.append('fundus_image', fundusFile);

            const res = await fetch(`${API}/predict_progression`, {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) throw new Error(`Prediction failed: ${res.statusText}`);
            const data: PredictionResult = await res.json();
            setPrediction(data);
            fetchShapExplanation(data.prediction_id);
        } catch (err: any) {
            setError(err.message || 'Prediction failed');
        } finally {
            setLoading(false);
        }
    };

    const fetchShapExplanation = async (predictionId: string) => {
        setShapLoading(true);
        try {
            const res = await fetch(`${API}/explain/${predictionId}`);
            if (res.ok) setShapData(await res.json());
        } catch { /* Optional module */ } finally {
            setShapLoading(false);
        }
    };

    const downloadReport = async () => {
        if (!selectedPatient) return;
        setReportLoading(true);
        try {
            const response = await fetch(`${API}/reports/generate/${selectedPatient}`);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `OPHTHA_PRO_REPORT_${selectedPatient}.pdf`;
            a.click();
        } catch (err: any) {
            setError('Report generation failed');
        } finally {
            setReportLoading(false);
        }
    };

    const currentPatient = patients.find(p => p.patient_id === selectedPatient);

    return (
        <motion.div 
            className="space-y-8 max-w-[1600px] mx-auto pb-24 px-4 sm:px-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            {/* 🛸 HUD / Status Bar */}
            <motion.div variants={itemVariants} className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 pb-2 border-b border-white/5">
                <div>
                    <h2 className="text-xs font-black text-teal-400 uppercase tracking-[0.4em] mb-1 flex items-center gap-2">
                        <span className="w-2 h-2 bg-teal-400 rounded-full animate-ping"></span>
                        Neural Engine Active
                    </h2>
                    <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tighter">
                        Progression <span className="text-gradient">Analysis</span>
                    </h1>
                </div>
                <div className="flex flex-wrap gap-3">
                    <button 
                        onClick={downloadReport} 
                        disabled={!prediction || reportLoading} 
                        className="glass-card px-5 py-2.5 text-xs font-black text-white hover:border-teal-500/50 transition-all uppercase tracking-widest flex items-center gap-2 disabled:opacity-50"
                    >
                        <Download className="w-3.5 h-3.5 text-teal-400" />
                        {reportLoading ? 'Processing...' : 'Export Clinical PDF'}
                    </button>
                    <button 
                        onClick={() => setIsBenchmarksOpen(true)}
                        className="glass-card px-5 py-2.5 text-[10px] font-black text-gray-300 hover:text-teal-400 hover:border-teal-500/40 uppercase tracking-widest border-white/5 flex items-center gap-2 transition-all cursor-pointer shadow-lg hover:shadow-teal-500/10"
                    >
                        <Award className="w-3.5 h-3.5 text-teal-400" />
                        Model: <span className="text-teal-400">RETFound-ViT (ROC-AUC 0.96)</span>
                    </button>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* 🧬 Biosphere Selector & Imaging Intake */}
                <motion.div variants={itemVariants} className="lg:col-span-3 space-y-6">
                    <div className="glass-card p-6 border-l-4 border-l-teal-500 shadow-lg">
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center justify-between">
                            Biological Instance
                            <span className="text-[10px] text-teal-400 font-mono">ID MATCH</span>
                        </h3>
                        <select
                            value={selectedPatient || ''}
                            onChange={(e) => setSelectedPatient(Number(e.target.value))}
                            className="w-full p-3.5 bg-slate-900/80 border border-white/10 rounded-xl text-white font-bold text-sm focus:outline-none focus:border-teal-500 transition-colors"
                        >
                            {patients.map(p => (
                                <option key={p.patient_id} value={p.patient_id} className="bg-slate-950">
                                    Patient ID: #{p.patient_id}
                                </option>
                            ))}
                        </select>
                        
                        {currentPatient && (
                            <div className="mt-5 space-y-3 pt-4 border-t border-white/5">
                                <div className="flex justify-between items-center px-1">
                                    <span className="text-gray-400 text-[10px] font-black uppercase tracking-wider">Dx Group</span>
                                    <span className="text-teal-400 font-black text-xs">{currentPatient.diagnosis_code}</span>
                                </div>
                                {currentPatient.genomic_markers && (
                                    <div className="space-y-2">
                                        <span className="text-gray-400 text-[10px] font-black uppercase tracking-wider px-1">Risk Biomarkers</span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {Object.entries(currentPatient.genomic_markers).map(([gene, status]) => (
                                                <div key={gene} className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold border ${status.includes('Risk') ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
                                                    {gene}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div 
                        className={`glass-card p-6 cursor-pointer shadow-lg group transition-all ${octPreview ? 'border-teal-500/40' : 'hover:border-teal-500/30'}`}
                        onClick={() => octInputRef.current?.click()}
                    >
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex justify-between items-center">
                            <span>OCT Imaging</span>
                            {octPreview ? <span className="text-teal-400 font-mono text-[10px]">ATTACHED</span> : <Eye className="w-3.5 h-3.5 text-gray-500" />}
                        </h3>
                        {octPreview ? (
                            <img src={octPreview} className="w-full h-28 object-cover rounded-xl border border-white/10" alt="Preview" />
                        ) : (
                            <div className="h-28 flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-xl group-hover:border-teal-500/30 group-hover:bg-white/5 transition-all">
                                <svg className="w-6 h-6 text-gray-500 mb-1.5 group-hover:text-teal-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Attach Volumetric Scan</span>
                            </div>
                        )}
                        <input ref={octInputRef} type="file" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageSelect(e.target.files[0], 'oct')} />
                    </div>

                    <motion.button
                        whileHover={{ scale: loading ? 1 : 1.02 }}
                        whileTap={{ scale: loading ? 1 : 0.98 }}
                        onClick={runPrediction}
                        disabled={loading}
                        className={`w-full py-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all shadow-xl flex items-center justify-center gap-2 ${
                            loading ? 'bg-slate-800 text-gray-500' : 'btn-premium text-white'
                        }`}
                    >
                        {loading ? <><Loader className="w-4 h-4 animate-spin text-teal-400" /> Crunching Neural Gates...</> : <><Play className="w-4 h-4 fill-white" /> Run Prediction</>}
                    </motion.button>
                </motion.div>

                {/* 🎛️ Prediction Dashboard */}
                <motion.div variants={itemVariants} className="lg:col-span-9 space-y-8">
                    {prediction ? (
                        <>
                            {/* Top KPI Cards Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                                <div className="glass-card p-6 flex flex-col justify-between min-h-[140px]">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Inference Confidence</span>
                                    <div className="my-2 text-3xl font-black text-white">{(prediction.confidence*100).toFixed(0)}%</div>
                                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                                        <div className="h-full bg-teal-400" style={{width: `${prediction.confidence*100}%`}}></div>
                                    </div>
                                </div>

                                <div className={`glass-card p-6 bg-gradient-to-br ${RISK_GRADIENTS[prediction.risk_scores.risk_category] || 'from-gray-700 to-gray-800'} border-none flex flex-col justify-between min-h-[140px] shadow-2xl ring-1 ring-white/20`}>
                                    <span className="text-[10px] font-black text-white/70 uppercase tracking-widest">Risk Category</span>
                                    <div className="my-2 text-3xl font-black text-white">{prediction.risk_scores.risk_category}</div>
                                    <div className="text-[10px] font-black text-white/80 uppercase tracking-widest">3-Year Horizon</div>
                                </div>

                                <div className="glass-card p-6 flex flex-col justify-between min-h-[140px]">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Target Interval</span>
                                    <div className="my-2 text-3xl font-black text-white">{prediction.recommended_interval_weeks} <span className="text-xs font-bold text-gray-400">WKS</span></div>
                                    <div className="text-[10px] font-black text-teal-400 uppercase tracking-widest">Personalized</div>
                                </div>

                                <div className="glass-card p-6 flex flex-col justify-between min-h-[140px]">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Tachyphylaxis Risk</span>
                                    <div className="my-2 text-3xl font-black text-white">{(prediction.risk_scores.tachyphylaxis_probability*100).toFixed(1)}%</div>
                                    <div className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Treatment Fatigue</div>
                                </div>
                            </div>

                            {/* Middle Analytics Grid: SHAP + 4D Volumetric Time Machine */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                                <div className="glass-card p-6 lg:p-8 flex flex-col justify-between shadow-xl">
                                    <div>
                                        <h3 className="text-lg font-black text-white mb-6 flex items-center gap-2.5">
                                            <div className="w-1.5 h-5 bg-purple-500 rounded-full"></div>
                                            Explainable AI (SHAP)
                                        </h3>
                                        {shapLoading ? (
                                            <div className="flex items-center justify-center h-64 text-xs font-black text-gray-500 uppercase tracking-widest animate-pulse">Computing Feature Flux...</div>
                                        ) : (
                                            <ShapVisualization data={shapData} featureContributions={prediction.feature_contributions} />
                                        )}
                                    </div>
                                </div>
                                
                                <div className="glass-card p-6 lg:p-8 flex flex-col justify-between shadow-xl">
                                    <div>
                                        <h3 className="text-lg font-black text-white mb-6 flex items-center gap-2.5">
                                            <div className="w-1.5 h-5 bg-teal-400 rounded-full shadow-[0_0_15px_rgba(20,184,166,0.5)]"></div>
                                            4D Volumetric Time Machine
                                        </h3>
                                        <VolumetricTimeMachine timeValue={timeMachineValue} riskCategory={prediction.risk_scores.risk_category} />
                                    </div>

                                    <div className="space-y-3 mt-4 pt-4 border-t border-white/5">
                                        <input 
                                            type="range" min="0" max="1" step="0.01" 
                                            value={timeMachineValue}
                                            onChange={(e) => setTimeMachineValue(parseFloat(e.target.value))}
                                            className="w-full accent-teal-400 h-2 bg-slate-900 rounded-full appearance-none cursor-pointer border border-white/10"
                                        />
                                        <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                            <span>Baseline (D0)</span>
                                            <span className="text-teal-400 italic">Simulating Retinal Morphing...</span>
                                            <span>Forecast (+24M)</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Row: Balanced 2-Column (Clinical Match & Privacy Node) + Full-Width Health Economics */}
                            <div className="space-y-8">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                                    <TrialMatcher patientId={selectedPatient} riskCategory={prediction.risk_scores.risk_category} />
                                    <FederatedStatus />
                                </div>
                                
                                <EconomicsDashboard patientId={selectedPatient} />
                            </div>
                        </>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="h-[520px] glass-card flex flex-col items-center justify-center text-center p-12"
                        >
                            <div className="w-24 h-24 bg-teal-500/10 rounded-full flex items-center justify-center mb-6 border border-teal-500/20">
                                 <Cpu className="w-12 h-12 text-teal-400" />
                            </div>
                            <h3 className="text-2xl font-black text-white mb-3">Diagnostic Sequence Required</h3>
                            <p className="max-w-md text-gray-400 text-xs font-medium leading-relaxed">
                                Select a biological patient instance and attach baseline OCT scans to initiate neural risk projection and financial modeling.
                            </p>
                            <div className="mt-8 flex gap-3">
                                <span className="px-4 py-1.5 bg-white/5 rounded-full text-[10px] font-mono font-bold text-gray-400 border border-white/5 uppercase">Neural Link Idle</span>
                                <span className="px-4 py-1.5 bg-teal-500/10 rounded-full text-[10px] font-mono font-bold text-teal-400 border border-teal-500/20 uppercase tracking-widest">Protocol 04 Ready</span>
                            </div>
                        </motion.div>
                    )}
                </motion.div>
            </div>

            <motion.div variants={itemVariants}>
                <MedicalCopilot patientId={selectedPatient} predictionId={prediction?.prediction_id || null} />
            </motion.div>

            <ModelBenchmarksModal isOpen={isBenchmarksOpen} onClose={() => setIsBenchmarksOpen(false)} />
        </motion.div>
    );
};

export default ProgressionAnalysis;
