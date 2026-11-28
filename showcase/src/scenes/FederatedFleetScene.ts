import * as THREE from 'three';

/**
 * Chapter 07: CMO Fleet Command & 12-Hospital Federated Learning Consortium
 * - 12 Miniature 3D Hospital Buildings arranged around a Global Supra-Model Core
 * - Continuous 2-way encrypted FedAvg + DP-SGD (ε=0.5) gradient packets (0 Bytes PHI)
 * - Live 3D CMO Fleet Command & Economics ROI Hologram
 */
export class FederatedFleetScene {
  public group = new THREE.Group();

  private coreOrb!: THREE.Mesh;
  private shieldRing1!: THREE.Mesh;
  private shieldRing2!: THREE.Mesh;
  private hospitals: THREE.Group[] = [];
  private packets: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; progress: number; speed: number }[] = [];
  private pulseRing!: THREE.Mesh;
  private pulseProgress = -1;

  private fleetCanvas!: HTMLCanvasElement;
  private fleetCtx!: CanvasRenderingContext2D;
  private fleetTexture!: THREE.CanvasTexture;
  private globalEpoch = 142;

  constructor() {
    this.buildNetworkStage();
    this.buildGlobalAggregatorCore();
    this.buildTwelveHospitals();
    this.buildCMOHologram();
    this.redrawHologram();
  }

  private buildNetworkStage() {
    // Dedicated architectural lighting so hospital facades & glass have real depth
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.15);
    this.group.add(hemi);
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.6);
    sun.position.set(6, 10, 8);
    this.group.add(sun);

    // Textured City / Regional Healthcare Network Map Disc
    const mapC = document.createElement('canvas');
    mapC.width = 1024;
    mapC.height = 1024;
    const mctx = mapC.getContext('2d')!;
    mctx.fillStyle = '#09111f';
    mctx.fillRect(0, 0, 1024, 1024);

    // Subtle urban street/arterial grid
    mctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
    mctx.lineWidth = 2;
    for (let i = 0; i <= 16; i++) {
      const p = (i / 16) * 1024;
      mctx.beginPath();
      mctx.moveTo(p, 0);
      mctx.lineTo(p, 1024);
      mctx.stroke();
      mctx.beginPath();
      mctx.moveTo(0, p);
      mctx.lineTo(1024, p);
      mctx.stroke();
    }
    // Concentric transit rings
    [240, 410].forEach((rad) => {
      mctx.strokeStyle = 'rgba(16, 185, 129, 0.2)';
      mctx.lineWidth = 3;
      mctx.beginPath();
      mctx.arc(512, 512, rad, 0, Math.PI * 2);
      mctx.stroke();
    });

    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(6.8, 7.1, 0.16, 64),
      new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(mapC),
        roughness: 0.55,
        metalness: 0.25,
      })
    );
    stage.position.set(-0.6, -1.2, 0);
    this.group.add(stage);

    // Outward Supra-Model Sync Wave
    this.pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.4, 0.65, 64),
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      })
    );
    this.pulseRing.rotation.x = -Math.PI / 2;
    this.pulseRing.position.set(-0.6, -1.08, 0);
    this.group.add(this.pulseRing);
  }

  private buildGlobalAggregatorCore() {
    const coreGroup = new THREE.Group();
    coreGroup.position.set(-0.6, 1.45, 0);

    this.coreOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 48, 36),
      new THREE.MeshPhysicalMaterial({
        color: 0x0ea5e9,
        emissive: 0x0284c7,
        emissiveIntensity: 0.65,
        roughness: 0.1,
        metalness: 0.25,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.9,
      })
    );
    coreGroup.add(this.coreOrb);

    this.shieldRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.024, 14, 64),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.85 })
    );
    coreGroup.add(this.shieldRing1);

    this.shieldRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.018, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0x8b5cf6, emissiveIntensity: 0.75 })
    );
    this.shieldRing2.rotation.x = Math.PI / 3;
    coreGroup.add(this.shieldRing2);

    this.group.add(coreGroup);
  }

  private createHospitalWindowTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 384;
    const ctx = c.getContext('2d')!;
    // Realistic clean hospital concrete-white facade with glass curtain-wall strips
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, 256, 384);
    for (let r = 0; r < 8; r++) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(16, 20 + r * 44, 224, 26);
      for (let col = 0; col < 5; col++) {
        ctx.fillStyle = (r + col) % 4 === 0 ? '#7dd3fc' : '#0284c7';
        ctx.fillRect(22 + col * 43, 24 + r * 44, 34, 18);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildTwelveHospitals() {
    const winTex = this.createHospitalWindowTexture();
    const bldgMat = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.35, metalness: 0.15 });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.1 });
    const canopyMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.1 });
    const crossMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

    const centerTarget = new THREE.Vector3(-0.6, 1.45, 0);
    const radius = 5.4;

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const hx = -0.6 + Math.cos(angle) * radius;
      const hz = Math.sin(angle) * radius;

      const hGroup = new THREE.Group();
      hGroup.position.set(hx, -1.12, hz);
      hGroup.lookAt(-0.6, -1.12, 0);

      // Main Architectural Hospital Tower
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.38, 0.62), bldgMat);
      tower.position.y = 0.69;
      hGroup.add(tower);

      // Side Outpatient Wing + Glass Entrance Canopy
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.5), wingMat);
      wing.position.set(0.5, 0.36, 0);
      hGroup.add(wing);

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.28), canopyMat);
      canopy.position.set(0, 0.28, 0.4);
      hGroup.add(canopy);

      // Rooftop Helipad Pad + Red Medical Cross
      const helipad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.03, 24),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
      );
      helipad.position.set(0, 1.39, 0);
      hGroup.add(helipad);

      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.07), crossMat);
      crossH.position.set(0, 1.42, 0);
      hGroup.add(crossH);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.24), crossMat);
      crossV.position.set(0, 1.42, 0);
      hGroup.add(crossV);

      this.group.add(hGroup);
      this.hospitals.push(hGroup);

      // Curved Encrypted Fiber Conduit from Hospital Roof -> Global Core
      const start = new THREE.Vector3(hx, 0.2, hz);
      const mid = new THREE.Vector3((hx - 0.6) * 0.5, 2.35, hz * 0.5);
      const curve = new THREE.CatmullRomCurve3([start, mid, centerTarget]);

      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.015, 6, false),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.32 })
      );
      this.group.add(tube);

      const pkt = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 10),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x10b981 : 0x38bdf8 })
      );
      this.group.add(pkt);
      this.packets.push({
        mesh: pkt,
        curve,
        progress: (i / 12) % 1,
        speed: 0.38 + (i % 3) * 0.06,
      });
    }
  }

  private buildCMOHologram() {
    this.fleetCanvas = document.createElement('canvas');
    this.fleetCanvas.width = 512;
    this.fleetCanvas.height = 440;
    this.fleetCtx = this.fleetCanvas.getContext('2d')!;
    this.fleetTexture = new THREE.CanvasTexture(this.fleetCanvas);

    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 3.1),
      new THREE.MeshBasicMaterial({ map: this.fleetTexture, side: THREE.DoubleSide })
    );
    card.position.set(5.45, 1.55, 0.4);
    card.rotation.y = -0.32;
    this.group.add(card);
  }

  private redrawHologram() {
    const ctx = this.fleetCtx;
    ctx.fillStyle = '#060c18';
    ctx.fillRect(0, 0, 512, 440);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 500, 428);

    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 21px monospace';
    ctx.fillText('CMO FLEET & FEDAVG SWARM', 24, 46);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(`EPOCH #${this.globalEpoch}`, 24, 102);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '18px monospace';
    ctx.fillText('Connected Hospitals: 12 / 12', 24, 150);
    ctx.fillText('Privacy: DP-SGD (ε=0.5, δ=1e-5)', 24, 186);
    ctx.fillText('Transport: AES-256 Diffie-Hellman', 24, 222);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('RAW OCT SHARED: 0 BYTES', 24, 282);

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('$194,400 / yr FLEET ROI', 24, 336);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px monospace';
    ctx.fillText('12 Sites × $16,200/yr Burden Reduction', 24, 372);
    ctx.fillText('Status: GLOBAL SUPRA-MODEL SYNCED', 24, 404);

    this.fleetTexture.needsUpdate = true;
  }

  public triggerSwarmSyncBurst() {
    this.globalEpoch += 1;
    this.pulseProgress = 0;
    this.redrawHologram();
  }

  public update(dt: number, elapsed: number) {
    this.coreOrb.rotation.y = elapsed * 0.45;
    this.shieldRing1.rotation.z = elapsed * 0.7;
    this.shieldRing1.rotation.x = Math.sin(elapsed * 0.5) * 0.4;
    this.shieldRing2.rotation.y = elapsed * 0.6;

    this.packets.forEach((p) => {
      p.progress = (p.progress + dt * p.speed) % 1;
      p.mesh.position.copy(p.curve.getPoint(p.progress));
    });

    if (this.pulseProgress >= 0) {
      this.pulseProgress += dt * 0.9;
      const s = 1 + this.pulseProgress * 11;
      this.pulseRing.scale.set(s, s, 1);
      (this.pulseRing.material as THREE.MeshBasicMaterial).opacity = (1 - this.pulseProgress) * 0.85;
      if (this.pulseProgress >= 1) {
        this.pulseProgress = -1;
        (this.pulseRing.material as THREE.MeshBasicMaterial).opacity = 0;
      }
    }
  }
}

