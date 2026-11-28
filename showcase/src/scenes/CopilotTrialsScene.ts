import * as THREE from 'three';

/**
 * Chapter 06: Kinetic 3D Animation for Medical LLM Copilot (Vector RAG) & Trial Matcher
 * Left:   3D Orbiting Vector Embedding Galaxy (clinical_guidelines.json) with active laser retrieval
 * Center: Large Living 3D Neural Copilot Core + Animated Typing Recommendation Pill
 * Right:  3D Trial Matching Radar Gauges with animated progress arcs
 */
export class CopilotTrialsScene {
  public group = new THREE.Group();

  private vectorGroup = new THREE.Group();
  private vectorNodes: { mesh: THREE.Mesh; basePos: THREE.Vector3; isHit: boolean }[] = [];
  private retrievalStreams: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; progress: number; speed: number }[] = [];

  private brainGroup = new THREE.Group();
  private coreOuter!: THREE.Mesh;
  private coreInner!: THREE.Mesh;
  private gyroRings: THREE.Mesh[] = [];
  private chatCanvas!: HTMLCanvasElement;
  private chatCtx!: CanvasRenderingContext2D;
  private chatTexture!: THREE.CanvasTexture;

  private trialCanvas!: HTMLCanvasElement;
  private trialCtx!: CanvasRenderingContext2D;
  private trialTexture!: THREE.CanvasTexture;
  private trialGauges: THREE.Mesh[] = [];

  private bcva = 58;
  private fluidUm = 342;
  private animClock = 0;

  constructor() {
    this.buildStage();
    this.buildVectorGalaxy();
    this.buildLivingNeuralCore();
    this.buildTrialRadarGauges();
    this.buildRetrievalStreams();
    this.redrawAll(0);
  }

  private buildStage() {
    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(5.8, 6.1, 0.1, 64),
      new THREE.MeshStandardMaterial({ color: 0x060b16, roughness: 0.3, metalness: 0.6 })
    );
    stage.position.set(0.2, -1.75, 0);
    this.group.add(stage);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(5.72, 5.82, 64),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0.2, -1.69, 0);
    this.group.add(ring);
  }

  private buildVectorGalaxy() {
    // 18 floating 3D guideline embedding nodes in a spherical cluster at x = -3.1
    this.vectorGroup.position.set(-3.1, 0.35, 0);

    for (let i = 0; i < 18; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 18);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.15 + (i % 3) * 0.25;
      const pos = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );

      const isHit = i < 3; // Top-3 RAG hits glow bright emerald/cyan
      const color = isHit ? 0x10b981 : i % 2 === 0 ? 0x22d3ee : 0x6366f1;
      const mesh = new THREE.Mesh(
        isHit ? new THREE.OctahedronGeometry(0.2, 0) : new THREE.BoxGeometry(0.16, 0.16, 0.16),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: isHit ? 1.1 : 0.35,
          roughness: 0.2,
          metalness: 0.4,
        })
      );
      mesh.position.copy(pos);
      this.vectorGroup.add(mesh);
      this.vectorNodes.push({ mesh, basePos: pos, isHit });
    }

    // Connect nearby vector nodes into a cohesive 3D Semantic Knowledge Graph
    const linePoints: THREE.Vector3[] = [];
    for (let i = 0; i < this.vectorNodes.length; i++) {
      for (let j = i + 1; j < this.vectorNodes.length; j++) {
        if (this.vectorNodes[i].basePos.distanceTo(this.vectorNodes[j].basePos) < 1.55) {
          linePoints.push(this.vectorNodes[i].basePos, this.vectorNodes[j].basePos);
        }
      }
    }
    const graphLines = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(linePoints),
      new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.25 })
    );
    this.vectorGroup.add(graphLines);
    const lblC = document.createElement('canvas');
    lblC.width = 384;
    lblC.height = 96;
    const lctx = lblC.getContext('2d')!;
    lctx.fillStyle = 'rgba(6, 12, 24, 0.9)';
    lctx.fillRect(0, 0, 384, 96);
    lctx.strokeStyle = '#22d3ee';
    lctx.lineWidth = 3;
    lctx.strokeRect(3, 3, 378, 90);
    lctx.fillStyle = '#22d3ee';
    lctx.font = 'bold 20px monospace';
    lctx.fillText('VECTOR RAG GALAXY', 78, 38);
    lctx.fillStyle = '#94a3b8';
    lctx.font = '15px monospace';
    lctx.fillText('clinical_guidelines.json', 74, 68);

    const lbl = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 0.55),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lblC), side: THREE.DoubleSide })
    );
    lbl.position.set(0, -1.65, 0.4);
    this.vectorGroup.add(lbl);

    this.group.add(this.vectorGroup);
  }

  private buildLivingNeuralCore() {
    this.brainGroup.position.set(0.25, 0.55, 0);

    // Smooth High-Res Glassmorphic AI Core (replaces low-poly ball)
    this.coreInner = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 48, 36),
      new THREE.MeshPhysicalMaterial({
        color: 0x0ea5e9,
        emissive: 0x0284c7,
        emissiveIntensity: 0.55,
        roughness: 0.1,
        metalness: 0.2,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.85,
      })
    );
    this.brainGroup.add(this.coreInner);

    // Outer Synaptic Wireframe Shell
    this.coreOuter = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.68, 2),
      new THREE.MeshBasicMaterial({ color: 0xa78bfa, wireframe: true, transparent: true, opacity: 0.35 })
    );
    this.brainGroup.add(this.coreOuter);

    // 3 Sleek Thin Precision Orbital Rings
    const ringColors = [0x22d3ee, 0xa78bfa, 0x10b981];
    [0.88, 1.04, 1.2].forEach((radius, idx) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.012, 12, 72),
        new THREE.MeshStandardMaterial({
          color: ringColors[idx],
          emissive: ringColors[idx],
          emissiveIntensity: 0.8,
        })
      );
      ring.rotation.set(idx * 0.7, idx * 0.5, 0);
      this.brainGroup.add(ring);
      this.gyroRings.push(ring);
    });

    // Sleek Compact Animated Typing Pill below the Neural Core
    this.chatCanvas = document.createElement('canvas');
    this.chatCanvas.width = 512;
    this.chatCanvas.height = 176;
    this.chatCtx = this.chatCanvas.getContext('2d')!;
    this.chatTexture = new THREE.CanvasTexture(this.chatCanvas);

    const chatPill = new THREE.Mesh(
      new THREE.PlaneGeometry(3.1, 1.06),
      new THREE.MeshBasicMaterial({ map: this.chatTexture, side: THREE.DoubleSide })
    );
    chatPill.position.set(0, -1.65, 0.3);
    this.brainGroup.add(chatPill);

    this.group.add(this.brainGroup);
  }

  private buildTrialRadarGauges() {
    const rightGroup = new THREE.Group();
    rightGroup.position.set(3.65, 0.25, 0.1);
    rightGroup.rotation.y = -0.22;

    // 2 Sleek 3D Circular Gauge Rings positioned cleanly LEFT of the card (zero text overlap!)
    [0.58, -0.36].forEach((yPos, idx) => {
      const bgRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.028, 14, 48),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
      );
      bgRing.position.set(-1.35, yPos, 0.12);
      rightGroup.add(bgRing);

      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.036, 14, 48, Math.PI * (idx === 0 ? 1.85 : 1.72)),
        new THREE.MeshStandardMaterial({
          color: idx === 0 ? 0x10b981 : 0x22d3ee,
          emissive: idx === 0 ? 0x059669 : 0x0891b2,
          emissiveIntensity: 0.9,
        })
      );
      arc.position.set(-1.35, yPos, 0.14);
      rightGroup.add(arc);
      this.trialGauges.push(arc);
    });

    this.trialCanvas = document.createElement('canvas');
    this.trialCanvas.width = 480;
    this.trialCanvas.height = 380;
    this.trialCtx = this.trialCanvas.getContext('2d')!;
    this.trialTexture = new THREE.CanvasTexture(this.trialCanvas);

    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(2.55, 2.02),
      new THREE.MeshBasicMaterial({ map: this.trialTexture, side: THREE.DoubleSide })
    );
    card.position.set(0.45, 0.15, 0);
    rightGroup.add(card);

    this.group.add(rightGroup);
  }

  private buildRetrievalStreams() {
    // Glowing curved fiber conduits: Vector Galaxy (-2.0) -> Neural Core (0.25) -> Trial Gauges (2.7)
    const lanes = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.1, 0.65, 0.2),
        new THREE.Vector3(-0.9, 0.9, 0.4),
        new THREE.Vector3(0.25, 0.55, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.1, 0.05, -0.2),
        new THREE.Vector3(-0.9, 0.15, 0.2),
        new THREE.Vector3(0.25, 0.55, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.25, 0.55, 0),
        new THREE.Vector3(1.5, 0.9, 0.3),
        new THREE.Vector3(2.65, 0.95, 0.15),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.25, 0.55, 0),
        new THREE.Vector3(1.5, 0.1, 0.3),
        new THREE.Vector3(2.65, -0.2, 0.15),
      ]),
    ];

    lanes.forEach((curve, idx) => {
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 28, 0.018, 8, false),
        new THREE.MeshBasicMaterial({
          color: idx < 2 ? 0x22d3ee : 0x10b981,
          transparent: true,
          opacity: 0.45,
        })
      );
      this.group.add(tube);

      for (let p = 0; p < 2; p++) {
        const pkt = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 10, 10),
          new THREE.MeshBasicMaterial({ color: idx < 2 ? 0x38bdf8 : 0x34d399 })
        );
        this.group.add(pkt);
        this.retrievalStreams.push({
          mesh: pkt,
          curve,
          progress: (idx * 0.2 + p * 0.5) % 1,
          speed: 0.48 + (idx % 2) * 0.1,
        });
      }
    });
  }

  private redrawAll(t: number) {
    // Animated typing text in the Copilot Pill
    const cctx = this.chatCtx;
    cctx.fillStyle = '#060c18';
    cctx.fillRect(0, 0, 512, 176);
    cctx.strokeStyle = 'rgba(167, 139, 250, 0.65)';
    cctx.lineWidth = 4;
    cctx.strokeRect(4, 4, 504, 168);

    const recW = this.fluidUm > 260 || this.bcva < 55 ? 8 : 12;
    cctx.fillStyle = '#a78bfa';
    cctx.font = 'bold 17px monospace';
    cctx.fillText('MEDICAL LLM COPILOT (VECTOR RAG)', 20, 34);

    const fullLine = `AI Plan: ${recW}w Anti-VEGF • BCVA ${this.bcva} • Fluid ${this.fluidUm}µm`;
    const chars = Math.max(12, Math.floor(((t % 5) / 3.2) * fullLine.length));
    cctx.fillStyle = '#10b981';
    cctx.font = 'bold 16px monospace';
    cctx.fillText(fullLine.slice(0, chars) + (Math.floor(t * 2) % 2 === 0 ? '▌' : ''), 20, 82);

    cctx.fillStyle = '#94a3b8';
    cctx.font = '14px monospace';
    cctx.fillText('Source: AAO_WET_AMD_2025.json (Cosine 0.96)', 20, 136);
    this.chatTexture.needsUpdate = true;

    // Trial Matcher Card
    const tctx = this.trialCtx;
    tctx.fillStyle = '#060c18';
    tctx.fillRect(0, 0, 480, 380);
    tctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
    tctx.lineWidth = 4;
    tctx.strokeRect(4, 4, 472, 372);

    tctx.fillStyle = '#10b981';
    tctx.font = 'bold 20px monospace';
    tctx.fillText('MATCHED CLINICAL TRIALS', 22, 42);

    const match1 = this.bcva >= 24 && this.bcva <= 78 ? 94 : 72;
    const match2 = this.fluidUm > 180 ? 88 : 64;

    tctx.fillStyle = '#f8fafc';
    tctx.font = 'bold 19px sans-serif';
    tctx.fillText('Faricimab Extended Phase III', 22, 112);
    tctx.fillStyle = '#10b981';
    tctx.font = 'bold 24px monospace';
    tctx.fillText(`${match1}% ELIGIBLE`, 22, 146);
    tctx.fillStyle = '#94a3b8';
    tctx.font = '14px monospace';
    tctx.fillText(`H35.31 • BCVA ${this.bcva} • Age ≥ 50`, 22, 174);

    tctx.fillStyle = '#f8fafc';
    tctx.font = 'bold 19px sans-serif';
    tctx.fillText('CFH/ARMS2 Targeted Phase II', 22, 246);
    tctx.fillStyle = '#22d3ee';
    tctx.font = 'bold 24px monospace';
    tctx.fillText(`${match2}% ELIGIBLE`, 22, 280);
    tctx.fillStyle = '#94a3b8';
    tctx.font = '14px monospace';
    tctx.fillText(`CFH+ Risk • Fluid ${this.fluidUm} µm`, 22, 308);
    this.trialTexture.needsUpdate = true;
  }

  public setClinicalParams(bcva: number, fluidUm: number) {
    this.bcva = bcva;
    this.fluidUm = fluidUm;
    this.redrawAll(this.animClock);
  }

  public update(dt: number, elapsed: number) {
    this.animClock = elapsed;
    this.redrawAll(elapsed);

    // Orbit the 3D Vector Galaxy
    this.vectorGroup.rotation.y = elapsed * 0.28;
    this.vectorNodes.forEach((n, idx) => {
      n.mesh.rotation.x = elapsed * 0.8 + idx;
      n.mesh.rotation.y = elapsed * 0.6;
      if (n.isHit) {
        const s = 1 + Math.sin(elapsed * 4 + idx) * 0.16;
        n.mesh.scale.setScalar(s);
      }
    });

    // Pulse & rotate the Living Neural Core
    const pulse = 1 + Math.sin(elapsed * 3.0) * 0.06;
    this.coreInner.scale.setScalar(pulse);
    this.coreInner.rotation.y = elapsed * 0.7;
    this.coreOuter.rotation.y = -elapsed * 0.45;
    this.coreOuter.rotation.x = elapsed * 0.3;

    this.gyroRings.forEach((r, idx) => {
      r.rotation.z += dt * (0.5 + idx * 0.25);
      r.rotation.x += dt * 0.35;
    });

    this.trialGauges.forEach((g, idx) => {
      g.rotation.z = elapsed * (0.4 + idx * 0.2);
    });

    this.retrievalStreams.forEach((s) => {
      s.progress = (s.progress + dt * s.speed) % 1;
      s.mesh.position.copy(s.curve.getPoint(s.progress));
    });
  }
}
