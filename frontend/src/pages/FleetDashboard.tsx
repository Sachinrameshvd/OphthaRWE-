import React, { useState, useEffect } from 'react';
// SVG Icons for Phase 14 & 16 (Zero-Dependency)
const ActivityIcon = ({ size = 24, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
    </svg>
);
const TrendingUpIcon = ({ size = 24, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
        <polyline points="17 6 23 6 23 12"></polyline>
    </svg>
);
const AlertTriangleIcon = ({ size = 24, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
        <line x1="12" y1="9" x2="12" y2="13"></line>
        <line x1="12" y1="17" x2="12.01" y2="17"></line>
    </svg>
);
const DollarSignIcon = ({ size = 24, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <line x1="12" y1="1" x2="12" y2="23"></line>
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
    </svg>
);
const ClockIcon = ({ size = 24, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10"></circle>
        <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
);
const UsersIcon = ({ size = 24, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
);
const ShieldIcon = ({ size = 24, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
    </svg>
);
const ZapIcon = ({ size = 24, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
);

interface FleetStats {
    system_health: {
        total_patients: number;
        high_risk_alerts: number;
        moderate_risk: number;
        stable_population: number;
    };
    financial_impact: {
        total_savings_usd: number;
        drug_waste_reduction: string;
        clinic_roi_factor: string;
        chair_time_saved_hours: number;
    };
    clinical_excellence: {
        vision_loss_prevented_est: number;
        avg_confidence_score: number;
        federated_nodes_active: number;
    };
}

interface FleetAlert {
    id: string;
    patient_id: number;
    risk: number;
    category: string;
    timestamp: string;
    recommendation: string;
}

const FleetDashboard: React.FC = () => {
    const [stats, setStats] = useState<FleetStats | null>(null);
    const [alerts, setAlerts] = useState<FleetAlert[]>([]);
    const [loading, setLoading] = useState(true);

    const API = 'http://localhost:8000';

    useEffect(() => {
        const fetchFleetData = async () => {
            try {
                const [statsRes, alertsRes] = await Promise.all([
                    fetch(`${API}/fleet/stats`),
                    fetch(`${API}/fleet/alerts`)
                ]);
                const statsData = await statsRes.json();
                const alertsData = await alertsRes.json();
                setStats(statsData);
                setAlerts(alertsData);
            } catch (err) {
                console.error("Failed to fetch fleet metrics", err);
            } finally {
                setLoading(false);
            }
        };
        fetchFleetData();
    }, []);

    if (loading || !stats) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-[10px] font-black text-teal-500 uppercase tracking-[0.4em] animate-pulse">Syncing Population Health Nodes...</div>
            </div>
        );
    }

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
                <div>
                    <h2 className="text-sm font-black text-red-500 uppercase tracking-[0.4em] mb-2 flex items-center gap-2">
                        <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                        Live Fleet Control
                    </h2>
                    <h1 className="text-5xl font-black text-white tracking-tighter">
                        Fleet <span className="text-gradient">Command</span>
                    </h1>
                </div>
                <div className="flex gap-4">
                    <div className="glass-card px-6 py-4 border-l-4 border-l-teal-500 text-right">
                        <div className="text-teal-400 font-mono text-xs font-black">UPTIME: 99.98%</div>
                        <div className="text-gray-500 text-[9px] uppercase tracking-widest mt-1">Status: Stable</div>
                    </div>
                </div>
            </div>

            {/* High Impact KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <div className="glass-card p-8 group hover:border-teal-500/30 transition-all border-none bg-gradient-to-br from-teal-900/40 to-slate-950">
                    <span className="text-[10px] font-black text-teal-500 uppercase tracking-widest block mb-6">Total RWE Savings</span>
                    <h2 className="text-4xl font-black text-white mb-2">${stats.financial_impact.total_savings_usd.toLocaleString()}</h2>
                    <div className="flex items-center gap-2 text-teal-400 text-[10px] font-black uppercase">
                        <TrendingUpIcon size={14} /> {stats.financial_impact.drug_waste_reduction} Waste Redux
                    </div>
                </div>

                <div className="glass-card p-8 group hover:border-red-500/30 transition-all border-none bg-gradient-to-br from-red-900/40 to-slate-950 scale-105 z-10 shadow-2xl">
                    <span className="text-[10px] font-black text-red-500 uppercase tracking-widest block mb-6">High Risk Priority</span>
                    <h2 className="text-4xl font-black text-white mb-2">{stats.system_health.high_risk_alerts} Alerts</h2>
                    <div className="flex items-center gap-2 text-red-400 text-[10px] font-black uppercase">
                        <AlertTriangleIcon size={14} /> Critical Threshold Meta
                    </div>
                </div>

                <div className="glass-card p-8 group hover:border-purple-500/30 transition-all border-none bg-gradient-to-br from-purple-900/40 to-slate-950">
                    <span className="text-[10px] font-black text-purple-500 uppercase tracking-widest block mb-6">Chair Time Optimized</span>
                    <h2 className="text-4xl font-black text-white mb-2">{stats.financial_impact.chair_time_saved_hours.toFixed(0)} Hours</h2>
                    <div className="flex items-center gap-2 text-purple-400 text-[10px] font-black uppercase">
                        <ZapIcon size={14} /> Capacity Efficiency
                    </div>
                </div>

                <div className="glass-card p-8 group hover:border-blue-500/30 transition-all border-none bg-gradient-to-br from-blue-900/40 to-slate-950">
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest block mb-6">Federated Nodes</span>
                    <h2 className="text-4xl font-black text-white mb-2">{stats.clinical_excellence.federated_nodes_active} Active</h2>
                    <div className="flex items-center gap-2 text-blue-400 text-[10px] font-black uppercase">
                        <ShieldIcon size={14} /> Secure Model Fusion
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* Population Heatmap Simulation */}
                <div className="xl:col-span-8 glass-card p-10">
                    <div className="flex justify-between items-center mb-12">
                        <h3 className="text-2xl font-black text-white flex items-center gap-3">
                            <ActivityIcon className="text-teal-500" /> 
                            Population Distribution
                        </h3>
                        <div className="flex gap-4">
                            <span className="px-3 py-1 bg-red-500/10 text-red-500 text-[9px] font-black uppercase border border-red-500/20 rounded-full">High Risk</span>
                            <span className="px-3 py-1 bg-yellow-500/10 text-yellow-500 text-[9px] font-black uppercase border border-yellow-500/20 rounded-full">Moderate</span>
                            <span className="px-3 py-1 bg-teal-500/10 text-teal-500 text-[9px] font-black uppercase border border-teal-500/20 rounded-full">Stable</span>
                        </div>
                    </div>
                    
                    {/* Visual Chart Simulation */}
                    <div className="flex items-end gap-3 h-64 mb-12">
                        {[40, 65, 30, 85, 45, 70, 55, 90, 35, 60, 50, 75, 40, 55, 30].map((val, i) => (
                            <div 
                                key={i}
                                className={`flex-1 rounded-t-xl transition-all hover:scale-y-110 origin-bottom cursor-pointer relative group ${
                                    val > 70 ? 'bg-red-500/40 hover:bg-red-500' : val > 40 ? 'bg-yellow-500/40 hover:bg-yellow-500' : 'bg-teal-500/40 hover:bg-teal-500'
                                }`}
                                style={{ height: `${val}%` }}
                            >
                                <div className="absolute top-[-30px] left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-white/10 backdrop-blur-md px-2 py-1 rounded text-[8px] font-bold text-white transition-opacity">{val}%</div>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-3 gap-8 pt-8 border-t border-white/5">
                        <div>
                            <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">Total Patient Cohort</p>
                            <p className="text-3xl font-black text-white">{stats.system_health.total_patients.toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">Clinic ROI Factor</p>
                            <p className="text-3xl font-black text-teal-400">{stats.financial_impact.clinic_roi_factor}</p>
                        </div>
                        <div>
                            <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">Vision Loss Prevented</p>
                            <p className="text-3xl font-black text-purple-400">{stats.clinical_excellence.vision_loss_prevented_est}</p>
                        </div>
                    </div>
                </div>

                {/* Real-time Alerts Panel */}
                <div className="xl:col-span-4 glass-card p-8 flex flex-col border-l-4 border-l-red-500/50">
                    <h3 className="text-xl font-black text-white mb-8 flex items-center justify-between">
                        <span className="flex items-center gap-3">Priority Events</span>
                        <span className="text-[10px] bg-red-500/10 text-red-500 px-2 py-1 rounded-md font-black">LIVE</span>
                    </h3>
                    <div className="flex-1 space-y-4 overflow-y-auto max-h-[520px] pr-2 custom-scrollbar">
                        {alerts.map((alert) => (
                            <div key={alert.id} className="p-5 bg-white/5 rounded-2xl border border-white/5 hover:border-red-500/30 transition-all cursor-pointer group relative overflow-hidden">
                                {alert.risk > 0.8 && <div className="absolute top-0 right-0 p-1 bg-red-500 text-[8px] font-black text-slate-950 uppercase px-2 rounded-bl-lg">Critical</div>}
                                <div className="flex justify-between items-start mb-3">
                                    <span className="text-gray-500 text-[10px] font-black tracking-widest uppercase">ID: {alert.patient_id}</span>
                                    <span className="text-[9px] text-gray-700 font-mono">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                                </div>
                                <h4 className="text-white font-bold text-sm mb-3">
                                    Vision Risk Detected: <span className="text-red-400 font-black">{(alert.risk * 100).toFixed(1)}%</span>
                                </h4>
                                <div className="flex gap-2">
                                    <button className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-[9px] font-black uppercase text-gray-400 rounded-lg transition-all border border-white/5">Profile</button>
                                    <button className="flex-1 py-2 bg-teal-500/10 hover:bg-teal-500/20 text-[9px] font-black uppercase text-teal-400 rounded-lg transition-all border border-teal-500/20">Audit</button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="mt-8 w-full py-5 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-teal-500/20">
                        Initiate Systems Audit
                    </button>
                </div>
            </div>

            {/* AI Stability Indicator */}
            <div className="glass-card p-6 border-white/5 flex items-center justify-between">
                <div className="flex gap-8">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-teal-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Engine Stability</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Federated Linkage</span>
                    </div>
                </div>
                <div className="text-[10px] font-black text-gray-700 uppercase tracking-[0.2em]">
                    OphthaRWE // MULTIMODAL FLEET CONTROL // V4.2.0
                </div>
            </div>
        </div>
    );
};

export default FleetDashboard;
