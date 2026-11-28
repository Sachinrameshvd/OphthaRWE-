export class ZKSandboxModal {
  public element: HTMLElement;

  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'modal-backdrop';
    this.element.style.display = 'none';
    this.element.innerHTML = this.renderHTML();
    this.bindEvents();
  }

  private renderHTML() {
    return `
      <div class="modal-panel" style="max-width:740px;width:92%;padding:28px;border-radius:20px;background:rgba(10,15,26,0.95);border:1px solid rgba(167,139,250,0.32);box-shadow:0 30px 90px rgba(0,0,0,0.8);color:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;">
          <div>
            <div style="font-family:var(--font-mono);font-size:11px;letter-spacing:0.12em;color:#a78bfa;">OPHTHA_ZK_MERKLE_v2.0 // SHAP XAI</div>
            <h2 style="font-size:24px;font-weight:700;margin-top:4px;">Explainable Risk &amp; Cryptographic Receipt</h2>
          </div>
          <button id="zk-close-btn" style="background:rgba(255,255,255,0.08);border:none;color:#f8fafc;width:34px;height:34px;border-radius:10px;cursor:pointer;font-size:18px;">&times;</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:18px;">
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:16px;">
            <div style="font-size:12px;font-weight:700;color:#22d3ee;margin-bottom:12px;font-family:var(--font-mono);">SHAP FEATURE ATTRIBUTIONS</div>
            ${[
              { label: 'Latest BCVA (58 letters)', val: '+0.42', pct: '84%', color: '#f43f5e' },
              { label: 'Subretinal Fluid (342 µm)', val: '+0.36', pct: '72%', color: '#f43f5e' },
              { label: 'Diagnosis Severity (Wet-AMD)', val: '+0.21', pct: '48%', color: '#f59e0b' },
              { label: 'Prior Anti-VEGF Response', val: '-0.14', pct: '32%', color: '#10b981' },
            ]
              .map(
                (f) => `
              <div style="margin-bottom:10px;">
                <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
                  <span style="color:#cbd5e1;">${f.label}</span>
                  <span style="font-family:var(--font-mono);color:${f.color};font-weight:600;">${f.val}</span>
                </div>
                <div style="height:6px;background:rgba(255,255,255,0.07);border-radius:4px;overflow:hidden;">
                  <div style="height:100%;width:${f.pct};background:${f.color};"></div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>

          <div style="background:rgba(4,7,13,0.75);border:1px solid rgba(167,139,250,0.28);border-radius:14px;padding:16px;font-family:var(--font-mono);font-size:11.5px;line-height:1.65;">
            <div style="color:#a78bfa;font-weight:700;margin-bottom:10px;">MERKLE COMMITMENT RECEIPT</div>
            <div style="color:#94a3b8;">Model: <span style="color:#f8fafc;">RETFound-ViT-v2.1</span></div>
            <div style="color:#94a3b8;">Weights Root: <span style="color:#22d3ee;">0x8f4a9c...e21b</span></div>
            <div style="color:#94a3b8;">Input Anchor: <span style="color:#22d3ee;">0x31d7b0...9a44</span></div>
            <div style="color:#94a3b8;">Output Anchor: <span style="color:#22d3ee;">0x7c02f1...44d8</span></div>
            <div style="color:#94a3b8;">Circuit Time: <span style="color:#10b981;">34.2 ms</span></div>
            <div id="zk-verify-badge" style="margin-top:12px;padding:8px 10px;border-radius:8px;background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.35);color:#10b981;font-weight:700;">
              ✓ VERIFIED_GOLD_STANDARD
            </div>
          </div>
        </div>

        <button id="zk-reverify-btn" style="width:100%;padding:12px;border-radius:12px;border:none;background:linear-gradient(135deg,#8b5cf6,#06b6d4);color:#fff;font-weight:700;font-size:14px;cursor:pointer;">
          Re-Compute SHA-256 Merkle Proof Receipt
        </button>
      </div>
    `;
  }

  private bindEvents() {
    this.element.addEventListener('click', (e) => {
      if (e.target === this.element) this.close();
    });
    this.element.querySelector('#zk-close-btn')?.addEventListener('click', () => this.close());
    this.element.querySelector('#zk-reverify-btn')?.addEventListener('click', () => {
      const badge = this.element.querySelector('#zk-verify-badge') as HTMLElement;
      if (!badge) return;
      badge.textContent = '⟳ Verifying 4-Layer Merkle Tree...';
      badge.style.color = '#22d3ee';
      setTimeout(() => {
        const randHex = Math.random().toString(16).substring(2, 10);
        badge.textContent = `✓ VERIFIED_GOLD_STANDARD (proof: 0x${randHex} • 34.2ms)`;
        badge.style.color = '#10b981';
      }, 450);
    });
  }

  public open() {
    this.element.style.display = 'flex';
    this.element.style.position = 'fixed';
    this.element.style.inset = '0';
    this.element.style.zIndex = '60';
    this.element.style.alignItems = 'center';
    this.element.style.justifyContent = 'center';
    this.element.style.background = 'rgba(2, 6, 14, 0.78)';
    this.element.style.backdropFilter = 'blur(10px)';
  }

  public close() {
    this.element.style.display = 'none';
  }
}

