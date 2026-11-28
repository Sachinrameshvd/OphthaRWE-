import React, { useState } from 'react';
import { BarChart2, Waves, Zap, TrendingDown, ShieldAlert, ShieldCheck } from 'lucide-react';

interface ShapExplanation {
    waterfall_plot: string | null;
    force_plot: string | null;
    importance_chart: string | null;
    feature_ranking: Array<{ name: string; value: number; impact: string }>;
    top_risk_factor: string;
    top_protective_factor: string;
}

interface Props {
    data: ShapExplanation | null;
    featureContributions?: Record<string, number>;
}

const FEATURE_LABELS: Record<string, string> = {
    age: 'Age',
    gender_male: 'Gender (Male)',
    diagnosis_severity: 'Diagnosis Severity',
    diabetes: 'Diabetes',
    hypertension: 'Hypertension',
    cardiovascular: 'Cardiovascular',
    renal: 'Renal Disease',
    smoking: 'Smoking',
    hyperlipidemia: 'Hyperlipidemia',
    obesity: 'Obesity',
    latest_bcva: 'Latest BCVA',
    baseline_bcva: 'Baseline BCVA',
    bcva_delta: 'BCVA Change',
    bcva_volatility: 'BCVA Volatility',
    visit_count: 'Visit Count',
    bcva_trend: 'BCVA Trend',
    injection_count: 'Injection Count',
    drug_efficacy: 'Drug Efficacy',
};

type Tab = 'interactive' | 'waterfall' | 'force' | 'importance';

const ShapVisualization: React.FC<Props> = ({ data, featureContributions }) => {
    const [activeTab, setActiveTab] = useState<Tab>('interactive');

    const contributions = data?.feature_ranking ||
        (featureContributions
            ? Object.entries(featureContributions)
                .map(([name, value]) => ({
                    name: FEATURE_LABELS[name] || name.replace(/_/g, ' '),
                    value,
                    impact: value > 0 ? 'increases_risk' : 'decreases_risk',
                }))
                .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
            : []);

    const maxAbs = Math.max(...contributions.map(c => Math.abs(c.value)), 0.001);

    const tabs: { id: Tab; label: string; available: boolean; icon: React.ReactNode }[] = [
        { id: 'interactive', label: 'Interactive', available: contributions.length > 0, icon: <BarChart2 className="w-3.5 h-3.5" /> },
        { id: 'waterfall', label: 'Waterfall', available: !!data?.waterfall_plot, icon: <Waves className="w-3.5 h-3.5" /> },
        { id: 'force', label: 'Force Plot', available: !!data?.force_plot, icon: <Zap className="w-3.5 h-3.5" /> },
        { id: 'importance', label: 'Importance', available: !!data?.importance_chart, icon: <TrendingDown className="w-3.5 h-3.5" /> },
    ];

    return (
        <div className="space-y-4">
            {/* Tabs */}
            <div className="flex gap-2 flex-wrap pb-2 border-b border-white/5">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => tab.available && setActiveTab(tab.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                            activeTab === tab.id
                                ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                                : tab.available
                                    ? 'bg-slate-900/60 text-gray-300 hover:bg-slate-800 border border-white/5'
                                    : 'bg-slate-900/20 text-gray-600 cursor-not-allowed border border-transparent'
                        }`}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* Interactive Bar Chart */}
            {activeTab === 'interactive' && contributions.length > 0 && (
                <div className="space-y-4">
                    {/* Top Factors Summary */}
                    {data && (
                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 flex items-center gap-3">
                                <ShieldAlert className="w-5 h-5 text-rose-400 flex-shrink-0" />
                                <div>
                                    <p className="text-rose-400 text-[9px] font-black uppercase tracking-widest">TOP RISK FACTOR</p>
                                    <p className="text-white font-bold text-xs truncate">{data.top_risk_factor}</p>
                                </div>
                            </div>
                            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-3 flex items-center gap-3">
                                <ShieldCheck className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                                <div>
                                    <p className="text-cyan-400 text-[9px] font-black uppercase tracking-widest">TOP PROTECTIVE FACTOR</p>
                                    <p className="text-white font-bold text-xs truncate">{data.top_protective_factor}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Feature Bars */}
                    <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                        {contributions.slice(0, 10).map((feat, idx) => {
                            const pct = (Math.abs(feat.value) / maxAbs) * 100;
                            const isPositive = feat.value > 0;
                            return (
                                <div key={idx} className="group flex items-center gap-3 hover:bg-slate-800/40 rounded-lg px-2 py-1 transition-all">
                                    <span className="text-gray-300 text-xs w-36 text-right flex-shrink-0 font-medium group-hover:text-white transition-colors truncate">
                                        {feat.name}
                                    </span>
                                    <div className="flex-1 flex items-center gap-2">
                                        <div className="flex-1 h-3.5 bg-slate-900/80 rounded-full overflow-hidden border border-white/5">
                                            <div
                                                className={`h-full rounded-full transition-all duration-500 ${
                                                    isPositive ? 'bg-gradient-to-r from-rose-500 to-red-600' : 'bg-gradient-to-r from-cyan-500 to-blue-600'
                                                }`}
                                                style={{ width: `${Math.max(pct, 4)}%` }}
                                            />
                                        </div>
                                        <span className={`text-[11px] font-mono font-bold w-14 text-right ${isPositive ? 'text-rose-400' : 'text-cyan-400'}`}>
                                            {feat.value > 0 ? '+' : ''}{feat.value.toFixed(4)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Legend */}
                    <div className="flex gap-6 pt-2 text-[10px] font-mono text-gray-400 justify-center border-t border-white/5">
                        <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Increases Risk
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span> Decreases Risk
                        </span>
                    </div>
                </div>
            )}

            {/* Server-rendered plots */}
            {activeTab === 'waterfall' && data?.waterfall_plot && (
                <div className="flex justify-center p-2">
                    <img
                        src={`data:image/png;base64,${data.waterfall_plot}`}
                        alt="SHAP Waterfall Plot"
                        className="max-w-full rounded-xl shadow-lg border border-white/10"
                    />
                </div>
            )}

            {activeTab === 'force' && data?.force_plot && (
                <div className="flex justify-center p-2">
                    <img
                        src={`data:image/png;base64,${data.force_plot}`}
                        alt="SHAP Force Plot"
                        className="max-w-full rounded-xl shadow-lg border border-white/10"
                    />
                </div>
            )}

            {activeTab === 'importance' && data?.importance_chart && (
                <div className="flex justify-center p-2">
                    <img
                        src={`data:image/png;base64,${data.importance_chart}`}
                        alt="Feature Importance Chart"
                        className="max-w-full rounded-xl shadow-lg border border-white/10"
                    />
                </div>
            )}

            {/* No data state */}
            {contributions.length === 0 && !data && (
                <div className="text-center py-12 text-gray-500 text-xs font-mono">
                    Run a prediction to compute SHAP explainability feature flux
                </div>
            )}
        </div>
    );
};

export default ShapVisualization;
