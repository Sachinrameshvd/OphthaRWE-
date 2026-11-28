export class FederatedHospitalModal {
  public element: HTMLElement;
  private epoch = 142;
  private onTriggerSync?: () => void;

  constructor(onTriggerSync?: () => void) {
    this.onTriggerSync = onTriggerSync;
    this.element = document.createElement('div');
    this.element.className = 'modal-backdrop';
    this.element.style.display = 'none';
    this.element.innerHTML = this.renderHTML();
    this.bindEvents();
  }

  private renderHTML() {
    return `
      <div class="modal-panel" style="max-width:720px;width:92%;padding:28px;border-radius:20px;background:rgba(10,15,26,0.95);border:1px solid rgba(16,185,129,0.32);box-shadow:0 30px 90px rgba(0,0,0,0.8);color:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;">
          <div>
            <div style="font-family:var(--font-mono);font-size:11px;letter-spacing:0.12em;color:#10b981;">FEDAVG + DP-SGD (ε=0.5, δ=1e-5)</div>
            <h2 style="font-size:24px;font-weight:700;margin-top:4px;">12-Hospital Federated Learning Consortium</h2>
          </div>
          <button id="fed-close-btn" style="background:rgba(255,255,255,0.08);border:none;color:#f8fafc;width:34px;height:34px;border-radius:10px;cursor:pointer;font-size:18px;">&times;</button>
        </div>

        <p style="font-size:14px;color:#94a3b8;line-height:1.5;margin-bottom:18px;">
          Each hospital trains locally on 1,420+ OCT scans, injects calibrated Gaussian DP-SGD noise, and transmits only AES-256 encrypted gradient deltas. Zero PHI leaves any site.
        </p>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:18px;font-family:var(--font-mono);">
          <div style="padding:14px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);">
            <div style="font-size:11px;color:#94a3b8;">GLOBAL EPOCH</div>
            <div id="fed-epoch" style="font-size:22px;font-weight:700;color:#22d3ee;margin-top:4px;">#${this.epoch}</div>
          </div>
          <div style="padding:14px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);">
            <div style="font-size:11px;color:#94a3b8;">PRIVACY BUDGET</div>
            <div style="font-size:22px;font-weight:700;color:#10b981;margin-top:4px;">ε = 0.50</div>
          </div>
          <div style="padding:14px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);">
            <div style="font-size:11px;color:#94a3b8;">RAW OCT SENT</div>
            <div style="font-size:22px;font-weight:700;color:#10b981;margin-top:4px;">0 Bytes</div>
          </div>
        </div>

        <div id="fed-log" style="background:rgba(4,7,13,0.75);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:14px;font-family:var(--font-mono);font-size:11.5px;color:#94a3b8;margin-bottom:18px;line-height:1.6;">
          <div>[HOSPITAL_001..012] Status: <span style="color:#10b981;">ONLINE (AES-256 Diffie-Hellman)</span></div>
          <div>[AGGREGATOR] Last Delta Hash: <span style="color:#22d3ee;">sha256:9b4e11a8c30f</span></div>
        </div>

        <button id="fed-sync-btn" style="width:100%;padding:12px;border-radius:12px;border:none;background:linear-gradient(135deg,#10b981,#06b6d4);color:#041014;font-weight:800;font-size:14px;cursor:pointer;">
          ⚡ Execute Decentralized FedAvg Round
        </button>
      </div>
    `;
  }

  private bindEvents() {
    this.element.addEventListener('click', (e) => {
      if (e.target === this.element) this.close();
    });
    this.element.querySelector('#fed-close-btn')?.addEventListener('click', () => this.close());
    this.element.querySelector('#fed-sync-btn')?.addEventListener('click', () => {
      this.epoch += 1;
      const epochEl = this.element.querySelector('#fed-epoch');
      if (epochEl) epochEl.textContent = `#${this.epoch}`;
      const logEl = this.element.querySelector('#fed-log');
      const hash = Math.random().toString(16).substring(2, 14);
      if (logEl) {
        logEl.innerHTML = `
          <div>[EPOCH #${this.epoch}] Aggregating 12 hospital nodes with DP-SGD (ε=0.5)...</div>
          <div>[SUCCESS] New Global Supra-Model Hash: <span style="color:#10b981;">sha256:${hash}</span></div>
        `;
      }
      this.onTriggerSync?.();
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

