import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import * as TWEEN from '@tweenjs/tween.js';
import { ClinicRoomScene } from './ClinicRoomScene';
import { AnatomicalEyeScene } from './AnatomicalEyeScene';
import { RetinalTwinScene } from './RetinalTwinScene';
import { ShapZKScene } from './ShapZKScene';
import { CopilotTrialsScene } from './CopilotTrialsScene';
import { FederatedFleetScene } from './FederatedFleetScene';
import { CHAPTERS } from '../data/storyChapters';

export class OphthaExperience {
  private container: HTMLElement;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private controls: OrbitControls;

  private clinicRoom: ClinicRoomScene;
  private anatomicalEye: AnatomicalEyeScene;
  private retinalTwin: RetinalTwinScene;
  private shapZK: ShapZKScene;
  private copilotTrials: CopilotTrialsScene;
  private federatedFleet: FederatedFleetScene;

  private clock = new THREE.Clock();
  private tweenGroup = new TWEEN.Group();
  private animFrameId = 0;
  private isFreeOrbit = false;
  private lastSceneFocus = '';

  constructor(container: HTMLElement) {
    this.container = container;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.scene.background = new THREE.Color(0x04070d);
    this.scene.fog = new THREE.FogExp2(0x04070d, 0.025);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    this.camera.position.set(-4.2, 2.1, 9.8);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.42, 0.4, 0.85);
    this.composer.addPass(bloomPass);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enabled = false;
    this.controls.target.set(0.2, -0.3, 0);

    this.setupLighting();
    this.setupStarfield();

    this.clinicRoom = new ClinicRoomScene();
    this.anatomicalEye = new AnatomicalEyeScene();
    this.retinalTwin = new RetinalTwinScene();
    this.shapZK = new ShapZKScene();
    this.copilotTrials = new CopilotTrialsScene();
    this.federatedFleet = new FederatedFleetScene();

    this.anatomicalEye.group.visible = false;
    this.retinalTwin.rootGroup.visible = false;
    this.shapZK.group.visible = false;
    this.copilotTrials.group.visible = false;
    this.federatedFleet.group.visible = false;

    this.scene.add(this.clinicRoom.group);
    this.scene.add(this.anatomicalEye.group);
    this.scene.add(this.retinalTwin.rootGroup);
    this.scene.add(this.shapZK.group);
    this.scene.add(this.copilotTrials.group);
    this.scene.add(this.federatedFleet.group);

    window.addEventListener('resize', this.onResize);
    this.animate();
  }

  private setupLighting() {
    const ambient = new THREE.AmbientLight(0x94a3b8, 0.95);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x22d3ee, 2.2);
    keyLight.position.set(6, 10, 8);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8b5cf6, 1.5);
    rimLight.position.set(-8, 4, -6);
    this.scene.add(rimLight);

    const floorGrid = new THREE.GridHelper(44, 44, 0x0f766e, 0x0f172a);
    floorGrid.position.y = -2.2;
    (floorGrid.material as THREE.Material).transparent = true;
    (floorGrid.material as THREE.Material).opacity = 0.25;
    this.scene.add(floorGrid);
  }

  private setupStarfield() {
    const count = 380;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 48;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 48;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.06,
      transparent: true,
      opacity: 0.42,
    });
    this.scene.add(new THREE.Points(geo, mat));
  }

  public focusChapter(chapterIdx: number) {
    const chapter = CHAPTERS[chapterIdx];
    if (!chapter) return;

    const prevFocus = this.lastSceneFocus;
    this.lastSceneFocus = chapter.sceneFocus;

    // Special 2-Stage Zoom-Through Transition: Doctor's Monitor Fundus Image -> 3D Anatomical Eye
    if (prevFocus === 'doctor_screen' && chapter.sceneFocus === 'eye_retfound' && !this.isFreeOrbit) {
      this.tweenGroup.removeAll();
      const s1 = {
        x: this.camera.position.x,
        y: this.camera.position.y,
        z: this.camera.position.z,
        tx: this.controls.target.x,
        ty: this.controls.target.y,
        tz: this.controls.target.z,
      };
      // Dive straight into the Fundus Eye Image on bottom-right of Doctor's monitor
      const diveTarget = {
        x: 0.72,
        y: -0.4,
        z: 0.72,
        tx: 0.58,
        ty: -0.4,
        tz: 0.66,
      };

      const t1 = new TWEEN.Tween(s1, this.tweenGroup)
        .to(diveTarget, 520)
        .easing(TWEEN.Easing.Cubic.In)
        .onUpdate((val) => {
          this.camera.position.set(val.x, val.y, val.z);
          this.controls.target.set(val.tx, val.ty, val.tz);
          this.camera.lookAt(this.controls.target);
        })
        .onComplete(() => {
          this.clinicRoom.group.visible = false;
          this.anatomicalEye.group.visible = true;
          this.shapZK.group.visible = false;
          this.copilotTrials.group.visible = false;
          this.federatedFleet.group.visible = false;
          this.retinalTwin.rootGroup.visible = false;
          this.anatomicalEye.triggerScan();

          const s2 = { x: 0.6, y: 0.1, z: 2.2, tx: 0.6, ty: 0.1, tz: 0 };
          const endPos = {
            x: chapter.camPos[0],
            y: chapter.camPos[1],
            z: chapter.camPos[2],
            tx: chapter.camTarget[0],
            ty: chapter.camTarget[1],
            tz: chapter.camTarget[2],
          };
          new TWEEN.Tween(s2, this.tweenGroup)
            .to(endPos, 700)
            .easing(TWEEN.Easing.Cubic.Out)
            .onUpdate((val) => {
              this.camera.position.set(val.x, val.y, val.z);
              this.controls.target.set(val.tx, val.ty, val.tz);
              this.camera.lookAt(this.controls.target);
            })
            .start();
        });
      t1.start();
      return;
    }

    // Standard chapter scene switching

    // Toggle which primary 3D scene is active
    const inClinic = chapter.sceneFocus === 'clinic_consult' || chapter.sceneFocus === 'doctor_screen';
    this.clinicRoom.group.visible = inClinic;
    this.anatomicalEye.group.visible = chapter.sceneFocus === 'eye_retfound';
    this.shapZK.group.visible = chapter.sceneFocus === 'shap_zk';
    this.copilotTrials.group.visible = chapter.sceneFocus === 'copilot_trials';
    this.federatedFleet.group.visible = chapter.sceneFocus === 'federated_swarm';
    this.retinalTwin.rootGroup.visible = chapter.sceneFocus === 'digital_twin';

    switch (chapter.sceneFocus) {
      case 'clinic_consult':
        this.clinicRoom.setMonitorMode('intake');
        this.clinicRoom.resetWalk();
        break;
      case 'doctor_screen':
        this.clinicRoom.setMonitorMode('intro');
        this.clinicRoom.setVisitProgress(1, true);
        break;
      case 'eye_retfound':
        this.anatomicalEye.triggerScan();
        break;
      case 'digital_twin':
        this.retinalTwin.setTimeHorizon(12, true);
        this.retinalTwin.setEconomicsVisible(true);
        this.retinalTwin.setLayerSeparation(0.18);
        this.retinalTwin.setSwarmVisible(false);
        this.retinalTwin.setZKVisible(false);
        break;
      case 'shap_zk':
        this.retinalTwin.setEconomicsVisible(false);
        this.retinalTwin.setCrisisMode(false);
        this.retinalTwin.setLayerSeparation(0.75);
        this.retinalTwin.setSwarmVisible(false);
        this.retinalTwin.setZKVisible(true);
        break;
      case 'copilot_trials':
        this.retinalTwin.setEconomicsVisible(false);
        this.retinalTwin.setCrisisMode(true);
        this.retinalTwin.setLayerSeparation(0.35);
        this.retinalTwin.setSwarmVisible(false);
        this.retinalTwin.setZKVisible(true);
        break;
      case 'federated_swarm':
        this.retinalTwin.setEconomicsVisible(false);
        this.retinalTwin.setCrisisMode(false);
        this.retinalTwin.setLayerSeparation(0.22);
        this.retinalTwin.setSwarmVisible(true);
        this.retinalTwin.setZKVisible(false);
        break;
    }

    if (this.isFreeOrbit) return;

    const startPos = {
      x: this.camera.position.x,
      y: this.camera.position.y,
      z: this.camera.position.z,
      tx: this.controls.target.x,
      ty: this.controls.target.y,
      tz: this.controls.target.z,
    };

    const endPos = {
      x: chapter.camPos[0],
      y: chapter.camPos[1],
      z: chapter.camPos[2],
      tx: chapter.camTarget[0],
      ty: chapter.camTarget[1],
      tz: chapter.camTarget[2],
    };

    this.tweenGroup.removeAll();
    new TWEEN.Tween(startPos, this.tweenGroup)
      .to(endPos, 1100)
      .easing(TWEEN.Easing.Cubic.InOut)
      .onUpdate((val) => {
        this.camera.position.set(val.x, val.y, val.z);
        this.controls.target.set(val.tx, val.ty, val.tz);
        this.camera.lookAt(this.controls.target);
      })
      .start();
  }

  public setCrisisMode(isCrisis: boolean) {
    this.retinalTwin.setCrisisMode(isCrisis);
  }

  public triggerOpticalScan() {
    this.anatomicalEye.triggerScan();
    this.retinalTwin.triggerOpticalScan();
  }

  public triggerSwarmSync() {
    this.federatedFleet.triggerSwarmSyncBurst();
    this.retinalTwin.setSwarmVisible(true);
    this.retinalTwin.triggerSwarmSyncBurst();
  }

  public replayClinicWalk() {
    this.clinicRoom.resetWalk();
  }

  public setClinicVisitProgress(progress: number) {
    this.clinicRoom.setVisitProgress(progress, true);
  }

  public setTimeHorizon(months: number, isTreated = true) {
    this.retinalTwin.setTimeHorizon(months, isTreated);
  }

  public setClinicClinicalParams(bcva: number, fluidUm: number) {
    this.clinicRoom.setClinicalParams(bcva, fluidUm);
    this.anatomicalEye.setClinicalParams(bcva, fluidUm);
    this.shapZK.setClinicalParams(bcva, fluidUm);
    this.copilotTrials.setClinicalParams(bcva, fluidUm);
    this.retinalTwin.setCrisisMode(fluidUm > 180 || bcva < 60);
  }

  public setFreeOrbit(enabled: boolean) {
    this.isFreeOrbit = enabled;
    this.controls.enabled = enabled;
  }

  private onResize = () => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
  };

  private animate = () => {
    this.animFrameId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.tweenGroup.update();
    if (this.isFreeOrbit) {
      this.controls.update();
    } else {
      this.camera.lookAt(this.controls.target);
    }

    if (this.clinicRoom.group.visible) this.clinicRoom.update(dt, elapsed);
    if (this.anatomicalEye.group.visible) this.anatomicalEye.update(dt, elapsed);
    if (this.shapZK.group.visible) this.shapZK.update(dt, elapsed);
    if (this.copilotTrials.group.visible) this.copilotTrials.update(dt, elapsed);
    if (this.federatedFleet.group.visible) this.federatedFleet.update(dt, elapsed);
    if (this.retinalTwin.rootGroup.visible) this.retinalTwin.update(dt, elapsed);

    this.composer.render();
  };

  public dispose() {
    cancelAnimationFrame(this.animFrameId);
    window.removeEventListener('resize', this.onResize);
    this.renderer.dispose();
  }
}
