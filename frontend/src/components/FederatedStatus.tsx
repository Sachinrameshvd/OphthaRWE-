import React, { useState, useEffect } from 'react';
import { ShieldCheck, RefreshCw, Lock, Cpu, Database, Network } from 'lucide-react';

interface FedStatus {
  node_id: string;
  status: string;
  encryption: string;
  privacy_protocol: string;
  local_samples_processed: number;
  global_sync_count: number;
  last_sync_timestamp: number;
  up_to_date: boolean;
}

const FederatedStatus: React.FC = () => {
  const [status, setStatus] = useState<FedStatus | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await fetch('http://localhost:8000/federated/status');
      const json = await res.json();
      setStatus(json);
    } catch (err) {
      console.error("Fed status failed", err);
    }
  };

  const runSync = async () => {
    setSyncing(true);
    try {
      await fetch('http://localhost:8000/federated/sync', { method: 'POST' });
      await fetchStatus();
    } catch (err) {
      console.error("Sync failed", err);
    } finally {
      setTimeout(() => setSyncing(false), 800);
    }
  };

  if (!status) return null;

  return (
    <div className="glass-card p-6 lg:p-8 border-l-4 border-l-cyan-500 relative overflow-hidden flex flex-col justify-between h-full min-h-[380px] shadow-xl">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 blur-3xl rounded-full pointer-events-none"></div>

      <div>
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-black text-white tracking-tight">Federated Privacy Node</h3>
          </div>
          <span className="text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 px-3 py-1 rounded-full border border-cyan-500/20">
            Node: {status.node_id}
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed mb-5">
          Decentralized privacy-preserving neural aggregation. Local patient weights are computed on-premise without exposing PII.
        </p>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-white/5 hover:border-cyan-500/30 transition-all">
            <div className="flex items-center gap-1.5 text-gray-400 text-[10px] uppercase font-black tracking-widest mb-1">
              <Lock className="w-3 h-3 text-cyan-400" /> Protocol
            </div>
            <p className="text-white font-mono text-xs font-bold truncate">{status.privacy_protocol}</p>
          </div>

          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-white/5 hover:border-cyan-500/30 transition-all">
            <div className="flex items-center gap-1.5 text-gray-400 text-[10px] uppercase font-black tracking-widest mb-1">
              <Network className="w-3 h-3 text-teal-400" /> Supra-Epoch
            </div>
            <p className="text-white font-mono text-base font-bold">#{status.global_sync_count}</p>
          </div>

          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-white/5 hover:border-cyan-500/30 transition-all">
            <div className="flex items-center gap-1.5 text-gray-400 text-[10px] uppercase font-black tracking-widest mb-1">
              <Database className="w-3 h-3 text-blue-400" /> Local Samples
            </div>
            <p className="text-white font-mono text-base font-bold">{status.local_samples_processed} <span className="text-[10px] font-normal text-gray-400">pts</span></p>
          </div>

          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-white/5 hover:border-cyan-500/30 transition-all">
            <div className="flex items-center gap-1.5 text-gray-400 text-[10px] uppercase font-black tracking-widest mb-1">
              <Cpu className="w-3 h-3 text-emerald-400" /> Security
            </div>
            <p className="text-emerald-400 font-bold text-xs truncate">✓ {status.encryption}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={runSync}
          disabled={syncing}
          className={`w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2 ${
            syncing 
              ? 'bg-cyan-600/40 text-white cursor-wait animate-pulse' 
              : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-cyan-500/20'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Aggregating Model Weights...' : 'Sync Global Supra-Model'}
        </button>

        <div className="flex items-center justify-center gap-2 text-[10px] text-gray-400 italic">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Zero-Knowledge Proof active. Zero PII transmitted.
        </div>
      </div>
    </div>
  );
};

export default FederatedStatus;
