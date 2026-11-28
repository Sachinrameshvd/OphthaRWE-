import * as THREE from 'three';

function smoothStep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

interface HumanoidRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
}

/**
 * Upgraded 3D Ophthalmology Clinic Consultation Scene
 * - Articulated skeletal rigs for Patient (walking -> sitting -> OCT align) and Doctor
 * - Hydraulic ophthalmic exam chair, OCT slit-lamp with chin-rest, and frosted glass desk
 * - Live canvas-textured holographic EHR monitor updated by clinical sliders
 */
export class ClinicRoomScene {
  public group = new THREE.Group();

  private patientRig!: HumanoidRig;
  private doctorRig!: HumanoidRig;
  private scannerBeam!: THREE.Mesh;
  private monitorCanvas!: HTMLCanvasElement;
  private monitorCtx!: CanvasRenderingContext2D;
  private monitorTexture!: THREE.CanvasTexture;

  private walkProgress = 0; // 0 -> 1
  private autoPlay = true;
  private bcva = 58;
  private fluidUm = 342;
  private monitorMode: 'intake' | 'intro' = 'intake';
  private introAnimTime = 0;

  private walkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.8, 0, 2.2),
    new THREE.Vector3(-3.3, 0, 1.4),
    new THREE.Vector3(-2.1, 0, 0.55),
    new THREE.Vector3(-1.35, 0, 0.0),
  ]);

  constructor() {
    this.buildClinicSuite();
    this.buildExamChair();
    this.buildDiagnosticDeskAndOCT();
    this.buildDoctor();
    this.buildPatient();
    this.group.position.set(0, -1.65, 0);
    this.redrawMonitor();
    this.applyVisitPose(0);
  }

  private buildClinicSuite() {
    // Clean Real Hospital Terrazzo / Vinyl Floor
    const floorGeo = new THREE.BoxGeometry(12.2, 0.16, 9.6);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.55,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.set(-0.6, -0.08, 0.4);
    this.group.add(floor);

    const tileGrid = new THREE.GridHelper(12, 12, 0x94a3b8, 0xb0bec5);
    tileGrid.position.set(-0.6, 0.005, 0.4);
    (tileGrid.material as THREE.Material).transparent = true;
    (tileGrid.material as THREE.Material).opacity = 0.4;
    this.group.add(tileGrid);

    // Bright, Clean Hospital Walls (Warm Off-White + Clinical Teal Wainscoting Band)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8, metalness: 0.02 });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.6, metalness: 0.05 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.2 });

    // Back Wall (z = -4.3)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(12.2, 4.4, 0.2), wallMat);
    backWall.position.set(-0.6, 2.2, -4.3);
    this.group.add(backWall);

    const backBand = new THREE.Mesh(new THREE.BoxGeometry(12.1, 0.95, 0.04), wainscotMat);
    backBand.position.set(-0.6, 0.52, -4.19);
    this.group.add(backBand);

    const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.14, 0.24), trimMat);
    backBaseboard.position.set(-0.6, 0.07, -4.28);
    this.group.add(backBaseboard);

    // Left Wall (x = -6.6) with Hospital Entrance Doorway
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.4, 9.6), wallMat);
    leftWall.position.set(-6.6, 2.2, 0.4);
    this.group.add(leftWall);

    const leftBand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.95, 9.5), wainscotMat);
    leftBand.position.set(-6.49, 0.52, 0.4);
    this.group.add(leftBand);

    const doorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 2.75, 1.45),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.3 })
    );
    doorFrame.position.set(-6.56, 1.38, 2.2);
    this.group.add(doorFrame);

    const doorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 2.55, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45 })
    );
    doorPanel.position.set(-6.55, 1.32, 2.2);
    this.group.add(doorPanel);

    // Right Wall (x = 5.4) with Daylight Frosted Window
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.4, 9.6), wallMat);
    rightWall.position.set(5.4, 2.2, 0.4);
    this.group.add(rightWall);

    const windowFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 2.0, 3.5),
      trimMat
    );
    windowFrame.position.set(5.28, 2.35, -0.4);
    this.group.add(windowFrame);

    const windowPane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.3, 1.8),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, side: THREE.DoubleSide })
    );
    windowPane.rotation.y = -Math.PI / 2;
    windowPane.position.set(5.23, 2.35, -0.4);
    this.group.add(windowPane);

    // Clean Acoustic Hospital Ceiling & Recessed Warm-White Troffer Lights
    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.15, 9.6),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 })
    );
    ceiling.position.set(-0.6, 4.42, 0.4);
    this.group.add(ceiling);

    [-2.2, 1.4].forEach((xPos) => {
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 1.0),
        new THREE.MeshBasicMaterial({ color: 0xdbeafe, side: THREE.DoubleSide })
      );
      panel.rotation.x = Math.PI / 2;
      panel.position.set(xPos, 4.33, -0.5);
      this.group.add(panel);
    });

    // Bright, Even Hospital Interior Lighting
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 1.45);
    this.group.add(hemiLight);

    const cabinLight = new THREE.PointLight(0xfffbeb, 2.4, 22);
    cabinLight.position.set(-0.4, 3.9, 0.2);
    this.group.add(cabinLight);

    // Framed Snellen Eye Chart (toned down #cbd5e1 so UnrealBloom doesn't blow it out)
    const chartFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 1.74, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })
    );
    chartFrame.position.set(-2.3, 2.35, -4.19);
    this.group.add(chartFrame);

    const chartCanvas = document.createElement('canvas');
    chartCanvas.width = 256;
    chartCanvas.height = 384;
    const cctx = chartCanvas.getContext('2d')!;
    cctx.fillStyle = '#cbd5e1';
    cctx.fillRect(0, 0, 256, 384);
    cctx.fillStyle = '#0f172a';
    cctx.textAlign = 'center';
    const rows = [
      { txt: 'E', sz: 62, y: 74 },
      { txt: 'F P', sz: 44, y: 132 },
      { txt: 'T O Z', sz: 34, y: 182 },
      { txt: 'L P E D', sz: 26, y: 226 },
      { txt: 'P E C F D', sz: 20, y: 264 },
      { txt: 'E D F C Z P', sz: 16, y: 298 },
      { txt: 'F E L O P Z D', sz: 13, y: 328 },
    ];
    rows.forEach((r) => {
      cctx.font = `bold ${r.sz}px monospace`;
      cctx.fillText(r.txt, 128, r.y);
    });
    const chartTex = new THREE.CanvasTexture(chartCanvas);
    const snellenChart = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 1.6),
      new THREE.MeshBasicMaterial({ map: chartTex })
    );
    snellenChart.position.set(-2.3, 2.35, -4.16);
    this.group.add(snellenChart);

    // Framed Retinal Anatomy / Fundus Poster on Back Wall
    const posterCanvas = document.createElement('canvas');
    posterCanvas.width = 256;
    posterCanvas.height = 176;
    const pctx = posterCanvas.getContext('2d')!;
    pctx.fillStyle = '#0f172a';
    pctx.fillRect(0, 0, 256, 176);
    pctx.fillStyle = '#ea580c';
    pctx.beginPath();
    pctx.arc(85, 88, 52, 0, Math.PI * 2);
    pctx.fill();
    pctx.fillStyle = '#fde047';
    pctx.beginPath();
    pctx.arc(68, 88, 12, 0, Math.PI * 2);
    pctx.fill();
    pctx.fillStyle = '#cbd5e1';
    pctx.font = 'bold 14px sans-serif';
    pctx.fillText('RETINAL OCT', 152, 66);
    pctx.fillText('MACULA MAP', 152, 88);
    pctx.fillStyle = '#22d3ee';
    pctx.fillRect(152, 102, 82, 4);

    const posterFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 1.04, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })
    );
    posterFrame.position.set(-0.35, 2.35, -4.19);
    this.group.add(posterFrame);

    const lightbox = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 0.92),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(posterCanvas) })
    );
    lightbox.position.set(-0.35, 2.35, -4.16);
    this.group.add(lightbox);

    // Clean White/Birch Hospital Cabinetry & Countertop behind Doctor
    const cabBodyMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
    const counterTopMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35 });
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.72), cabBodyMat);
    counter.position.set(1.8, 0.45, -3.82);
    this.group.add(counter);

    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.05, 0.76), counterTopMat);
    counterTop.position.set(1.8, 0.92, -3.82);
    this.group.add(counterTop);

    const upperCab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 0.42), cabBodyMat);
    upperCab.position.set(1.8, 2.65, -3.96);
    this.group.add(upperCab);
  }

  private buildExamChair() {
    const chair = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.35, roughness: 0.45 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.5, metalness: 0.08 });

    // Hydraulic base & column
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.1, 32), metalMat);
    base.position.set(-1.35, 0.05, 0);
    chair.add(base);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.44, 20), metalMat);
    col.position.set(-1.35, 0.3, 0);
    chair.add(col);

    // Cushioned seat
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.74), leatherMat);
    seat.position.set(-1.35, 0.56, 0);
    chair.add(seat);

    // Reclining backrest + headrest
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.86, 0.68), leatherMat);
    back.position.set(-1.72, 0.98, 0);
    back.rotation.z = 0.14;
    chair.add(back);

    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.34), leatherMat);
    headrest.position.set(-1.82, 1.5, 0);
    headrest.rotation.z = 0.1;
    chair.add(headrest);

    // Armrests
    [-0.4, 0.4].forEach((zOff) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.09), metalMat);
      arm.position.set(-1.38, 0.78, zOff);
      chair.add(arm);
    });

    // Footrest
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.54), metalMat);
    foot.position.set(-0.88, 0.18, 0);
    chair.add(foot);

    this.group.add(chair);
  }

  private buildDiagnosticDeskAndOCT() {
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.15,
      metalness: 0.35,
      transparent: true,
      opacity: 0.88,
    });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 });

    // Consultation Desk
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.06, 2.2), glassMat);
    top.position.set(0.32, 0.96, 0);
    this.group.add(top);

    [-0.9, 0.9].forEach((zOff) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.96, 16), chromeMat);
      leg.position.set(0.32, 0.48, zOff);
      this.group.add(leg);
    });

    // OCT Slit-Lamp Head & Chin-Rest Frame
    const octBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.44), chromeMat);
    octBase.position.set(-0.02, 1.02, 0);
    this.group.add(octBase);

    const octTower = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.42, 24), glassMat);
    octTower.position.set(0.08, 1.24, 0);
    this.group.add(octTower);

    const lensBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.095, 0.26, 24),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.85 })
    );
    lensBarrel.rotation.z = Math.PI / 2;
    lensBarrel.position.set(-0.12, 1.34, 0);
    this.group.add(lensBarrel);

    // Chin-rest posts
    [-0.18, 0.18].forEach((zOff) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.38, 12), chromeMat);
      post.position.set(-0.24, 1.2, zOff);
      this.group.add(post);
    });

    // Volumetric OCT Scanner Beam
    const beamGeo = new THREE.ConeGeometry(0.15, 0.85, 24, 1, true);
    beamGeo.rotateZ(-Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    this.scannerBeam = new THREE.Mesh(beamGeo, beamMat);
    this.scannerBeam.position.set(-0.62, 1.34, 0);
    this.group.add(this.scannerBeam);

    // Live Canvas-Textured Holographic EHR Monitor (1024x640 crisp UI)
    this.monitorCanvas = document.createElement('canvas');
    this.monitorCanvas.width = 1024;
    this.monitorCanvas.height = 640;
    this.monitorCtx = this.monitorCanvas.getContext('2d')!;
    this.monitorTexture = new THREE.CanvasTexture(this.monitorCanvas);

    const monFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.64, 1.02),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.2 })
    );
    monFrame.position.set(0.56, 1.36, 0.56);
    monFrame.rotation.y = -0.52;
    this.group.add(monFrame);

    const monScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.98, 0.6),
      new THREE.MeshBasicMaterial({ map: this.monitorTexture, side: THREE.DoubleSide })
    );
    monScreen.position.set(0.58, 1.36, 0.56);
    monScreen.rotation.y = Math.PI / 2 - 0.52;
    this.group.add(monScreen);
  }

  private createArticulatedRig(opts: {
    torsoColor: number;
    pantsColor: number;
    skinColor: number;
    hairColor: number;
    isDoctor?: boolean;
  }): HumanoidRig {
    const root = new THREE.Group();
    const body = new THREE.Group();
    body.position.y = 0.88;
    root.add(body);

    const torsoMat = new THREE.MeshStandardMaterial({ color: opts.torsoColor, roughness: 0.48 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pantsColor, roughness: 0.6 });
    const skinMat = new THREE.MeshStandardMaterial({ color: opts.skinColor, roughness: 0.55 });
    const hairMat = new THREE.MeshStandardMaterial({ color: opts.hairColor, roughness: 0.7 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });

    // Pelvis + Torso + Lab coat skirt if Doctor
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.18, 16), pantsMat);
    pelvis.position.y = 0.04;
    body.add(pelvis);

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.46, 18), torsoMat);
    chest.position.y = 0.34;
    body.add(chest);

    if (opts.isDoctor) {
      // Teal collar & stethoscope accent
      const stethoscope = new THREE.Mesh(
        new THREE.TorusGeometry(0.13, 0.014, 10, 24, Math.PI * 1.2),
        new THREE.MeshStandardMaterial({ color: 0x14b8a6, metalness: 0.4 })
      );
      stethoscope.rotation.x = Math.PI / 2.4;
      stethoscope.rotation.z = -Math.PI * 0.6;
      stethoscope.position.set(0.05, 0.54, 0);
      body.add(stethoscope);
    }

    // Neck + Head + Hair + Eyes
    const head = new THREE.Group();
    head.position.y = 0.62;
    body.add(head);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 12), skinMat);
    neck.position.y = 0.04;
    head.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 22), skinMat);
    cranium.position.y = 0.19;
    head.add(cranium);

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.152, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hair.position.y = 0.21;
    head.add(hair);

    // Eyes facing +X
    [-0.05, 0.05].forEach((zOff) => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0x0f172a })
      );
      eye.position.set(0.132, 0.2, zOff);
      head.add(eye);
    });

    const buildLeg = (zOff: number) => {
      const hip = new THREE.Group();
      hip.position.set(0, -0.02, zOff);
      body.add(hip);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.062, 0.42, 14), pantsMat);
      thigh.position.y = -0.21;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.42;
      hip.add(knee);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.4, 14), pantsMat);
      shin.position.y = -0.2;
      knee.add(shin);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.09), shoeMat);
      shoe.position.set(0.04, -0.42, 0);
      knee.add(shoe);

      return { hip, knee };
    };

    const buildArm = (zOff: number) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(0, 0.52, zOff);
      body.add(shoulder);

      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.28, 12), torsoMat);
      upper.position.y = -0.14;
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.y = -0.28;
      shoulder.add(elbow);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.25, 12), skinMat);
      forearm.position.y = -0.125;
      elbow.add(forearm);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), skinMat);
      hand.position.y = -0.26;
      elbow.add(hand);

      return { shoulder, elbow };
    };

    const leftL = buildLeg(0.095);
    const rightL = buildLeg(-0.095);
    const leftA = buildArm(0.23);
    const rightA = buildArm(-0.23);

    return {
      root,
      body,
      head,
      leftHip: leftL.hip,
      leftKnee: leftL.knee,
      rightHip: rightL.hip,
      rightKnee: rightL.knee,
      leftShoulder: leftA.shoulder,
      leftElbow: leftA.elbow,
      rightShoulder: rightA.shoulder,
      rightElbow: rightA.elbow,
    };
  }

  private buildDoctor() {
    this.doctorRig = this.createArticulatedRig({
      torsoColor: 0xf1f5f9,
      pantsColor: 0x0f172a,
      skinColor: 0xd9a077,
      hairColor: 0x1e293b,
      isDoctor: true,
    });
    // Seated at x = 1.38 facing patient (-X)
    this.doctorRig.root.position.set(1.38, -0.26, 0);
    this.doctorRig.root.rotation.y = Math.PI;
    this.doctorRig.leftHip.rotation.z = Math.PI / 2.2;
    this.doctorRig.rightHip.rotation.z = Math.PI / 2.2;
    this.doctorRig.leftKnee.rotation.z = -Math.PI / 2.2;
    this.doctorRig.rightKnee.rotation.z = -Math.PI / 2.2;
    this.doctorRig.leftShoulder.rotation.z = 0.65;
    this.doctorRig.rightShoulder.rotation.z = 0.65;
    this.doctorRig.leftElbow.rotation.z = 0.55;
    this.doctorRig.rightElbow.rotation.z = 0.55;

    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.52, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 })
    );
    stool.position.set(1.38, 0.26, 0);
    this.group.add(stool);
    this.group.add(this.doctorRig.root);
  }

  private buildPatient() {
    this.patientRig = this.createArticulatedRig({
      torsoColor: 0x0284c7,
      pantsColor: 0x1e293b,
      skinColor: 0xe0ac82,
      hairColor: 0x334155,
    });
    this.group.add(this.patientRig.root);
  }

  private redrawMonitor() {
    const ctx = this.monitorCtx;
    const w = this.monitorCanvas.width;
    const h = this.monitorCanvas.height;

    ctx.fillStyle = '#060c18';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    const risk = this.fluidUm > 260 || this.bcva < 55 ? 'CRITICAL' : this.fluidUm > 150 ? 'MODERATE' : 'LOW';
    const riskColor = risk === 'CRITICAL' ? '#f43f5e' : risk === 'MODERATE' ? '#f59e0b' : '#10b981';

    if (this.monitorMode === 'intro') {
      // Chapter 02: Full OphthaPRO / IRIS-RWE Platform Introduction on Doctor's Monitor
      ctx.fillStyle = '#0b1528';
      ctx.fillRect(16, 16, w - 32, 74);
      ctx.fillStyle = '#14b8a6';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('OphthaPRO', 36, 62);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '20px monospace';
      ctx.fillText('IRIS-RWE MULTIMODAL AI PLATFORM v2.0', 220, 62);

      // Left Card: Multimodal Inputs (OCT + Fundus + EHR)
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(32, 112, 440, 230);
      ctx.strokeStyle = 'rgba(34,211,238,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(32, 112, 440, 230);

      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('1. MULTIMODAL INPUTS', 52, 148);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '19px monospace';
      ctx.fillText('• OCT + Fundus Scans (224×224)', 52, 188);
      ctx.fillText(`• Patient #1042 | DX: H35.31`, 52, 224);
      ctx.fillText(`• BCVA: ${this.bcva} Ltrs | Fluid: ${this.fluidUm} µm`, 52, 260);
      ctx.fillText('• Genomics: CFH+ / ARMS2', 52, 296);

      // Right Card: RETFound-ViT ONNX Inference
      ctx.fillStyle = 'rgba(139,92,246,0.1)';
      ctx.fillRect(496, 112, 496, 230);
      ctx.strokeStyle = 'rgba(167,139,250,0.45)';
      ctx.strokeRect(496, 112, 496, 230);

      ctx.fillStyle = '#a78bfa';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('2. RETFOUND-ViT (ONNX 18.4ms)', 516, 148);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '19px monospace';
      ctx.fillText('• 768-D Retinal Embeddings', 516, 188);
      ctx.fillText('• 3-Yr Progression: 78.4%', 516, 224);
      ctx.fillText('• Tachyphylaxis Prob: 31.2%', 516, 260);
      ctx.fillStyle = '#10b981';
      ctx.fillText('• Optimal Anti-VEGF: 12 Weeks', 516, 296);

      // Bottom Left: 5 Clinical Modules Ready
      ctx.fillStyle = 'rgba(16,185,129,0.08)';
      ctx.fillRect(32, 368, 560, 234);
      ctx.strokeStyle = 'rgba(16,185,129,0.35)';
      ctx.strokeRect(32, 368, 560, 234);

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('3. CLINICAL & AI DECISION SUITE', 52, 404);

      const modules = [
        '▸ 4D Volumetric OCT Time Machine',
        '▸ SHAP Explainability + ZK Merkle Proof',
        '▸ Medical LLM Copilot (Vector RAG)',
        '▸ Clinical Trial Matcher + Economics ROI',
        '▸ CMO Fleet Command + FedAvg Swarm',
      ];
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '18px sans-serif';
      modules.forEach((m, i) => {
        ctx.fillText(m, 54, 442 + i * 31);
      });

      // Bottom Right: Live Fundus + OCT B-Scan Retinal Imagery
      ctx.fillStyle = 'rgba(6, 12, 24, 0.9)';
      ctx.fillRect(612, 368, 380, 234);
      ctx.strokeStyle = 'rgba(34,211,238,0.4)';
      ctx.strokeRect(612, 368, 380, 234);

      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('LIVE FUNDUS & OCT B-SCAN', 630, 398);

      // 1) Fundus Eye Scan (Left Circle)
      const fx = 700;
      const fy = 496;
      const fr = 72;
      const fGrad = ctx.createRadialGradient(fx - 12, fy - 8, 8, fx, fy, fr);
      fGrad.addColorStop(0, '#dc2626');
      fGrad.addColorStop(0.55, '#b91c1c');
      fGrad.addColorStop(1, '#450a0a');
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();

      // Optic Disc (bright yellow-orange)
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(fx - 26, fy - 4, 14, 0, Math.PI * 2);
      ctx.fill();

      // Branching Retinal Blood Vessels
      ctx.strokeStyle = 'rgba(69, 10, 10, 0.85)';
      ctx.lineWidth = 2.5;
      const vessels = [
        [fx - 26, fy - 4, fx + 18, fy - 46],
        [fx - 26, fy - 4, fx + 28, fy - 24],
        [fx - 26, fy - 4, fx + 22, fy + 44],
        [fx - 26, fy - 4, fx - 54, fy - 38],
        [fx - 26, fy - 4, fx - 52, fy + 36],
      ];
      vessels.forEach(([x1, y1, x2, y2]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 8, x2, y2);
        ctx.stroke();
      });

      // Macula / Fovea Target Ring
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(fx + 14, fy + 2, 16, 0, Math.PI * 2);
      ctx.stroke();

      // 2) OCT B-Scan Cross-Section (Right Box)
      const ox = 795;
      const oy = 424;
      const ow = 178;
      const oh = 144;
      ctx.fillStyle = '#020617';
      ctx.fillRect(ox, oy, ow, oh);
      ctx.strokeStyle = 'rgba(167,139,250,0.4)';
      ctx.strokeRect(ox, oy, ow, oh);

      // Retinal Layers & Subretinal Fluid Dome
      const fluidHeight = Math.min(34, (this.fluidUm / 500) * 34);
      const drawLayer = (baseY: number, color: string, bulge: number) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 36; i++) {
          const lx = ox + (i / 36) * ow;
          const dist = (i - 18) / 6;
          const pit = 12 * Math.exp(-dist * dist);
          const ly = baseY + pit - bulge * Math.exp(-(dist * dist) / 1.4);
          if (i === 0) ctx.moveTo(lx, ly);
          else ctx.lineTo(lx, ly);
        }
        ctx.stroke();
      };
      drawLayer(oy + 48, '#22d3ee', fluidHeight * 0.7);
      drawLayer(oy + 72, '#14b8a6', fluidHeight * 0.85);
      drawLayer(oy + 96, '#a78bfa', fluidHeight);
      drawLayer(oy + 114, '#3b82f6', 0);

      // Fluid Pocket Highlight
      if (this.fluidUm > 100) {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.55)';
        ctx.beginPath();
        ctx.ellipse(ox + ow / 2, oy + 108 - fluidHeight * 0.35, 28, Math.max(4, fluidHeight * 0.4), 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px monospace';
      ctx.fillText('FUNDUS', fx - 24, fy + 88);
      ctx.fillText(`OCT (${this.fluidUm}µm)`, ox + 42, oy + 160);

      // Animated scan pulse bar
      const pulseX = 54 + ((this.introAnimTime * 180) % 480);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(pulseX, 588, 70, 4);
    } else {
      // Chapter 01: Patient Intake Readout
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 34px monospace';
      ctx.fillText('OPHTHAPRO // PATIENT #1042', 40, 74);

      ctx.fillStyle = riskColor;
      ctx.fillRect(720, 36, 260, 52);
      ctx.fillStyle = '#04070d';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(risk, 775, 72);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '28px monospace';
      ctx.fillText('DX: H35.31 Wet-AMD  |  GEN: CFH+', 40, 148);
      ctx.fillText(`BCVA: ${this.bcva} ETDRS Letters`, 40, 206);
      ctx.fillText(`Subretinal Fluid: ${this.fluidUm} µm`, 40, 264);

      ctx.strokeStyle = riskColor;
      ctx.lineWidth = 6;
      ctx.beginPath();
      const pts = [72, 68, 65, 61, this.bcva];
      pts.forEach((v, i) => {
        const x = 48 + i * 224;
        const y = 560 - ((v - 20) / 70) * 180;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    if (this.scannerBeam) {
      (this.scannerBeam.material as THREE.MeshBasicMaterial).color.set(riskColor);
    }

    this.monitorTexture.needsUpdate = true;
  }

  public setMonitorMode(mode: 'intake' | 'intro') {
    this.monitorMode = mode;
    this.redrawMonitor();
  }

  public setClinicalParams(bcva: number, fluidUm: number) {
    this.bcva = bcva;
    this.fluidUm = fluidUm;
    this.redrawMonitor();
  }

  public setVisitProgress(progress: number, pauseAuto = true) {
    this.walkProgress = Math.max(0, Math.min(1, progress));
    if (pauseAuto) this.autoPlay = false;
    this.applyVisitPose(this.walkProgress);
  }

  public resetWalk() {
    this.walkProgress = 0;
    this.autoPlay = true;
    this.applyVisitPose(0);
  }

  private applyVisitPose(t: number) {
    const walkPhase = Math.min(1, t / 0.72);
    const sitPhase = t > 0.72 ? smoothStep((t - 0.72) / 0.28) : 0;

    // Position along CatmullRomCurve
    const pos = this.walkCurve.getPoint(smoothStep(walkPhase));
    this.patientRig.root.position.copy(pos);
    this.patientRig.root.position.y = THREE.MathUtils.lerp(0, -0.25, sitPhase);

    if (walkPhase < 1) {
      const tangent = this.walkCurve.getTangent(smoothStep(walkPhase));
      this.patientRig.root.rotation.y = Math.atan2(-tangent.z, tangent.x);

      const stride = Math.sin(walkPhase * Math.PI * 6) * 0.48;
      this.patientRig.leftHip.rotation.z = stride;
      this.patientRig.rightHip.rotation.z = -stride;
      this.patientRig.leftKnee.rotation.z = Math.max(0, -stride * 0.8) * -1;
      this.patientRig.rightKnee.rotation.z = Math.max(0, stride * 0.8) * -1;
      this.patientRig.leftShoulder.rotation.z = -stride * 0.45;
      this.patientRig.rightShoulder.rotation.z = stride * 0.45;
    } else {
      // Smoothly face Doctor (+X) & bend into hydraulic exam chair
      this.patientRig.root.rotation.y = 0;
      this.patientRig.leftHip.rotation.z = THREE.MathUtils.lerp(0, Math.PI / 2.2, sitPhase);
      this.patientRig.rightHip.rotation.z = THREE.MathUtils.lerp(0, Math.PI / 2.2, sitPhase);
      this.patientRig.leftKnee.rotation.z = THREE.MathUtils.lerp(0, -Math.PI / 2.2, sitPhase);
      this.patientRig.rightKnee.rotation.z = THREE.MathUtils.lerp(0, -Math.PI / 2.2, sitPhase);
      this.patientRig.leftShoulder.rotation.z = THREE.MathUtils.lerp(0, 0.65, sitPhase);
      this.patientRig.rightShoulder.rotation.z = THREE.MathUtils.lerp(0, 0.65, sitPhase);
      this.patientRig.leftElbow.rotation.z = THREE.MathUtils.lerp(0, 0.45, sitPhase);
      this.patientRig.rightElbow.rotation.z = THREE.MathUtils.lerp(0, 0.45, sitPhase);
      // Slight lean forward toward OCT chin-rest
      this.patientRig.body.rotation.z = THREE.MathUtils.lerp(0, -0.14, sitPhase);
    }
  }

  public update(dt: number, elapsed: number) {
    if (this.autoPlay && this.walkProgress < 1) {
      this.walkProgress = Math.min(1, this.walkProgress + dt * 0.28);
      this.applyVisitPose(this.walkProgress);
    } else if (this.walkProgress >= 1) {
      this.patientRig.head.rotation.z = Math.sin(elapsed * 1.4) * 0.03;
    }

    (this.scannerBeam.material as THREE.MeshBasicMaterial).opacity =
      0.14 + 0.12 * Math.sin(elapsed * 4.2);

    if (this.monitorMode === 'intro') {
      this.introAnimTime = elapsed;
      this.redrawMonitor();
    }
  }
}
