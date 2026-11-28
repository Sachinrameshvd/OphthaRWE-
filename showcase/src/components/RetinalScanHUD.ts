export class RetinalScanHUD {
  public element: HTMLElement;
  private timer: any = null;

  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'camera-scan-hud';
    this.element.style.cssText = `
      position: fixed;
      top: 92px;
      right: 36px;
      width: 340px;
      padding: 18px 20px;
      border-radius: 16px;
      background: rgba(8, 13, 24, 0.9);
      border: 1px solid rgba(34, 211, 238, 0.35);
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(34, 211, 238, 0.14);
      backdrop-filter: blur(16px);
      z-index: 40;
      font-family: var(--font-mono);
      color: #f8fafc;
      opacity: 0;
      pointer-events: none;
      transform: translateY(-10px);
      transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    `;

    this.element.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <span style="font-size:11px;letter-spacing:0.12em;color:#22d3ee;font-weight:700;">RETFOUND-ViT-v2.1 // ONNX</span>
        <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.18);color:#10b981;">18.4 ms</span>
      </div>
      <div style="font-size:12px;color:#94a3b8;line-height:1.6;">
        <div>Input Tensor: <span style="color:#f8fafc;">[1, 3, 224, 224] FP32</span></div>
        <div>Latent Output: <span style="color:#a78bfa;">768-D Retinal Vector</span></div>
        <div>Subretinal Fluid: <span style="color:#f43f5e;">342 µm (CRITICAL)</span></div>
        <div>Baseline BCVA: <span style="color:#f59e0b;">58 ETDRS Letters</span></div>
        <div>ROC-AUC Confidence: <span style="color:#10b981;">0.942 (p &lt; 0.001)</span></div>
      </div>
      <div style="margin-top:12px;height:3px;width:100%;background:rgba(255,255,255,0.08);border-radius:4px;overflow:hidden;">
        <div id="retinal-scan-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#22d3ee,#8b5cf6);transition:width 0.9s ease;"></div>
      </div>
    `;
  }

  public trigger() {
    if (this.timer) clearTimeout(this.timer);
    this.element.style.opacity = '1';
    this.element.style.transform = 'translateY(0)';

    const bar = this.element.querySelector('#retinal-scan-bar') as HTMLElement;
    if (bar) {
      bar.style.width = '0%';
      requestAnimationFrame(() => {
        bar.style.width = '100%';
      });
    }

    this.timer = setTimeout(() => {
      this.element.style.opacity = '0';
      this.element.style.transform = 'translateY(-10px)';
    }, 4500);
  }
}

