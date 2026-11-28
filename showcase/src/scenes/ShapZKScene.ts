import * as THREE from 'three';

/**
 * Chapter 05: Self-Explanatory Animated SHAP Waterfall + ZK Cryptographic Audit Seal
 * Anyone looking at the 3D scene immediately understands:
 *   1) WHY the AI flagged CRITICAL risk (animated SHAP waterfall bars)
 *   2) HOW it's tamper-proof (Model Weights + Patient EHR + AI Output -> SHA-256 Merkle Seal -> Verified Certificate)
 */
export class ShapZKScene {
  public group = new THREE.Group();

  private shapCanvas!: HTMLCanvasElement;
  private shapCtx!: CanvasRenderingContext2D;
  private shapTexture!: THREE.CanvasTexture;

  private zkCanvas!: HTMLCanvasElement;
  private zkCtx!: CanvasRenderingContext2D;
  private zkTexture!: THREE.CanvasTexture;

  private certCanvas!: HTMLCanvasElement;
  private certCtx!: CanvasRenderingContext2D;
  private certTexture!: THREE.CanvasTexture;

  private sealRing!: THREE.Mesh;
  private sealRingOuter!: THREE.Mesh;
  private sealCore!: THREE.Mesh;
  private streamPackets: { mesh: THREE.Mesh; start: THREE.Vector3; end: THREE.Vector3; progress: number; speed: number }[] = [];
  private bridgePackets: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; progress: number; speed: number }[] = [];

  private bcva = 58;
  private fluidUm = 342;
  private animClock = 0;

  constructor() {
    this.buildStagePedestal();
    this.buildShapWaterfallPanel();
    this.buildZKSealCenterpiece();
    this.buildAuditCertificate();
    this.buildConnectingConduits();
    this.redrawAll(0);
  }

  private createFramedSlab(w: number, h: number, tex: THREE.CanvasTexture, accentHex: number): THREE.Group {
    const g = new THREE.Group();
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.12),
      new THREE.MeshPhysicalMaterial({
        color: 0x09101f,
        roughness: 0.2,
        metalness: 0.65,
        clearcoat: 0.8,
      })
    );
    chassis.position.z = -0.07;
    g.add(chassis);

    const edgeLines = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.14)),
      new THREE.LineBasicMaterial({ color: accentHex, transparent: true, opacity: 0.7 })
    );
    edgeLines.position.z = -0.07;
    g.add(edgeLines);

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    g.add(screen);
    return g;
  }

  private buildStagePedestal() {
    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.9, 0.12, 64),
      new THREE.MeshStandardMaterial({ color: 0x070c18, roughness: 0.3, metalness: 0.6 })
    );
    stage.position.set(0.35, -1.65, 0);
    this.group.add(stage);

    const rim = new THREE.Mesh(
      new THREE.RingGeometry(5.55, 5.65, 64),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.38, side: THREE.DoubleSide })
    );
    rim.rotation.x = -Math.PI / 2;
    rim.position.set(0.35, -1.58, 0);
    this.group.add(rim);
  }

  private buildShapWaterfallPanel() {
    this.shapCanvas = document.createElement('canvas');
    this.shapCanvas.width = 560;
    this.shapCanvas.height = 460;
    this.shapCtx = this.shapCanvas.getContext('2d')!;
    this.shapTexture = new THREE.CanvasTexture(this.shapCanvas);

    const slab = this.createFramedSlab(3.25, 2.68, this.shapTexture, 0x22d3ee);
    slab.position.set(-3.15, 0.2, 0.2);
    slab.rotation.y = 0.24;
    this.group.add(slab);
  }

  private buildZKSealCenterpiece() {
    const centerGroup = new THREE.Group();
    centerGroup.position.set(0.45, 0.2, -0.15);

    this.zkCanvas = document.createElement('canvas');
    this.zkCanvas.width = 512;
    this.zkCanvas.height = 460;
    this.zkCtx = this.zkCanvas.getContext('2d')!;
    this.zkTexture = new THREE.CanvasTexture(this.zkCanvas);

    const flowSlab = this.createFramedSlab(2.75, 2.48, this.zkTexture, 0xa78bfa);
    flowSlab.position.set(0, 0, -0.28);
    centerGroup.add(flowSlab);

    // 3D Gyroscope Cryptographic Vault (centered cleanly between header and inputs—zero text overlap!)
    const vaultY = 0.08;
    const vaultZ = 0.18;

    this.sealRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.036, 16, 48),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.85,
        metalness: 0.6,
        roughness: 0.18,
      })
    );
    this.sealRing.position.set(0, vaultY, vaultZ);
    centerGroup.add(this.sealRing);

    this.sealRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.022, 14, 48),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x0891b2,
        emissiveIntensity: 0.7,
        metalness: 0.7,
        roughness: 0.2,
      })
    );
    this.sealRingOuter.position.set(0, vaultY, vaultZ);
    centerGroup.add(this.sealRingOuter);

    this.sealCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({
        color: 0xa78bfa,
        emissive: 0x8b5cf6,
        emissiveIntensity: 0.9,
        metalness: 0.4,
        roughness: 0.15,
      })
    );
    this.sealCore.position.set(0, vaultY, vaultZ);
    centerGroup.add(this.sealCore);

    // Animated Hash Packets streaming from 3 bottom inputs -> Cryptographic Vault
    const sources = [
      new THREE.Vector3(-0.85, -0.82, 0.04),
      new THREE.Vector3(0.0, -0.82, 0.04),
      new THREE.Vector3(0.85, -0.82, 0.04),
    ];
    const target = new THREE.Vector3(0, vaultY, vaultZ);

    sources.forEach((src, i) => {
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([src, target]),
        new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55 })
      );
      centerGroup.add(line);

      const pkt = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 12, 12),
        new THREE.MeshBasicMaterial({ color: i === 1 ? 0x10b981 : 0x22d3ee })
      );
      centerGroup.add(pkt);
      this.streamPackets.push({
        mesh: pkt,
        start: src,
        end: target,
        progress: (i * 0.33) % 1,
        speed: 0.55,
      });
    });

    this.group.add(centerGroup);
  }

  private buildAuditCertificate() {
    this.certCanvas = document.createElement('canvas');
    this.certCanvas.width = 512;
    this.certCanvas.height = 460;
    this.certCtx = this.certCanvas.getContext('2d')!;
    this.certTexture = new THREE.CanvasTexture(this.certCanvas);

    const slab = this.createFramedSlab(2.85, 2.55, this.certTexture, 0x10b981);
    slab.position.set(3.85, 0.2, 0.2);
    slab.rotation.y = -0.24;
    this.group.add(slab);
  }

  private buildConnectingConduits() {
    const curves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.55, 0.2, 0.1),
        new THREE.Vector3(-1.2, 0.2, 0.35),
        new THREE.Vector3(-0.85, 0.2, -0.15),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.85, 0.2, -0.15),
        new THREE.Vector3(2.15, 0.2, 0.3),
        new THREE.Vector3(2.45, 0.2, 0.1),
      ]),
    ];

    curves.forEach((curve, idx) => {
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.022, 8, false),
        new THREE.MeshBasicMaterial({ color: idx === 0 ? 0x22d3ee : 0x10b981, transparent: true, opacity: 0.55 })
      );
      this.group.add(tube);

      const pkt = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      this.group.add(pkt);
      this.bridgePackets.push({ mesh: pkt, curve, progress: idx * 0.5, speed: 0.65 });
    });
  }

  private redrawAll(t: number) {
    // 1. Animated SHAP Waterfall ("WHY THE AI FLAGGED THIS PATIENT")
    const sctx = this.shapCtx;
    sctx.fillStyle = '#060c18';
    sctx.fillRect(0, 0, 560, 460);
    sctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
    sctx.lineWidth = 4;
    sctx.strokeRect(6, 6, 548, 448);

    sctx.fillStyle = '#22d3ee';
    sctx.font = 'bold 20px monospace';
    sctx.fillText('1. WHY AI FLAGGED RISK (SHAP)', 22, 42);
    sctx.fillStyle = '#94a3b8';
    sctx.font = '14px sans-serif';
    sctx.fillText('Each clinical factor pushes risk up (+) or down (-)', 22, 66);

    const bcvaPct = Math.round(((85 - this.bcva) / 60) * 28);
    const fluidPct = Math.round((this.fluidUm / 500) * 32);
    const totalRisk = Math.min(96, Math.max(15, 35 + bcvaPct + fluidPct + 10 - 14));

    const steps = [
      { label: 'Population Baseline', val: '35%', w: 0.35, col: '#64748b' },
      { label: `Low BCVA (${this.bcva} Ltrs)`, val: `+${bcvaPct}%`, w: bcvaPct / 50, col: '#f43f5e' },
      { label: `Fluid (${this.fluidUm} µm)`, val: `+${fluidPct}%`, w: fluidPct / 50, col: '#f43f5e' },
      { label: 'CFH+ Gene Marker', val: '+10%', w: 0.22, col: '#f59e0b' },
      { label: 'Prior Anti-VEGF', val: '-14%', w: 0.28, col: '#10b981' },
    ];

    // Smooth looping sequential reveal (0 -> 1 over 4 seconds)
    const cycle = (t % 4.5) / 3.5;

    steps.forEach((st, i) => {
      const y = 104 + i * 54;
      const reveal = Math.max(0.15, Math.min(1, (cycle - i * 0.14) * 3));
      sctx.fillStyle = '#e2e8f0';
      sctx.font = '15px monospace';
      sctx.fillText(st.label, 24, y + 18);

      // Bar track
      sctx.fillStyle = 'rgba(255,255,255,0.06)';
      sctx.fillRect(245, y, 220, 24);

      sctx.fillStyle = st.col;
      sctx.fillRect(245, y, Math.max(10, st.w * 200 * reveal), 24);

      sctx.fillStyle = st.col;
      sctx.font = 'bold 16px monospace';
      sctx.fillText(st.val, 476, y + 18);
    });

    const finalColor = totalRisk > 65 ? '#f43f5e' : totalRisk > 40 ? '#f59e0b' : '#10b981';
    sctx.fillStyle = 'rgba(255,255,255,0.05)';
    sctx.fillRect(22, 382, 516, 56);
    sctx.strokeStyle = finalColor;
    sctx.lineWidth = 2;
    sctx.strokeRect(22, 382, 516, 56);
    sctx.fillStyle = finalColor;
    sctx.font = 'bold 22px monospace';
    sctx.fillText(`FINAL RISK SCORE: ${totalRisk}% (${totalRisk > 65 ? 'CRITICAL' : totalRisk > 40 ? 'MODERATE' : 'LOW'})`, 40, 417);
    this.shapTexture.needsUpdate = true;

    // 2. Centerpiece ZK Merkle Flow Card ("HOW IT'S TAMPER-PROOF")
    const zctx = this.zkCtx;
    zctx.fillStyle = '#060c18';
    zctx.fillRect(0, 0, 512, 460);
    zctx.strokeStyle = 'rgba(167, 139, 250, 0.55)';
    zctx.lineWidth = 4;
    zctx.strokeRect(6, 6, 500, 448);

    zctx.fillStyle = '#a78bfa';
    zctx.font = 'bold 19px monospace';
    zctx.fillText('2. TAMPER-PROOF ZK SEAL', 22, 42);
    zctx.fillStyle = '#94a3b8';
    zctx.font = '14px sans-serif';
    zctx.fillText('3 SHA-256 hashes lock into 1 Merkle Root', 22, 66);

    zctx.fillStyle = '#10b981';
    zctx.font = 'bold 15px monospace';
    zctx.fillText('MERKLE ROOT SEAL', 178, 224);

    // 3 Bottom Input Boxes aligned with the 3D streaming packets
    const inputs = [
      { title: 'AI MODEL', hash: '0x8f4a...', x: 24 },
      { title: 'PATIENT EHR', hash: `${this.bcva}/${this.fluidUm}`, x: 184 },
      { title: 'PREDICTION', hash: `${totalRisk}% RISK`, x: 344 },
    ];
    inputs.forEach((inp) => {
      zctx.fillStyle = 'rgba(34, 211, 238, 0.1)';
      zctx.fillRect(inp.x, 356, 144, 78);
      zctx.strokeStyle = '#22d3ee';
      zctx.lineWidth = 2;
      zctx.strokeRect(inp.x, 356, 144, 78);
      zctx.fillStyle = '#22d3ee';
      zctx.font = 'bold 14px monospace';
      zctx.fillText(inp.title, inp.x + 12, 384);
      zctx.fillStyle = '#e2e8f0';
      zctx.font = '14px monospace';
      zctx.fillText(inp.hash, inp.x + 12, 414);
    });
    this.zkTexture.needsUpdate = true;

    // 3. Right Audit Certificate
    const cctx = this.certCtx;
    cctx.fillStyle = '#060c18';
    cctx.fillRect(0, 0, 512, 460);
    cctx.strokeStyle = 'rgba(16, 185, 129, 0.65)';
    cctx.lineWidth = 4;
    cctx.strokeRect(6, 6, 500, 448);

    cctx.fillStyle = '#10b981';
    cctx.font = 'bold 20px monospace';
    cctx.fillText('3. CLINICAL AUDIT RECEIPT', 22, 42);
    cctx.fillStyle = '#94a3b8';
    cctx.font = '14px sans-serif';
    cctx.fillText('Cryptographic proof for FDA & Hospital compliance', 22, 66);

    cctx.fillStyle = '#e2e8f0';
    cctx.font = '17px monospace';
    cctx.fillText('Protocol: OPHTHA_ZK_MERKLE_v2', 24, 122);
    cctx.fillText('Backbone: RETFound-ViT-v2.1', 24, 162);
    cctx.fillText('Verify Time: 34.2 ms', 24, 202);
    cctx.fillText('Weights Anchor: 0x8f4a9c...e21b', 24, 242);
    cctx.fillText('Output Anchor:  0x7c02f1...44d8', 24, 282);

    cctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
    cctx.fillRect(24, 340, 464, 82);
    cctx.strokeStyle = '#10b981';
    cctx.lineWidth = 2.5;
    cctx.strokeRect(24, 340, 464, 82);
    cctx.fillStyle = '#10b981';
    cctx.font = 'bold 22px monospace';
    cctx.fillText('✓ EXPLAINED & VERIFIED', 72, 388);
    this.certTexture.needsUpdate = true;
  }

  public setClinicalParams(bcva: number, fluidUm: number) {
    this.bcva = bcva;
    this.fluidUm = fluidUm;
    this.redrawAll(this.animClock);
  }

  public update(dt: number, elapsed: number) {
    this.animClock = elapsed;
    this.redrawAll(elapsed);

    if (this.sealRing) {
      this.sealRing.rotation.z = elapsed * 0.8;
      this.sealRing.rotation.x = Math.sin(elapsed * 0.7) * 0.35;
      if (this.sealRingOuter) {
        this.sealRingOuter.rotation.y = elapsed * 0.9;
        this.sealRingOuter.rotation.x = Math.cos(elapsed * 0.6) * 0.4;
      }
      this.sealCore.rotation.y = elapsed * 1.4;
      this.sealCore.rotation.x = elapsed * 0.7;
    }

    this.streamPackets.forEach((p) => {
      p.progress = (p.progress + dt * p.speed) % 1;
      p.mesh.position.lerpVectors(p.start, p.end, p.progress);
    });

    this.bridgePackets.forEach((b) => {
      b.progress = (b.progress + dt * b.speed) % 1;
      b.mesh.position.copy(b.curve.getPoint(b.progress));
    });
  }
}
