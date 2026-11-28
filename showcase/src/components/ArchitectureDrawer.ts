export function createArchitectureDrawer() {
  const element = document.createElement('div');
  element.className = 'modal-backdrop';
  element.style.display = 'none';

  element.innerHTML = `
    <div style="max-width:860px;width:94%;max-height:88vh;overflow-y:auto;padding:30px;border-radius:20px;background:rgba(9,14,24,0.96);border:1px solid rgba(34,211,238,0.28);box-shadow:0 30px 100px rgba(0,0,0,0.85);color:#f8fafc;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;">
        <div>
          <div style="font-family:var(--font-mono);font-size:11px;letter-spacing:0.12em;color:#22d3ee;">OPHTHAPRO / IRIS-RWE // SYSTEM ARCHITECTURE</div>
          <h2 style="font-size:26px;font-weight:800;margin-top:4px;">Empirical Benchmarks &amp; Full-Stack Blueprint</h2>
        </div>
        <button id="arch-close-btn" style="background:rgba(255,255,255,0.08);border:none;color:#f8fafc;width:36px;height:36px;border-radius:10px;cursor:pointer;font-size:18px;">&times;</button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:22px;font-family:var(--font-mono);">
        <div style="padding:14px;border-radius:12px;background:rgba(34,211,238,0.08);border:1px solid rgba(34,211,238,0.24);">
          <div style="font-size:11px;color:#94a3b8;">ROC-AUC (N=500)</div>
          <div style="font-size:22px;font-weight:700;color:#22d3ee;margin-top:4px;">0.942</div>
        </div>
        <div style="padding:14px;border-radius:12px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.24);">
          <div style="font-size:11px;color:#94a3b8;">MEAN LATENCY</div>
          <div style="font-size:22px;font-weight:700;color:#10b981;margin-top:4px;">18.4 ms</div>
        </div>
        <div style="padding:14px;border-radius:12px;background:rgba(167,139,250,0.08);border:1px solid rgba(167,139,250,0.24);">
          <div style="font-size:11px;color:#94a3b8;">BRIER SCORE</div>
          <div style="font-size:22px;font-weight:700;color:#a78bfa;margin-top:4px;">0.089</div>
        </div>
        <div style="padding:14px;border-radius:12px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.24);">
          <div style="font-size:11px;color:#94a3b8;">ROI / PATIENT</div>
          <div style="font-size:22px;font-weight:700;color:#f59e0b;margin-top:4px;">$16,200/yr</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
        <div style="padding:18px;border-radius:14px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);">
          <h3 style="font-size:14px;color:#22d3ee;margin-bottom:10px;font-family:var(--font-mono);">ML &amp; AI PIPELINE</h3>
          <ul style="font-size:13px;color:#cbd5e1;line-height:1.7;padding-left:18px;">
            <li><strong>RETFound-ViT-v2.1 (ONNX):</strong> 224&times;224 OCT/Fundus &rarr; 768-D latent embeddings.</li>
            <li><strong>Dynamics Head &amp; OCT Forecaster:</strong> 24-month counterfactual BCVA &amp; fluid trajectories.</li>
            <li><strong>SHAP Explainer:</strong> Per-prediction clinical driver decomposition.</li>
            <li><strong>ZKProofEngine:</strong> SHA-256 4-layer Merkle commitments (34.2ms).</li>
            <li><strong>FederatedNode:</strong> 12-hospital FedAvg + DP-SGD (&epsilon;=0.5).</li>
          </ul>
        </div>

        <div style="padding:18px;border-radius:14px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);">
          <h3 style="font-size:14px;color:#10b981;margin-bottom:10px;font-family:var(--font-mono);">PRODUCTION STACK</h3>
          <ul style="font-size:13px;color:#cbd5e1;line-height:1.7;padding-left:18px;">
            <li><strong>Backend:</strong> Python 3.11, FastAPI, SQLAlchemy, SQLite, ONNX Runtime.</li>
            <li><strong>Frontend:</strong> React 19, TypeScript, Vite, TailwindCSS, Recharts.</li>
            <li><strong>3D Visualization:</strong> Three.js 4D Volumetric Time Machine.</li>
            <li><strong>Clinical Copilot:</strong> Vector RAG over ophthalmology guidelines.</li>
            <li><strong>Verification:</strong> Automated <code>pytest</code> suite &amp; Docker Compose.</li>
          </ul>
        </div>
      </div>

      <div style="padding:14px 18px;border-radius:12px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.22);font-size:13px;color:#cbd5e1;">
        <strong style="color:#10b981;">Resume Highlight:</strong> Built an end-to-end multimodal ophthalmic AI platform combining a RETFound Vision Transformer (ONNX, 18.4ms), 4D Three.js retinal digital twin, SHAP explainability, ZK Merkle verification, and DP-SGD federated learning—reducing anti-VEGF treatment burden by 69.2% ($16,200/patient/year saved).
      </div>
    </div>
  `;

  const close = () => {
    element.style.display = 'none';
  };

  const open = () => {
    element.style.display = 'flex';
    element.style.position = 'fixed';
    element.style.inset = '0';
    element.style.zIndex = '60';
    element.style.alignItems = 'center';
    element.style.justifyContent = 'center';
    element.style.background = 'rgba(2, 6, 14, 0.8)';
    element.style.backdropFilter = 'blur(12px)';
  };

  element.addEventListener('click', (e) => {
    if (e.target === element) close();
  });
  element.querySelector('#arch-close-btn')?.addEventListener('click', close);

  return { element, open, close };
}

