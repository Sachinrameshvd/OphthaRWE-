import * as THREE from 'three';

/**
 * Realistic 3D Anatomical Macular Cross-Section & Federated Hospital Swarm
 * - Sculpted 3D retinal tissue block with procedural vascular ILM surface
 *   and histological cross-section layers (NFL, INL, Photoreceptors, RPE, Choroid)
 * - Embedded subretinal fluid pocket that heals across 0 -> 24 months
 * - Live 4D Time Machine // ROI Hologram + ZK Merkle Ring + 12-Hospital Swarm
 */
export class RetinalTwinScene {
  public rootGroup = new THREE.Group();
  public retinalGroup = new THREE.Group();
  public swarmGroup = new THREE.Group();
  public zkRingGroup = new THREE.Group();

  private topSurfaceMesh!: THREE.Mesh;
  private topBasePositions!: Float32Array;
  private cutFaceCanvas!: HTMLCanvasElement;
  private cutFaceCtx!: CanvasRenderingContext2D;
  private cutFaceTexture!: THREE.CanvasTexture;

  private scanPlane!: THREE.Mesh;
  private therapeuticRing!: THREE.Mesh;
  private pulseProgress = -1;
  private hospitalNodes: THREE.Mesh[] = [];
  private syncPackets: { mesh: THREE.Mesh; target: THREE.Vector3; progress: number; speed: number }[] = [];

  private crisisLevel = 1.0;
  private targetCrisisLevel = 1.0;
  private scanProgress = -1;
  private timeMonths = 12;
  private isTreated = true;

  private econCanvas!: HTMLCanvasElement;
  private econCtx!: CanvasRenderingContext2D;
  private econTexture!: THREE.CanvasTexture;
  private econCard!: THREE.Mesh;

  constructor() {
    this.rootGroup.add(this.retinalGroup);
    this.rootGroup.add(this.swarmGroup);
    this.rootGroup.add(this.zkRingGroup);

    this.buildRealisticMaculaBlock();
    this.buildScanLaser();
    this.buildEconomicsHologram();
    this.buildZKMerkleRing();
    this.buildFederatedHospitalSwarm();

    this.redrawCutFace();
    this.redrawEconomicsHologram();
  }

  private createMacularSurfaceTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 768;
    const ctx = c.getContext('2d')!;

    // Warm organic retinal fundus tissue gradient
    const bg = ctx.createRadialGradient(512, 384, 30, 512, 384, 520);
    bg.addColorStop(0, '#9a3412'); // deep foveal umbo
    bg.addColorStop(0.22, '#c2410c');
    bg.addColorStop(0.65, '#b91c1c');
    bg.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 768);

    // Subtle organic cellular texture
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
      ctx.beginPath();
      ctx.arc((i * 137) % 1024, (i * 89) % 768, 2 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }

    // Branching Retinal Arterioles & Venules radiating around the macula
    ctx.lineCap = 'round';
    const drawVessel = (x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, w: number) => {
      ctx.strokeStyle = 'rgba(69, 10, 10, 0.72)';
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.stroke();
    };
    drawVessel(40, 120, 260, 180, 420, 310, 5);
    drawVessel(40, 640, 260, 580, 430, 450, 5);
    drawVessel(980, 140, 760, 200, 600, 320, 4);
    drawVessel(980, 620, 760, 560, 590, 440, 4);
    drawVessel(260, 180, 320, 110, 480, 80, 2.5);
    drawVessel(260, 580, 340, 660, 490, 690, 2.5);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildRealisticMaculaBlock() {
    // Dedicated soft medical-atlas lighting
    const key = new THREE.DirectionalLight(0xfffbeb, 1.8);
    key.position.set(-2, 6, 5);
    this.retinalGroup.add(key);

    // 1. Sculpted Top Macular Surface (6.2 x 4.2) with Foveal Pit + Fluid Swelling
    const topGeo = new THREE.PlaneGeometry(6.2, 4.2, 64, 48);
    topGeo.rotateX(-Math.PI / 2);
    const posAttr = topGeo.attributes.position as THREE.BufferAttribute;
    this.topBasePositions = new Float32Array(posAttr.array.length);
    this.topBasePositions.set(posAttr.array);

    const topMat = new THREE.MeshPhysicalMaterial({
      map: this.createMacularSurfaceTexture(),
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.75,
      clearcoatRoughness: 0.16,
      side: THREE.DoubleSide,
    });
    this.topSurfaceMesh = new THREE.Mesh(topGeo, topMat);
    this.topSurfaceMesh.position.set(-1.35, 0.45, 0);
    this.retinalGroup.add(this.topSurfaceMesh);

    // 2. Lower Tissue Block (Choroid / Sclera Support Base)
    const baseGeo = new THREE.BoxGeometry(6.2, 1.35, 4.2);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x450a0a,
      roughness: 0.65,
      metalness: 0.05,
    });
    const baseBlock = new THREE.Mesh(baseGeo, baseMat);
    baseBlock.position.set(-1.35, -0.32, 0);
    this.retinalGroup.add(baseBlock);

    // 3. Front Cutaway Histological Cross-Section Face (dynamic CanvasTexture!)
    this.cutFaceCanvas = document.createElement('canvas');
    this.cutFaceCanvas.width = 768;
    this.cutFaceCanvas.height = 256;
    this.cutFaceCtx = this.cutFaceCanvas.getContext('2d')!;
    this.cutFaceTexture = new THREE.CanvasTexture(this.cutFaceCanvas);
    this.cutFaceTexture.colorSpace = THREE.SRGBColorSpace;

    const cutMat = new THREE.MeshBasicMaterial({ map: this.cutFaceTexture });

    const cutFace = new THREE.Mesh(new THREE.PlaneGeometry(6.22, 1.56), cutMat);
    cutFace.position.set(-1.35, -0.22, 2.11);
    this.retinalGroup.add(cutFace);

    // Side & Back Cutaway Faces so Free Orbit shows a complete 3D tissue specimen
    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(6.22, 1.56), cutMat);
    backFace.position.set(-1.35, -0.22, -2.11);
    backFace.rotation.y = Math.PI;
    this.retinalGroup.add(backFace);

    const leftFace = new THREE.Mesh(new THREE.PlaneGeometry(4.22, 1.56), cutMat);
    leftFace.position.set(-4.46, -0.22, 0);
    leftFace.rotation.y = -Math.PI / 2;
    this.retinalGroup.add(leftFace);

    const rightFace = new THREE.Mesh(new THREE.PlaneGeometry(4.22, 1.56), cutMat);
    rightFace.position.set(1.76, -0.22, 0);
    rightFace.rotation.y = Math.PI / 2;
    this.retinalGroup.add(rightFace);

    // Therapeutic Anti-VEGF Absorption Ring Pulse
    this.therapeuticRing = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 0.28, 48),
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      })
    );
    this.therapeuticRing.rotation.x = -Math.PI / 2;
    this.therapeuticRing.position.set(-1.35, 0.72, 0);
    this.retinalGroup.add(this.therapeuticRing);

    this.deformTopSurface(0);
  }

  private redrawCutFace() {
    const ctx = this.cutFaceCtx;
    const w = this.cutFaceCanvas.width;
    const h = this.cutFaceCanvas.height;

    ctx.fillStyle = '#1e0808';
    ctx.fillRect(0, 0, w, h);

    const fluidAmp = Math.max(2, this.crisisLevel * 54);

    // Draw anatomical histological bands from bottom (Choroid) to top (ILM)
    const drawBand = (baseY: number, thickness: number, color: string, bulge: number) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i <= 64; i++) {
        const x = (i / 64) * w;
        const dist = (i - 32) / 9;
        const pit = 22 * Math.exp(-dist * dist);
        const y = baseY + pit - bulge * Math.exp(-(dist * dist) / 1.4);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Subtle top border highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const x = (i / 64) * w;
        const dist = (i - 32) / 9;
        const pit = 22 * Math.exp(-dist * dist);
        const y = baseY + pit - bulge * Math.exp(-(dist * dist) / 1.4);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    // ILM / Nerve Fiber Layer -> Inner Nuclear -> Photoreceptor -> RPE -> Choroid
    drawBand(48, 30, '#e11d48', fluidAmp * 0.72);
    drawBand(82, 34, '#be123c', fluidAmp * 0.88);
    drawBand(118, 36, '#9f1239', fluidAmp);
    drawBand(164, 24, '#78350f', 0); // RPE / Bruch's Membrane
    drawBand(192, 64, '#450a0a', 0); // Vascular Choroid

    // Embedded Subretinal Fluid Pocket inside the cross-section
    if (this.crisisLevel > 0.1) {
      const fGrad = ctx.createRadialGradient(w / 2, 160 - fluidAmp * 0.35, 6, w / 2, 160 - fluidAmp * 0.35, 86);
      fGrad.addColorStop(0, 'rgba(56, 189, 248, 0.92)');
      fGrad.addColorStop(0.65, 'rgba(14, 165, 233, 0.68)');
      fGrad.addColorStop(1, 'rgba(14, 165, 233, 0.0)');
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.ellipse(w / 2, 158 - fluidAmp * 0.35, 88, Math.max(6, fluidAmp * 0.55), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp Anatomical Labels on Cutaway
    ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('ILM / RNFL', 14, 66);
    ctx.fillText('PHOTORECEPTORS', 14, 134);
    ctx.fillText('RPE / CHOROID', 14, 212);
    if (this.crisisLevel > 0.15) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('SUBRETINAL FLUID', w / 2 - 64, 240);
    }

    this.cutFaceTexture.needsUpdate = true;
  }

  private buildScanLaser() {
    const geo = new THREE.PlaneGeometry(0.08, 4.4);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    this.scanPlane = new THREE.Mesh(geo, mat);
    this.scanPlane.position.set(-1.35, 0.75, 0);
    this.retinalGroup.add(this.scanPlane);
  }

  private buildEconomicsHologram() {
    this.econCanvas = document.createElement('canvas');
    this.econCanvas.width = 512;
    this.econCanvas.height = 400;
    this.econCtx = this.econCanvas.getContext('2d')!;
    this.econTexture = new THREE.CanvasTexture(this.econCanvas);

    this.econCard = new THREE.Mesh(
      new THREE.PlaneGeometry(3.35, 2.62),
      new THREE.MeshBasicMaterial({ map: this.econTexture, side: THREE.DoubleSide })
    );
    this.econCard.position.set(3.85, 0.35, 0.25);
    this.econCard.rotation.y = -0.22;
    this.retinalGroup.add(this.econCard);
  }

  private redrawEconomicsHologram() {
    const ctx = this.econCtx;
    const w = this.econCanvas.width;
    const h = this.econCanvas.height;

    ctx.fillStyle = '#060c18';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 21px monospace';
    ctx.fillText('4D TIME MACHINE // ROI', 24, 44);

    const progress = this.timeMonths / 24;
    const fluidUm = this.isTreated
      ? Math.round(342 * (1 - 0.85 * progress))
      : Math.round(342 + 135 * progress);
    const bcva = this.isTreated
      ? Math.round(58 + 15 * progress)
      : Math.round(58 - 22 * progress);

    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(`MONTH ${this.timeMonths} / 24`, 24, 98);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '19px monospace';
    ctx.fillText(`Protocol: ${this.isTreated ? 'AI 12-Week T&E' : 'Untreated'}`, 24, 142);
    ctx.fillText(`Projected BCVA: ${bcva} Letters`, 24, 178);
    ctx.fillText(`Subretinal Fluid: ${fluidUm} µm`, 24, 214);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(this.isTreated ? '$16,200 / yr SAVED' : '$0 SAVED (BLIND DOSING)', 24, 258);

    ctx.fillStyle = '#f59e0b';
    ctx.font = '16px monospace';
    ctx.fillText(this.isTreated ? '13 → 4 Visits/Yr (69.2% Cut)' : '13 Injections/Yr ($23,400)', 24, 288);

    // Live Dual-Line 24-Month BCVA Chart inside the 3D Hologram
    const cx = 26;
    const cy = 304;
    const cw = 460;
    const ch = 76;
    ctx.fillStyle = 'rgba(2, 6, 18, 0.85)';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx, cy, cw, ch);

    const drawCurve = (vals: number[], color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      vals.forEach((v, i) => {
        const px = cx + 10 + (i / (vals.length - 1)) * (cw - 20);
        const py = cy + ch - 8 - ((v - 30) / 50) * (ch - 16);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    };
    drawCurve([58, 50, 43, 38, 36], '#f43f5e'); // Untreated
    drawCurve([58, 65, 69, 71, 73], '#10b981'); // AI-12W

    // Moving Month Dot
    const dotX = cx + 10 + progress * (cw - 20);
    const dotY = cy + ch - 8 - ((bcva - 30) / 50) * (ch - 16);
    ctx.fillStyle = this.isTreated ? '#10b981' : '#f43f5e';
    ctx.beginPath();
    ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
    ctx.fill();

    this.econTexture.needsUpdate = true;
  }

  private buildZKMerkleRing() {
    this.zkRingGroup.visible = false;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.03, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.55 })
    );
    ring.rotation.x = Math.PI / 2.3;
    ring.position.set(-1.35, 0, 0);
    this.zkRingGroup.add(ring);

    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const node = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({
          color: 0xa78bfa,
          emissive: 0x8b5cf6,
          emissiveIntensity: 0.85,
          metalness: 0.4,
          roughness: 0.2,
        })
      );
      node.position.set(-1.35 + Math.cos(angle) * 4.4, Math.sin(angle) * 0.9, Math.sin(angle) * 4.4);
      this.zkRingGroup.add(node);
    }
  }

  private buildFederatedHospitalSwarm() {
    this.swarmGroup.visible = false;
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.95, 1),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.9,
        wireframe: true,
      })
    );
    core.position.set(0, 2.2, 0);
    this.swarmGroup.add(core);

    const radius = 8.2;
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = 1.6 + Math.sin(i * 1.3) * 0.9;

      const node = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.55, 0.55),
        new THREE.MeshStandardMaterial({
          color: 0x10b981,
          emissive: 0x059669,
          emissiveIntensity: 0.7,
          roughness: 0.25,
          metalness: 0.5,
        })
      );
      node.position.set(x, y, z);
      this.swarmGroup.add(node);
      this.hospitalNodes.push(node);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x, y, z),
        new THREE.Vector3(0, 2.2, 0),
      ]);
      this.swarmGroup.add(
        new THREE.Line(
          lineGeo,
          new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.22 })
        )
      );
    }
  }

  public setCrisisMode(isCrisis: boolean) {
    this.targetCrisisLevel = isCrisis ? 1.0 : 0.08;
  }

  public setLayerSeparation(_sep: number) {
    // Maintained for API compatibility with OphthaExperience
  }

  public setTimeHorizon(months: number, isTreated = true) {
    const switchedToTreated = !this.isTreated && isTreated;
    this.timeMonths = Math.max(0, Math.min(24, months));
    this.isTreated = isTreated;
    if (switchedToTreated) this.pulseProgress = 0;
    const progress = this.timeMonths / 24;
    this.targetCrisisLevel = isTreated
      ? Math.max(0.06, 1.0 - 0.92 * progress)
      : Math.min(1.35, 1.0 + 0.35 * progress);
    this.redrawEconomicsHologram();
  }

  public setEconomicsVisible(visible: boolean) {
    this.econCard.visible = visible;
  }

  public setSwarmVisible(visible: boolean) {
    this.swarmGroup.visible = visible;
  }

  public setZKVisible(visible: boolean) {
    this.zkRingGroup.visible = visible;
  }

  public triggerOpticalScan() {
    this.scanProgress = 0;
  }

  public triggerSwarmSyncBurst() {
    this.hospitalNodes.forEach((node, i) => {
      const pkt = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      pkt.position.copy(node.position);
      this.swarmGroup.add(pkt);
      this.syncPackets.push({
        mesh: pkt,
        target: new THREE.Vector3(0, 2.2, 0),
        progress: 0,
        speed: 0.65 + (i % 3) * 0.15,
      });
    });
  }

  private deformTopSurface(time: number) {
    const geo = this.topSurfaceMesh.geometry as THREE.PlaneGeometry;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < posAttr.count; i++) {
      const bx = this.topBasePositions[i * 3];
      const bz = this.topBasePositions[i * 3 + 2];
      const dist = Math.sqrt(bx * bx + bz * bz);

      const fovealPit = -0.28 * Math.exp(-(dist * dist) / 1.1);
      const fluidBulge =
        this.crisisLevel * 0.55 * Math.exp(-(dist * dist) / 1.5) * (1 + 0.04 * Math.sin(time * 2.2));
      posAttr.setY(i, this.topBasePositions[i * 3 + 1] + fovealPit + fluidBulge);
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
  }

  public update(dt: number, elapsed: number) {
    const prevCrisis = this.crisisLevel;
    this.crisisLevel += (this.targetCrisisLevel - this.crisisLevel) * Math.min(1, dt * 3.5);
    if (Math.abs(this.crisisLevel - prevCrisis) > 0.002) {
      this.redrawCutFace();
    }

    this.deformTopSurface(elapsed);

    if (this.zkRingGroup.visible) {
      this.zkRingGroup.rotation.y = elapsed * 0.35;
    }

    if (this.swarmGroup.visible) {
      this.swarmGroup.rotation.y = elapsed * 0.12;
      this.hospitalNodes.forEach((n, idx) => {
        n.rotation.y = elapsed * 0.8 + idx;
      });
    }

    const scanMat = this.scanPlane.material as THREE.MeshBasicMaterial;
    if (this.scanProgress >= 0) {
      this.scanProgress += dt * 1.15;
      this.scanPlane.position.x = -4.45 + this.scanProgress * 6.2;
      scanMat.opacity = Math.sin(this.scanProgress * Math.PI) * 0.85;
      if (this.scanProgress >= 1) {
        this.scanProgress = -1;
        scanMat.opacity = 0;
      }
    }

    if (this.therapeuticRing) {
      const ringMat = this.therapeuticRing.material as THREE.MeshBasicMaterial;
      if (this.pulseProgress >= 0) {
        this.pulseProgress += dt * 1.1;
        const s = 1 + this.pulseProgress * 12;
        this.therapeuticRing.scale.set(s, s, 1);
        ringMat.opacity = (1 - this.pulseProgress) * 0.75;
        if (this.pulseProgress >= 1) {
          this.pulseProgress = -1;
          ringMat.opacity = 0;
        }
      }
    }

    for (let i = this.syncPackets.length - 1; i >= 0; i--) {
      const pkt = this.syncPackets[i];
      pkt.progress += dt * pkt.speed;
      if (pkt.progress >= 1) {
        this.swarmGroup.remove(pkt.mesh);
        pkt.mesh.geometry.dispose();
        (pkt.mesh.material as THREE.Material).dispose();
        this.syncPackets.splice(i, 1);
      } else {
        pkt.mesh.position.lerp(pkt.target, dt * 3.2);
      }
    }
  }
}
