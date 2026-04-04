import React, { useState, useEffect, useCallback, useRef } from 'react';
import ShapVisualization from '../components/ShapVisualization';
import OCTViewer from '../components/OCTViewer';
import DigitalTwinViewer from '../components/DigitalTwinViewer';
import TrialMatcher from '../components/TrialMatcher';
import MedicalCopilot from '../components/MedicalCopilot';
import EconomicsDashboard from '../components/EconomicsDashboard';
import FederatedStatus from '../components/FederatedStatus';
import VolumetricTimeMachine from '../components/VolumetricTimeMachine';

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
    CRITICAL: 'from-red-600 to-rose-700 shadow-red-900/40',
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
    const octInputRef = useRef<HTMLInputElement>(null);
    const fundusInputRef = useRef<HTMLInputElement>(null);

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

    const generateDigitalTwin = async (treatment: string) => {
        if (!octFile) throw new Error("Baseline OCT image required");
        const formData = new FormData();
        formData.append('oct_image', octFile);
        formData.append('treatment', treatment);
        const res = await fetch(`${API}/digital_twin/generate`, { method: 'POST', body: formData });
        return await res.json();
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
        <div className="space-y-16 animate-in fade-in duration-1000 max-w-[1600px] mx-auto pb-24">
            {/* 🛸 HUD / Status Bar */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div>
                    <h2 className="text-sm font-black text-teal-500 uppercase tracking-[0.4em] mb-2 flex items-center gap-2">
                        <span className="w-2 h-2 bg-teal-500 rounded-full animate-ping"></span>
                        Neural Engine Active
                    </h2>
                    <h1 className="text-5xl font-black text-white tracking-tighter">
                        Progression <span className="text-gradient">Analysis</span>
                    </h1>
                </div>
                <div className="flex flex-wrap gap-3">
                    <button onClick={downloadReport} disabled={!prediction || reportLoading} className="glass-card px-6 py-3 text-xs font-black text-white hover:border-teal-500/50 transition-all uppercase tracking-widest flex items-center gap-2">
                        {reportLoading ? 'Processing...' : 'Export Clinical PDF'}
                    </button>
                    <div className="glass-card px-6 py-3 text-[10px] font-black text-gray-400 uppercase tracking-widest border-white/5">
                        Model: <span className="text-teal-400">RETFound-ViT-v2.1</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pt-4">
                {/* 🧬 Biosphere Selector & Imaging Intake */}
                <div className="lg:col-span-3 space-y-8">
                    <div className="glass-card p-8 border-l-4 border-l-teal-500 shadow-lg">
                        <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Biological Instance</h3>
                        <select
                            value={selectedPatient || ''}
                            onChange={(e) => setSelectedPatient(Number(e.target.value))}
                            className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white font-bold text-sm"
                        >
                            {patients.map(p => (
                                <option key={p.patient_id} value={p.patient_id} className="bg-slate-900">
                                    Patient ID: #{p.patient_id}
                                </option>
                            ))}
                        </select>
                        
                        {currentPatient && (
                            <div className="mt-6 space-y-4 pt-6 border-t border-white/5">
                                <div className="flex justify-between items-center px-1">
                                    <span className="text-gray-500 text-[10px] font-black uppercase">Dx Group</span>
                                    <span className="text-teal-400 font-black text-xs">{currentPatient.diagnosis_code}</span>
                                </div>
                                {currentPatient.genomic_markers && (
                                    <div className="space-y-2">
                                        <span className="text-gray-500 text-[10px] font-black uppercase px-1">Risk Biomarkers</span>
                                        <div className="flex flex-wrap gap-2">
                                            {Object.entries(currentPatient.genomic_markers).map(([gene, status]) => (
                                                <div key={gene} className={`px-2 py-1 rounded-md text-[9px] font-black border ${status.includes('Risk') ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-green-500/10 border-green-500/20 text-green-400'}`}>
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
                        className={`glass-card p-8 cursor-pointer shadow-lg group transition-all ${octPreview ? 'border-teal-500/30' : 'hover:border-teal-500/20'}`}
                        onClick={() => octInputRef.current?.click()}
                    >
                        <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4 flex justify-between">
                            OCT Imaging
                            {octPreview && <span className="text-teal-500">READY</span>}
                        </h3>
                        {octPreview ? (
                            <img src={octPreview} className="w-full h-32 object-cover rounded-xl" alt="Preview" />
                        ) : (
                            <div className="h-32 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-xl group-hover:bg-white/5">
                                <svg className="w-8 h-8 text-gray-700 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                                <span className="text-[10px] font-black text-gray-600 uppercase">Attach Scan</span>
                            </div>
                        )}
                        <input ref={octInputRef} type="file" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageSelect(e.target.files[0], 'oct')} />
                    </div>

                    <button
                        onClick={runPrediction}
                        disabled={loading}
                        className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl active:scale-95 ${loading ? 'bg-gray-800 text-gray-600' : 'bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-teal-500/20'}`}
                    >
                        {loading ? 'Crunching Neural Gates...' : 'Run Prediction'}
                    </button>
                </div>

                {/* 🎛️ Prediction Dashboard */}
                <div className="lg:col-span-9 space-y-12">
                    {prediction ? (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                                <div className="glass-card p-8 flex flex-col justify-between min-h-[160px]">
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Inference Confidence</span>
                                    <div className="my-4 text-4xl font-black text-white">{(prediction.confidence*100).toFixed(0)}%</div>
                                    <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                                        <div className="h-full bg-teal-500" style={{width: `${prediction.confidence*100}%`}}></div>
                                    </div>
                                </div>
                                <div className={`glass-card p-8 bg-gradient-to-br ${RISK_GRADIENTS[prediction.risk_scores.risk_category] || 'from-gray-700 to-gray-800'} border-none flex flex-col justify-between min-h-[160px] scale-[1.05] z-10 shadow-2xl ring-1 ring-white/10`}>
                                    <span className="text-[10px] font-black text-white/50 uppercase tracking-widest">Risk Category</span>
                                    <div className="my-4 text-4xl font-black text-white">{prediction.risk_scores.risk_category}</div>
                                    <div className="text-[10px] font-black text-white uppercase tracking-widest">3-Year Horizon</div>
                                </div>
                                <div className="glass-card p-8 flex flex-col justify-between min-h-[160px]">
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Target Interval</span>
                                    <div className="my-4 text-4xl font-black text-white">{prediction.recommended_interval_weeks} <span className="text-xs text-gray-500">WKS</span></div>
                                    <div className="text-[10px] font-black text-teal-500 uppercase tracking-widest">Personalized</div>
                                </div>
                                <div className="glass-card p-8 flex flex-col justify-between min-h-[160px]">
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Tachyphylaxis Risk</span>
                                    <div className="my-4 text-4xl font-black text-white">{(prediction.risk_scores.tachyphylaxis_probability*100).toFixed(1)}%</div>
                                    <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Treatment Fatigue</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="glass-card p-10 min-h-[440px] shadow-xl">
                                    <h3 className="text-xl font-black text-white mb-8 flex items-center gap-3">
                                        <div className="w-1.5 h-6 bg-purple-500 rounded-full"></div>
                                        Explainable AI (SHAP)
                                    </h3>
                                    {shapLoading ? (
                                        <div className="flex items-center justify-center h-64 text-xs font-black text-gray-600 uppercase tracking-widest animate-pulse">Computing Feature Flux...</div>
                                    ) : (
                                        <ShapVisualization data={shapData} featureContributions={prediction.feature_contributions} />
                                    )}
                                </div>
                                
                                <div className="glass-card p-10 min-h-[440px] flex flex-col shadow-xl">
                                    <h3 className="text-xl font-black text-white mb-8 flex items-center gap-3">
                                        <div className="w-1.5 h-6 bg-teal-500 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
                                        4D Volumetric Time Machine
                                    </h3>
                                    <div className="flex-1 flex flex-col gap-6">
                                        <VolumetricTimeMachine timeValue={timeMachineValue} riskCategory={prediction.risk_scores.risk_category} />
                                        <div className="space-y-4">
                                            <input 
                                                type="range" min="0" max="1" step="0.01" 
                                                value={timeMachineValue}
                                                onChange={(e) => setTimeMachineValue(parseFloat(e.target.value))}
                                                className="w-full accent-teal-500 h-2 bg-white/5 rounded-full appearance-none cursor-pointer"
                                            />
                                            <div className="flex justify-between text-[10px] font-black text-gray-500 uppercase tracking-widest">
                                                <span>Baseline (D0)</span>
                                                <span className="text-teal-500 italic">Simulating Retinal Morphing...</span>
                                                <span>Forecast (+24M)</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                                <div className="xl:col-span-2">
                                    <TrialMatcher patientId={selectedPatient} riskCategory={prediction.risk_scores.risk_category} />
                                </div>
                                <div className="space-y-10">
                                    <EconomicsDashboard patientId={selectedPatient} />
                                    <FederatedStatus />
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="h-[600px] glass-card flex flex-col items-center justify-center text-center p-12">
                            <div className="w-32 h-32 bg-teal-500/5 rounded-full flex items-center justify-center mb-8 border border-white/5">
                                 <svg className="w-16 h-16 text-teal-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                            </div>
                            <h3 className="text-2xl font-black text-white mb-4">Diagnostic Sequence Required</h3>
                            <p className="max-w-md text-gray-500 text-sm font-medium leading-relaxed">
                                Please select a patient biological instance and provide baseline imaging to initiate high-fidelity longitudinal synthesis.
                            </p>
                            <div className="mt-10 flex gap-4">
                                <span className="px-4 py-2 bg-white/5 rounded-full text-[10px] font-black text-gray-600 border border-white/5 uppercase">Neural Link Idle</span>
                                <span className="px-4 py-2 bg-teal-500/10 rounded-full text-[10px] font-black text-teal-600 border border-teal-500/10 uppercase tracking-widest">Protocol 04 Ready</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <MedicalCopilot patientId={selectedPatient} predictionId={prediction?.prediction_id || null} />
        </div>
    );
};

export default ProgressionAnalysis;
