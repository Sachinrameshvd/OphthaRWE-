import React, { useState } from 'react';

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

type Tab = 'waterfall' | 'force' | 'importance' | 'interactive';

const ShapVisualization: React.FC<Props> = ({ data, featureContributions }) => {
    const [activeTab, setActiveTab] = useState<Tab>('interactive');

    // Use feature_ranking from SHAP data, or build from featureContributions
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

    const tabs: { id: Tab; label: string; available: boolean }[] = [
        { id: 'interactive', label: '📊 Interactive', available: contributions.length > 0 },
        { id: 'waterfall', label: '🌊 Waterfall', available: !!data?.waterfall_plot },
        { id: 'force', label: '⚡ Force Plot', available: !!data?.force_plot },
        { id: 'importance', label: '📉 Importance', available: !!data?.importance_chart },
    ];

    return (
        <div>
            {/* Tabs */}
            <div className="flex gap-2 mb-6 flex-wrap">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => tab.available && setActiveTab(tab.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id
                                ? 'bg-teal-600 text-white shadow-lg shadow-teal-500/20'
                                : tab.available
                                    ? 'bg-gray-700/50 text-gray-300 hover:bg-gray-700'
                                    : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Interactive Bar Chart */}
            {activeTab === 'interactive' && contributions.length > 0 && (
                <div>
                    {/* Top Factors Summary */}
                    {data && (
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                                <p className="text-red-400 text-xs font-semibold mb-1">TOP RISK FACTOR</p>
                                <p className="text-white font-bold">{data.top_risk_factor}</p>
                            </div>
                            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                                <p className="text-blue-400 text-xs font-semibold mb-1">TOP PROTECTIVE FACTOR</p>
                                <p className="text-white font-bold">{data.top_protective_factor}</p>
                            </div>
                        </div>
                    )}

                    {/* Feature Bars */}
                    <div className="space-y-2">
                        {contributions.slice(0, 12).map((feat, idx) => {
                            const pct = (Math.abs(feat.value) / maxAbs) * 100;
                            const isPositive = feat.value > 0;
                            return (
                                <div key={idx} className="group flex items-center gap-3 hover:bg-gray-700/30 rounded-lg p-2 transition-all">
                                    <span className="text-gray-300 text-sm w-40 text-right flex-shrink-0 group-hover:text-white transition-colors">
                                        {feat.name}
                                    </span>
                                    <div className="flex-1 flex items-center gap-2">
                                        <div className="flex-1 h-5 bg-gray-700/40 rounded relative overflow-hidden">
                                            <div
                                                className={`h-full rounded transition-all duration-700 ${isPositive ? 'bg-red-500/80' : 'bg-blue-500/80'
                                                    }`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        <span className={`text-xs font-mono w-16 text-right ${isPositive ? 'text-red-400' : 'text-blue-400'
                                            }`}>
                                            {feat.value > 0 ? '+' : ''}{feat.value.toFixed(4)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Legend */}
                    <div className="flex gap-6 mt-4 text-xs text-gray-400 justify-center">
                        <span className="flex items-center gap-1">
                            <span className="w-3 h-3 rounded bg-red-500/80"></span> Increases Risk
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="w-3 h-3 rounded bg-blue-500/80"></span> Decreases Risk
                        </span>
                    </div>
                </div>
            )}

            {/* Server-rendered plots */}
            {activeTab === 'waterfall' && data?.waterfall_plot && (
                <div className="flex justify-center">
                    <img
                        src={`data:image/png;base64,${data.waterfall_plot}`}
                        alt="SHAP Waterfall Plot"
                        className="max-w-full rounded-xl shadow-lg"
                    />
                </div>
            )}

            {activeTab === 'force' && data?.force_plot && (
                <div className="flex justify-center">
                    <img
                        src={`data:image/png;base64,${data.force_plot}`}
                        alt="SHAP Force Plot"
                        className="max-w-full rounded-xl shadow-lg"
                    />
                </div>
            )}

            {activeTab === 'importance' && data?.importance_chart && (
                <div className="flex justify-center">
                    <img
                        src={`data:image/png;base64,${data.importance_chart}`}
                        alt="Feature Importance Chart"
                        className="max-w-full rounded-xl shadow-lg"
                    />
                </div>
            )}

            {/* No data state */}
            {contributions.length === 0 && !data && (
                <div className="text-center py-12 text-gray-500">
                    Run a prediction to see SHAP explainability analysis
                </div>
            )}
        </div>
    );
};

export default ShapVisualization;
