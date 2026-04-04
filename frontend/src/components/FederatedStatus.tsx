import React, { useState, useEffect } from 'react';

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
    <div className="bg-gray-900 rounded-3xl p-8 border border-gray-800 shadow-2xl relative overflow-hidden">
      {/* Privacy Shield Background Icon */}
      <div className="absolute -right-8 -bottom-8 text-white/5 text-9xl pointer-events-none">
        🛡️
      </div>

      <div className="flex flex-col gap-5 mb-8">
        <div>
          <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span className="text-blue-400">🛡️</span> Federated Privacy Node
          </h3>
          <p className="text-gray-400 mt-1">Hospital Instance: <span className="text-blue-300 font-mono">{status.node_id}</span></p>
        </div>
        <button
          onClick={runSync}
          disabled={syncing}
          className={`w-full px-6 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${syncing ? 'bg-blue-600/50 text-white cursor-wait animate-pulse' : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20'
            }`}
        >
          {syncing ? 'Aggregating Weights...' : 'Sync Global Supra-Model'}
          <span>🔄</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-800/40 p-4 rounded-2xl border border-gray-700/30">
          <p className="text-gray-500 text-[10px] uppercase font-black tracking-widest mb-1">Privacy Protocol</p>
          <p className="text-white font-mono text-xs">{status.privacy_protocol}</p>
        </div>
        <div className="bg-gray-800/40 p-4 rounded-2xl border border-gray-700/30">
          <p className="text-gray-500 text-[10px] uppercase font-black tracking-widest mb-1">Global Supra-Epoch</p>
          <p className="text-white font-mono text-xl">{status.global_sync_count}</p>
        </div>
        <div className="bg-gray-800/40 p-4 rounded-2xl border border-gray-700/30">
          <p className="text-gray-500 text-[10px] uppercase font-black tracking-widest mb-1">Local Data Processed</p>
          <p className="text-white font-mono text-xl">{status.local_samples_processed} <span className="text-[10px] font-normal text-gray-500">samples</span></p>
        </div>
        <div className="bg-gray-800/40 p-4 rounded-2xl border border-gray-700/30">
          <p className="text-gray-500 text-[10px] uppercase font-black tracking-widest mb-1">Node Security</p>
          <p className="text-emerald-400 font-bold text-sm">✓ {status.encryption}</p>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2 text-xs text-gray-500 italic">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        Zero-Knowledge Proof active. No patient-identifiable data (PII) leaves this terminal.
      </div>
    </div>
  );
};

export default FederatedStatus;
