export class CopilotTrialModal {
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
      <div class="modal-panel" style="max-width:780px;width:92%;padding:28px;border-radius:20px;background:rgba(10,15,26,0.95);border:1px solid rgba(34,211,238,0.3);box-shadow:0 30px 90px rgba(0,0,0,0.82);color:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;">
          <div>
            <div style="font-family:var(--font-mono);font-size:11px;letter-spacing:0.12em;color:#22d3ee;">VECTOR RAG COPILOT &amp; TRIAL MATCHER</div>
            <h2 style="font-size:24px;font-weight:700;margin-top:4px;">Clinical Decision Support &amp; Trial Matching</h2>
          </div>
          <button id="copilot-close-btn" style="background:rgba(255,255,255,0.08);border:none;color:#f8fafc;width:34px;height:34px;border-radius:10px;cursor:pointer;font-size:18px;">&times;</button>
        </div>

        <div style="display:grid;grid-template-columns:1.1fr 0.9fr;gap:16px;">
          <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:16px;">
            <div style="font-family:var(--font-mono);font-size:11px;color:#22d3ee;margin-bottom:10px;">MEDICAL LLM COPILOT (clinical_guidelines.json)</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
              <button class="copilot-q-btn" data-q="interval" style="padding:6px 10px;border-radius:8px;border:1px solid rgba(34,211,238,0.3);background:rgba(34,211,238,0.1);color:#e2e8f0;font-size:11.5px;cursor:pointer;">Why 12w interval?</button>
              <button class="copilot-q-btn" data-q="tachy" style="padding:6px 10px;border-radius:8px;border:1px solid rgba(167,139,250,0.3);background:rgba(167,139,250,0.1);color:#e2e8f0;font-size:11.5px;cursor:pointer;">Assess CFH+ Tachyphylaxis</button>
              <button class="copilot-q-btn" data-q="fluid" style="padding:6px 10px;border-radius:8px;border:1px solid rgba(16,185,129,0.3);background:rgba(16,185,129,0.1);color:#e2e8f0;font-size:11.5px;cursor:pointer;">OCT Fluid Protocol</button>
            </div>
            <div id="copilot-answer" style="background:rgba(4,7,13,0.75);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:12px;font-size:12.5px;line-height:1.6;color:#cbd5e1;min-height:125px;">
              <strong style="color:#22d3ee;">Copilot (RAG):</strong> Based on <em>AAO Wet-AMD Treat-and-Extend Guidelines</em> and patient's RETFound-ViT embedding (subretinal fluid 342 µm, BCVA 58 letters), extending to 12-week intervals after fluid stabilization preserves visual acuity while cutting 9 injections/year.
            </div>
          </div>

          <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:16px;">
            <div style="font-family:var(--font-mono);font-size:11px;color:#10b981;margin-bottom:10px;">MATCHED CLINICAL TRIALS</div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div style="padding:10px;border-radius:10px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.25);">
                <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;">
                  <span>Faricimab Extended-Interval Study</span>
                  <span style="color:#10b981;font-family:var(--font-mono);">94% Match</span>
                </div>
                <div style="font-size:11px;color:#94a3b8;margin-top:4px;">Phase III &bull; Criteria: H35.31, BCVA 24–78, Age &ge; 50</div>
              </div>
              <div style="padding:10px;border-radius:10px;background:rgba(34,211,238,0.08);border:1px solid rgba(34,211,238,0.22);">
                <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;">
                  <span>CFH/ARMS2 Gene-Targeted Wet-AMD</span>
                  <span style="color:#22d3ee;font-family:var(--font-mono);">88% Match</span>
                </div>
                <div style="font-size:11px;color:#94a3b8;margin-top:4px;">Phase II &bull; Criteria: CFH+ Risk Allele, Anti-VEGF Naive/Prior</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private bindEvents() {
    this.element.addEventListener('click', (e) => {
      if (e.target === this.element) this.close();
    });
    this.element.querySelector('#copilot-close-btn')?.addEventListener('click', () => this.close());

    const answerEl = this.element.querySelector('#copilot-answer');
    const answers: Record<string, string> = {
      interval:
        '<strong style="color:#22d3ee;">Copilot (RAG):</strong> Based on <em>AAO Wet-AMD Treat-and-Extend Guidelines</em> and patient\'s RETFound-ViT embedding (subretinal fluid 342 µm, BCVA 58 letters), extending to 12-week intervals after fluid stabilization preserves visual acuity while cutting 9 injections/year.',
      tachy:
        '<strong style="color:#a78bfa;">Copilot (RAG):</strong> Patient carries <strong>CFH+</strong> risk marker with repeated anti-VEGF exposure. Dynamics Head predicts elevated tachyphylaxis probability—recommend switching agent or enrolling in the <em>CFH/ARMS2 Gene-Targeted</em> trial.',
      fluid:
        '<strong style="color:#10b981;">Copilot (RAG):</strong> Volumetric OCT shows localized subretinal fluid dome (342 µm). Next follow-up OCT scheduled in 4 weeks to confirm fluid regression before stepping up to 8w → 12w.',
    };

    this.element.querySelectorAll('.copilot-q-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = (btn as HTMLElement).dataset.q || 'interval';
        if (answerEl && answers[key]) answerEl.innerHTML = answers[key];
      });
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

