export class DosingSimulatorModal {
  public element: HTMLElement;
  private weeks = 12;

  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'modal-backdrop';
    this.element.style.display = 'none';
    this.element.innerHTML = this.renderHTML();
    this.bindEvents();
  }

  private renderHTML() {
    return `
      <div class="modal-panel" style="max-width:760px;width:92%;padding:28px;border-radius:20px;background:rgba(10,15,26,0.95);border:1px solid rgba(34,211,238,0.28);box-shadow:0 30px 90px rgba(0,0,0,0.8);color:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:18px;">
          <div>
            <div style="font-family:var(--font-mono);font-size:11px;letter-spacing:0.12em;color:#22d3ee;text-transform:uppercase;">4D Digital Twin &amp; Economics Engine</div>
            <h2 style="font-size:24px;font-weight:700;margin-top:4px;">24-Month Anti-VEGF Interval Optimizer</h2>
          </div>
          <button id="dosing-close-btn" style="background:rgba(255,255,255,0.08);border:none;color:#f8fafc;width:34px;height:34px;border-radius:10px;cursor:pointer;font-size:18px;">&times;</button>
        </div>

        <p style="font-size:14px;color:#94a3b8;line-height:1.5;margin-bottom:20px;">
          Compare standard fixed 4-week anti-VEGF dosing ($1,800/injection) against OphthaPRO's AI-optimized Treat-and-Extend protocol.
        </p>

        <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:18px;margin-bottom:20px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <label for="dosing-slider" style="font-size:13px;font-weight:600;">AI-Recommended Interval (Weeks)</label>
            <span id="dosing-weeks-val" style="font-family:var(--font-mono);font-size:16px;font-weight:700;color:#10b981;">12 Weeks</span>
          </div>
          <input id="dosing-slider" type="range" min="4" max="16" step="2" value="12" style="width:100%;accent-color:#14b8a6;cursor:pointer;" />
          <div style="display:flex;justify-content:space-between;font-size:11px;color:#64748b;margin-top:6px;font-family:var(--font-mono);">
            <span>4w (Standard Fixed)</span>
            <span>8w (Moderate)</span>
            <span>12w (AI Optimal)</span>
            <span>16w (Extended)</span>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px;">
          <div style="padding:14px;border-radius:12px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.22);">
            <div style="font-size:11px;color:#94a3b8;font-family:var(--font-mono);">ANNUAL SAVINGS</div>
            <div id="econ-money" style="font-size:22px;font-weight:700;color:#10b981;margin-top:4px;">$16,200</div>
          </div>
          <div style="padding:14px;border-radius:12px;background:rgba(34,211,238,0.08);border:1px solid rgba(34,211,238,0.22);">
            <div style="font-size:11px;color:#94a3b8;font-family:var(--font-mono);">VISITS SAVED</div>
            <div id="econ-visits" style="font-size:22px;font-weight:700;color:#22d3ee;margin-top:4px;">9 / yr</div>
          </div>
          <div style="padding:14px;border-radius:12px;background:rgba(167,139,250,0.08);border:1px solid rgba(167,139,250,0.22);">
            <div style="font-size:11px;color:#94a3b8;font-family:var(--font-mono);">CHAIR TIME SAVED</div>
            <div id="econ-chair" style="font-size:22px;font-weight:700;color:#a78bfa;margin-top:4px;">6.8 hrs</div>
          </div>
          <div style="padding:14px;border-radius:12px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.22);">
            <div style="font-size:11px;color:#94a3b8;font-family:var(--font-mono);">BURDEN REDUCTION</div>
            <div id="econ-burden" style="font-size:22px;font-weight:700;color:#f59e0b;margin-top:4px;">69.2%</div>
          </div>
        </div>

        <div style="background:rgba(4,7,13,0.7);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:14px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:#94a3b8;margin-bottom:8px;font-family:var(--font-mono);">
            <span>24-Month Projected BCVA (ETDRS Letters)</span>
            <span><span style="color:#10b981;">● AI Protocol</span> &nbsp; <span style="color:#f43f5e;">● Untreated</span></span>
          </div>
          <canvas id="bcva-chart" width="680" height="160" style="width:100%;height:160px;display:block;"></canvas>
        </div>
      </div>
    `;
  }

  private bindEvents() {
    this.element.addEventListener('click', (e) => {
      if (e.target === this.element) this.close();
    });
    const closeBtn = this.element.querySelector('#dosing-close-btn');
    closeBtn?.addEventListener('click', () => this.close());

    const slider = this.element.querySelector('#dosing-slider') as HTMLInputElement;
    slider?.addEventListener('input', () => {
      this.weeks = parseInt(slider.value, 10);
      this.updateMetrics();
    });
  }

  private updateMetrics() {
    const standardVisits = Math.floor(52 / 4); // 13
    const aiVisits = Math.floor(52 / this.weeks);
    const visitsSaved = Math.max(0, standardVisits - aiVisits);
    const moneySaved = visitsSaved * 1800;
    const chairHours = ((visitsSaved * 45) / 60).toFixed(1);
    const burdenPct = ((visitsSaved / standardVisits) * 100).toFixed(1);

    const set = (id: string, text: string) => {
      const el = this.element.querySelector(id);
      if (el) el.textContent = text;
    };

    set('#dosing-weeks-val', `${this.weeks} Weeks`);
    set('#econ-money', `$${moneySaved.toLocaleString()}`);
    set('#econ-visits', `${visitsSaved} / yr`);
    set('#econ-chair', `${chairHours} hrs`);
    set('#econ-burden', `${burdenPct}%`);

    this.drawChart();
  }

  private drawChart() {
    const canvas = this.element.querySelector('#bcva-chart') as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let y = 25; y < h; y += 35) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const months = [0, 3, 6, 9, 12, 15, 18, 21, 24];
    const plotLine = (vals: number[], color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      vals.forEach((v, i) => {
        const x = (i / (months.length - 1)) * (w - 40) + 20;
        const y = h - ((v - 30) / 60) * (h - 30) - 15;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    // Untreated decline
    plotLine([58, 54, 49, 45, 41, 38, 36, 34, 32], '#f43f5e');
    // AI-optimized stability/gain (slight dip if >14w)
    const penalty = Math.max(0, (this.weeks - 12) * 0.6);
    plotLine(
      [58, 63, 67, 69 - penalty, 71 - penalty, 72 - penalty, 72 - penalty, 73 - penalty, 73 - penalty],
      '#10b981'
    );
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
    this.updateMetrics();
  }

  public close() {
    this.element.style.display = 'none';
  }
}

