import * as THREE from 'three';

/**
 * Realistic Medical-Atlas 3D Anatomical Eye & Sleek RETFound-ViT Pipeline
 * - High-resolution procedural CanvasTextures for Sclera (fine capillaries),
 *   Radial Iris (fibers, limbal ring, crypts), and Glossy Clearcoat Cornea
 * - Sleek frosted-glass ViT encoder planes with curved fiber-optic spline connections
 * - Live Canvas-Textured 3D Prediction Hologram
 */
export class AnatomicalEyeScene {
  public group = new THREE.Group();

  private eyeBallGroup = new THREE.Group();
  private scanLaser!: THREE.Mesh;
  private vitBlocks: THREE.Mesh[] = [];
  private neuralPackets: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; progress: number; speed: number }[] = [];

  private predCanvas!: HTMLCanvasElement;
  private predCtx!: CanvasRenderingContext2D;
  private predTexture!: THREE.CanvasTexture;

  private scanPhase = -1;
  private bcva = 58;
  private fluidUm = 342;

  constructor() {
    this.buildRealisticEye();
    this.buildOCTScanLaser();
    this.buildSleekViTPipeline();
    this.buildPredictionHologram();
    this.redrawPredictionHologram();
  }

  private createScleraTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Warm ivory-white sclera base
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#cfd8e3');
    grad.addColorStop(0.5, '#f1f5f9');
    grad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle organic conjunctival capillaries (crisp & visible)
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 64; i++) {
      ctx.strokeStyle = `rgba(185, 28, 28, ${0.28 + (i % 4) * 0.08})`;
      let x = (i * 97) % 1024;
      let y = 80 + ((i * 53) % 350);
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (((i + s) % 2 === 0 ? 1 : -1) * (12 + (s * 7) % 18));
        y += ((s % 2 === 0 ? 1 : -1) * 14);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createIrisTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    const cx = 256;
    const cy = 256;

    // Deep limbal outer ring -> teal-hazel radial iris -> warm amber collarette
    const rad = ctx.createRadialGradient(cx, cy, 62, cx, cy, 248);
    rad.addColorStop(0, '#020617');
    rad.addColorStop(0.28, '#020617');
    rad.addColorStop(0.32, '#b45309'); // amber pupillary ruff
    rad.addColorStop(0.46, '#0f766e'); // rich teal-emerald stroma
    rad.addColorStop(0.84, '#115e59');
    rad.addColorStop(0.95, '#0f172a'); // dark limbal ring
    rad.addColorStop(1, '#0f172a');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 512, 512);

    // 140 radial iris stroma fibers for photorealistic depth
    for (let i = 0; i < 140; i++) {
      const angle = (i / 140) * Math.PI * 2;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(45, 212, 191, 0.28)' : 'rgba(251, 191, 36, 0.14)';
      ctx.lineWidth = i % 2 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 76, cy + Math.sin(angle) * 76);
      ctx.lineTo(cx + Math.cos(angle + 0.03) * 232, cy + Math.sin(angle + 0.03) * 232);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildRealisticEye() {
    this.eyeBallGroup.position.set(-2.75, 0.1, 0);

    // Soft dedicated lighting for realistic ocular specular highlights
    const eyeKey = new THREE.DirectionalLight(0xffffff, 2.2);
    eyeKey.position.set(-4, 4, 6);
    this.group.add(eyeKey);

    const eyeRim = new THREE.PointLight(0x38bdf8, 1.4, 12);
    eyeRim.position.set(0, 2, -3);
    this.group.add(eyeRim);

    // 1. Realistic Sclera Shell with Anterior Opening for Iris/Cornea
    // Rotate sphere so pole (+Y) faces +Z, then clip front cap (phiStart=0, thetaStart=0.45)
    const scleraGeo = new THREE.SphereGeometry(1.78, 56, 42, 0, Math.PI * 2, 0.46, Math.PI - 0.46);
    scleraGeo.rotateX(Math.PI / 2);
    const scleraMat = new THREE.MeshPhysicalMaterial({
      map: this.createScleraTexture(),
      roughness: 0.25,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      side: THREE.DoubleSide,
    });
    const sclera = new THREE.Mesh(scleraGeo, scleraMat);
    this.eyeBallGroup.add(sclera);

    // 1b. Inner Posterior Retinal & Choroid Cup (visible through the pupil & cutaway rim!)
    const retinaGeo = new THREE.SphereGeometry(1.66, 48, 32, 0, Math.PI * 2, 0.75, Math.PI - 0.75);
    retinaGeo.rotateX(Math.PI / 2);
    const retinaMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.45,
      roughness: 0.45,
      side: THREE.BackSide,
    });
    this.eyeBallGroup.add(new THREE.Mesh(retinaGeo, retinaMat));

    // 2. Detailed Radial Iris Disc sitting cleanly in the anterior sclera opening
    const irisGeo = new THREE.CircleGeometry(0.82, 64);
    const irisMat = new THREE.MeshStandardMaterial({
      map: this.createIrisTexture(),
      roughness: 0.42,
      metalness: 0.05,
    });
    const iris = new THREE.Mesh(irisGeo, irisMat);
    iris.position.z = 1.59;
    this.eyeBallGroup.add(iris);

    // 3. Crystal-Clear Wet Cornea Dome over the Iris (depthWrite: false so iris is 100% crisp)
    const corneaGeo = new THREE.SphereGeometry(0.92, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.42);
    corneaGeo.rotateX(Math.PI / 2);
    const corneaMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.16,
      roughness: 0.02,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      depthWrite: false,
    });
    const cornea = new THREE.Mesh(corneaGeo, corneaMat);
    cornea.position.z = 1.24;
    this.eyeBallGroup.add(cornea);

    // 4. Anatomical Optic Nerve Stalk (subtle creamy-pink neural bundle exiting rear)
    const nerveGeo = new THREE.CylinderGeometry(0.24, 0.34, 1.15, 24);
    nerveGeo.rotateZ(Math.PI / 2);
    const nerveMat = new THREE.MeshStandardMaterial({
      color: 0xe2c7b8,
      roughness: 0.55,
      metalness: 0.05,
    });
    const nerve = new THREE.Mesh(nerveGeo, nerveMat);
    nerve.position.set(1.82, -0.05, -0.32);
    this.eyeBallGroup.add(nerve);

    this.group.add(this.eyeBallGroup);
  }

  private buildOCTScanLaser() {
    this.scanLaser = new THREE.Mesh(
      new THREE.RingGeometry(0.08, 1.35, 64),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      })
    );
    this.scanLaser.position.z = 2.0;
    this.eyeBallGroup.add(this.scanLaser);
  }

  private buildSleekViTPipeline() {
    // 3 Thin Frosted-Glass Neural Encoder Slabs (instead of chunky solid boxes)
    const layerLabels = ['PATCH EMBED', 'ViT ENCODER', '768-D FUSION'];
    const accents = [0x22d3ee, 0x8b5cf6, 0x10b981];

    [-0.15, 0.72, 1.58].forEach((xPos, idx) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 384;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = 'rgba(10, 18, 34, 0.9)';
      ctx.fillRect(0, 0, 256, 384);

      const hex = '#' + accents[idx].toString(16).padStart(6, '0');
      ctx.strokeStyle = hex;
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 248, 376);

      ctx.fillStyle = hex;
      ctx.font = 'bold 20px monospace';
      ctx.fillText(layerLabels[idx], 22, 40);

      // Subtle neural attention matrix dots
      for (let r = 0; r < 8; r++) {
        for (let col = 0; col < 5; col++) {
          ctx.fillStyle = (r + col + idx) % 3 === 0 ? hex : 'rgba(148, 163, 184, 0.22)';
          ctx.beginPath();
          ctx.arc(38 + col * 44, 88 + r * 36, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const geo = new THREE.BoxGeometry(0.04, 1.95 - idx * 0.14, 1.3 - idx * 0.1);
      const tex = new THREE.CanvasTexture(c);
      const mat = new THREE.MeshPhysicalMaterial({
        map: tex,
        transparent: true,
        opacity: 0.88,
        roughness: 0.15,
        metalness: 0.2,
      });
      const slab = new THREE.Mesh(geo, mat);
      slab.position.set(xPos, 0.1, 0);
      slab.rotation.y = 0.25;
      this.group.add(slab);
      this.vitBlocks.push(slab);
    });

    // Smooth Glowing Fiber-Optic Spline Curves from Optic Nerve -> ViT -> Prediction Card
    [-0.25, 0.1, 0.45].forEach((yOff, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.05, yOff * 0.4, -0.2),
        new THREE.Vector3(-0.15, yOff, 0),
        new THREE.Vector3(0.72, yOff * 0.6, 0),
        new THREE.Vector3(1.58, yOff * 0.3, 0),
        new THREE.Vector3(2.35, 0.1, 0),
      ]);

      const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.014, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: idx === 1 ? 0x22d3ee : 0x8b5cf6,
        transparent: true,
        opacity: 0.45,
      });
      this.group.add(new THREE.Mesh(tubeGeo, tubeMat));

      for (let p = 0; p < 2; p++) {
        const pkt = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        this.group.add(pkt);
        this.neuralPackets.push({
          mesh: pkt,
          curve,
          progress: (idx * 0.22 + p * 0.5) % 1,
          speed: 0.35 + idx * 0.05,
        });
      }
    });
  }

  private buildPredictionHologram() {
    this.predCanvas = document.createElement('canvas');
    this.predCanvas.width = 512;
    this.predCanvas.height = 420;
    this.predCtx = this.predCanvas.getContext('2d')!;
    this.predTexture = new THREE.CanvasTexture(this.predCanvas);

    const cardGroup = new THREE.Group();
    cardGroup.position.set(3.65, 0.1, 0);
    cardGroup.rotation.y = -0.22;

    const bg = new THREE.Mesh(
      new THREE.PlaneGeometry(2.65, 2.18),
      new THREE.MeshBasicMaterial({ map: this.predTexture, side: THREE.DoubleSide })
    );
    cardGroup.add(bg);
    this.group.add(cardGroup);
  }

  private redrawPredictionHologram() {
    const ctx = this.predCtx;
    const w = this.predCanvas.width;
    const h = this.predCanvas.height;

    ctx.fillStyle = '#060c18';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('RETFOUND-ViT OUTPUT', 24, 46);

    const rawRisk = Math.min(
      96,
      Math.max(12, Math.round(35 + (this.fluidUm / 500) * 42 + ((85 - this.bcva) / 60) * 24))
    );
    const tachyProb = Math.min(68, Math.max(8, Math.round(14 + (this.fluidUm / 500) * 26)));
    const recWeeks = rawRisk > 65 ? 8 : rawRisk > 40 ? 12 : 16;
    const riskCat = rawRisk > 65 ? 'CRITICAL' : rawRisk > 40 ? 'MODERATE' : 'LOW';
    const riskColor = rawRisk > 65 ? '#f43f5e' : rawRisk > 40 ? '#f59e0b' : '#10b981';

    ctx.fillStyle = riskColor;
    ctx.fillRect(340, 22, 148, 36);
    ctx.fillStyle = '#04070d';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(riskCat, 366, 47);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '17px monospace';
    ctx.fillText('3-YEAR PROGRESSION RISK', 24, 108);
    ctx.fillStyle = riskColor;
    ctx.font = 'bold 42px monospace';
    ctx.fillText(`${rawRisk}.4%`, 24, 156);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '17px monospace';
    ctx.fillText('TACHYPHYLAXIS PROBABILITY', 24, 212);
    ctx.fillStyle = '#a78bfa';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(`${tachyProb}.2%`, 24, 254);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '17px monospace';
    ctx.fillText('RECOMMENDED ANTI-VEGF INTERVAL', 24, 310);
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 38px monospace';
    ctx.fillText(`${recWeeks} WEEKS`, 24, 356);

    ctx.fillStyle = '#64748b';
    ctx.font = '14px monospace';
    ctx.fillText('768-D ViT + EHR Fusion • 18.4ms ONNX', 24, 396);

    this.predTexture.needsUpdate = true;
  }

  public setClinicalParams(bcva: number, fluidUm: number) {
    this.bcva = bcva;
    this.fluidUm = fluidUm;
    this.redrawPredictionHologram();
  }

  public triggerScan() {
    this.scanPhase = 0;
  }

  public update(dt: number, elapsed: number) {
    this.eyeBallGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.14 + 0.32;
    this.eyeBallGroup.rotation.x = Math.cos(elapsed * 0.4) * 0.05;

    this.vitBlocks.forEach((b, i) => {
      b.position.y = 0.1 + Math.sin(elapsed * 1.4 + i * 0.8) * 0.05;
    });

    this.neuralPackets.forEach((p) => {
      p.progress = (p.progress + dt * p.speed) % 1;
      const pt = p.curve.getPoint(p.progress);
      p.mesh.position.copy(pt);
    });

    if (this.scanPhase >= 0) {
      this.scanPhase += dt * 0.95;
      this.scanLaser.position.z = THREE.MathUtils.lerp(2.1, -1.5, this.scanPhase);
      (this.scanLaser.material as THREE.MeshBasicMaterial).opacity =
        Math.sin(this.scanPhase * Math.PI) * 0.85;
      if (this.scanPhase >= 1) {
        this.scanPhase = -1;
        (this.scanLaser.material as THREE.MeshBasicMaterial).opacity = 0;
      }
    }
  }
}
