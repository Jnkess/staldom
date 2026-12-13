import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DEFAULT_CONFIG } from './configData.js';
import { createFinishedYardGroup, createHouseAssembly } from './houseConfiguratorScene.js';
import {
  createConcreteSlabPBR,
  createContainerTexture,
  createCrushedGravelTexture,
  createGrassPBR,
  createInstancedLawnTufts,
  createMinimalTree,
  DropInManager,
} from './threeHelpers.js';

/**
 * Interaktywna scena 3D na zakładce START:
 * Wizualizacja 6 etapów budowy — od przygotowania gruntu i fundamentów, przez dostawę
 * 2 kontenerów i konstrukcję stalową z wiązarami dachu jednospadowego, aż po dokładnie
 * ten sam domyślny dom 70 m² (elewacja + wnętrze + działka), który jest w zakładce OFERTA.
 */
export function mountGroundPrepScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#eef1f5');
  scene.fog = new THREE.Fog('#eef1f5', 30, 68);

  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 130);
  camera.position.set(14, 10.5, 16);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  container.appendChild(renderer.domElement);

  // To samo środowisko odbić IBL co w konfiguratorze OFERTA
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.52;
  pmrem.dispose();

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.minDistance = 6.5;
  controls.maxDistance = 32;
  controls.target.set(0, 1.2, 0);

  let userDragging = false;
  controls.addEventListener('start', () => {
    userDragging = true;
  });

  // Oświetlenie dzienne architektoniczne + miękkie cienie 2048px + ciepłe światło wnętrza
  const hemi = new THREE.HemisphereLight('#f8fafc', '#a8b2a5', 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff8eb', 1.65);
  sun.position.set(14, 21, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 55;
  const d = 16;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const fill = new THREE.DirectionalLight('#dbeafe', 0.42);
  fill.position.set(-14, 9, -12);
  scene.add(fill);

  const warmLivingLight = new THREE.PointLight('#ffebd2', 1.3, 11, 1.6);
  warmLivingLight.position.set(-2.4, 2.65, -0.4);
  const warmNightLight = new THREE.PointLight('#ffebd2', 1.0, 9, 1.6);
  warmNightLight.position.set(3.2, 2.65, 0.4);
  scene.add(warmLivingLight, warmNightLight);

  // Podłoże działki 21 x 21 m z teksturami PBR identycznymi jak w Ofercie
  const grassPBR = createGrassPBR(7, 7);
  const slabPBR = createConcreteSlabPBR(1, 1);
  const gravelTex = createCrushedGravelTexture();

  const groundOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(36, 36, 0.3, 56),
    new THREE.MeshStandardMaterial({ color: '#9eb386', roughness: 0.96 })
  );
  groundOuter.position.y = -0.18;
  groundOuter.receiveShadow = true;
  scene.add(groundOuter);

  const plotLawn = new THREE.Mesh(
    new THREE.BoxGeometry(21, 0.08, 21),
    new THREE.MeshStandardMaterial({
      map: grassPBR.map,
      bumpMap: grassPBR.bumpMap,
      bumpScale: 0.045,
      roughnessMap: grassPBR.roughnessMap,
      roughness: 0.94,
    })
  );
  plotLawn.position.y = -0.02;
  plotLawn.receiveShadow = true;
  scene.add(plotLawn);
  scene.add(createInstancedLawnTufts({ includeFrontDrive: false }));

  // Subtelna linia granicy działki
  const F = 10.5;
  const borderMat = new THREE.MeshStandardMaterial({ color: '#a8a29e', roughness: 0.9 });
  [
    [21.14, 0.05, 0.14, 0, 0.025, -F],
    [21.14, 0.05, 0.14, 0, 0.025, F],
    [0.14, 0.05, 21.14, -F, 0.025, 0],
    [0.14, 0.05, 21.14, F, 0.025, 0],
  ].forEach(([bw, bh, bd, bx, by, bz]) => {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), borderMat);
    edge.position.set(bx, by, bz);
    edge.receiveShadow = true;
    scene.add(edge);
  });

  // Otoczenie — zróżnicowany realistyczny drzewostan (klony, białe brzozy wielopniowe, sosny) jak w Ofercie
  [
    [-8.6, 0, -8.3, 1.08, 'broadleaf', 1],
    [-6.6, 0, -9.2, 0.96, 'birch', 2],
    [8.6, 0, -8.2, 1.04, 'broadleaf', 3],
    [6.5, 0, -9.1, 0.92, 'birch', 4],
    [9.1, 0, -4.4, 0.9, 'pine', 5],
    [8.7, 0, 7.8, 0.96, 'birch', 6],
    [-8.8, 0, 7.2, 0.98, 'broadleaf', 7],
    [-9.1, 0, -3.8, 0.88, 'pine', 8],
  ].forEach(([x, y, z, s, variant, seed]) => {
    const t = createMinimalTree(s, variant, seed);
    t.position.set(x, y, z);
    t.rotation.y = seed * 0.9;
    scene.add(t);
  });

  const dropIn = new DropInManager();

  // ================= ETAP 0: Grunt i pozwolenia (wytyczenie i podbudowa z kruszywa) =================
  const stage0Group = new THREE.Group();
  const gravelBed = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.05, 8.4),
    new THREE.MeshStandardMaterial({ map: gravelTex, bumpMap: gravelTex, bumpScale: 0.025, roughness: 0.94 })
  );
  gravelBed.position.y = 0.035;
  gravelBed.receiveShadow = true;
  stage0Group.add(gravelBed);

  // Paliki geodezyjne + sznurek wytyczenia 10 × 7 m + pryzma ziemi (ukrywane po postawieniu elewacji)
  const earthworkGroup = new THREE.Group();
  const stakeMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.6 });
  [
    [-5.3, -3.8],
    [5.3, -3.8],
    [5.3, 3.8],
    [-5.3, 3.8],
  ].forEach(([x, z]) => {
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.9, 8), stakeMat);
    stake.position.set(x, 0.45, z);
    stake.castShadow = true;
    earthworkGroup.add(stake);
  });

  const linePoints = [
    new THREE.Vector3(-5.3, 0.72, -3.8),
    new THREE.Vector3(5.3, 0.72, -3.8),
    new THREE.Vector3(5.3, 0.72, 3.8),
    new THREE.Vector3(-5.3, 0.72, 3.8),
    new THREE.Vector3(-5.3, 0.72, -3.8),
  ];
  const boundaryLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(linePoints),
    new THREE.LineBasicMaterial({ color: '#f97316' })
  );
  earthworkGroup.add(boundaryLine);

  const soilPile = new THREE.Mesh(
    new THREE.ConeGeometry(1.35, 0.8, 12),
    new THREE.MeshStandardMaterial({ color: '#8c6d53', roughness: 0.95 })
  );
  soilPile.position.set(7.6, 0.4, -2.5);
  soilPile.scale.set(1.2, 1, 0.9);
  soilPile.castShadow = true;
  soilPile.receiveShadow = true;
  earthworkGroup.add(soilPile);
  stage0Group.add(earthworkGroup);
  scene.add(stage0Group);

  // ================= WSPÓLNY MODEL DOMU 70 m² (TA SAMA BRYŁA I WNĘTRZE CO W OFERCIE, Z DREWNIANĄ ELEWACJĄ NA STARCIE!) =================
  const house = createHouseAssembly(slabPBR);
  house.applyConfig({ ...DEFAULT_CONFIG, facade: 'larch' }, null);
  scene.add(house.houseRoot);

  // Przygotuj listę elementów wnętrza do płynnego, sekwencyjnego pojawiania się w Etapie 6 (z zachowaniem oryginalnych skal!)
  const interiorRevealItems = [];
  const registerSlotReveal = (slotGroup, startDelay, durationSpan, dropHeight = 0.85) => {
    const kids = slotGroup.children;
    const n = Math.max(1, kids.length);
    kids.forEach((child, idx) => {
      const delay = startDelay + (n > 1 ? (idx / (n - 1)) * durationSpan : 0);
      interiorRevealItems.push({
        obj: child,
        origY: child.position.y,
        origScale: child.scale.clone(),
        delay,
        animDur: 0.42,
        dropHeight,
      });
    });
  };
  registerSlotReveal(house.slots.floor, 0.6, 0.04, 0.45);
  registerSlotReveal(house.slots.layout, 0.9, 1.1, 0.95);
  registerSlotReveal(house.slots.kitchen, 1.9, 0.75, 0.9);
  registerSlotReveal(house.slots.bathroom, 2.55, 0.65, 0.9);

  // Przepusty mediów na etapie fundamentów (widoczne na etapie 1–3, chowane po zabudowie wnętrza)
  const utilityStubs = new THREE.Group();
  [
    [-3.6, 2.2, '#ef4444', 0.055],
    [-3.35, 2.2, '#3b82f6', 0.055],
    [-3.05, 2.2, '#f97316', 0.085],
  ].forEach(([px, pz, col, r]) => {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, 0.9, 12),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
    );
    pipe.position.set(px, 0.65, pz);
    pipe.castShadow = true;
    utilityStubs.add(pipe);
  });
  utilityStubs.visible = false;
  scene.add(utilityStubs);

  // ================= ETAP 2: Dostawa 2 kontenerów 40' HC =================
  const stage2Group = new THREE.Group();
  const stagingPad = new THREE.Mesh(
    new THREE.BoxGeometry(10.2, 0.05, 5.4),
    new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 0.94 })
  );
  stagingPad.position.set(-1.0, 0.035, 7.2);
  stagingPad.receiveShadow = true;
  stage2Group.add(stagingPad);

  const contTex1 = createContainerTexture('#1e3a5f', '#f59e0b', 'CONT 1/2 • STAL LGS');
  const contTex2 = createContainerTexture('#9a3412', '#fbbf24', 'CONT 2/2 • PANELE + OKNA');

  const cont1 = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 1.8, 1.85),
    new THREE.MeshStandardMaterial({ map: contTex1, roughness: 0.55, metalness: 0.35 })
  );
  cont1.position.set(-3.2, 0.96, 7.3);
  cont1.castShadow = true;
  cont1.receiveShadow = true;
  stage2Group.add(cont1);

  const cont2 = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 1.8, 1.85),
    new THREE.MeshStandardMaterial({ map: contTex2, roughness: 0.55, metalness: 0.35 })
  );
  cont2.position.set(1.9, 0.96, 7.3);
  cont2.castShadow = true;
  cont2.receiveShadow = true;
  stage2Group.add(cont2);

  const steelBundleMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.78, roughness: 0.25 });
  for (let i = 0; i < 3; i++) {
    const bundle = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.28, 0.65), steelBundleMat);
    bundle.position.set(-3.2 + i * 0.15, 0.2 + i * 0.3, 4.9);
    bundle.castShadow = true;
    stage2Group.add(bundle);
  }
  stage2Group.visible = false;
  scene.add(stage2Group);

  // ================= ETAP 3: Szkielet stalowy LGS 70 m² (10 × 7 m, pod DACH JEDNOSPADOWY z Oferty!) =================
  const stage3Group = new THREE.Group();
  const lgsMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.82, roughness: 0.24 });

  const W = 10.0;
  const D = 7.0;
  const H = 2.95;
  const baseY = 0.42;

  const colGeo = new THREE.BoxGeometry(0.12, H, 0.12);
  for (let i = 0; i <= 6; i++) {
    const x = -W / 2 + (W / 6) * i;
    const cFront = new THREE.Mesh(colGeo, lgsMat);
    cFront.position.set(x, baseY + H / 2, D / 2);
    cFront.castShadow = true;
    stage3Group.add(cFront);

    const cBack = new THREE.Mesh(colGeo, lgsMat);
    cBack.position.set(x, baseY + H / 2, -D / 2);
    cBack.castShadow = true;
    stage3Group.add(cBack);
  }
  for (let j = 1; j <= 3; j++) {
    const z = -D / 2 + (D / 4) * j;
    const cLeft = new THREE.Mesh(colGeo, lgsMat);
    cLeft.position.set(-W / 2, baseY + H / 2, z);
    cLeft.castShadow = true;
    stage3Group.add(cLeft);

    const cRight = new THREE.Mesh(colGeo, lgsMat);
    cRight.position.set(W / 2, baseY + H / 2, z);
    cRight.castShadow = true;
    stage3Group.add(cRight);
  }

  const longBeamGeo = new THREE.BoxGeometry(W + 0.12, 0.14, 0.14);
  const shortBeamGeo = new THREE.BoxGeometry(0.14, 0.14, D + 0.12);
  [baseY + 0.07, baseY + H].forEach((y) => {
    [-D / 2, D / 2].forEach((z) => {
      const b = new THREE.Mesh(longBeamGeo, lgsMat);
      b.position.set(0, y, z);
      b.castShadow = true;
      stage3Group.add(b);
    });
    [-W / 2, W / 2].forEach((x) => {
      const b = new THREE.Mesh(shortBeamGeo, lgsMat);
      b.position.set(x, y, 0);
      b.castShadow = true;
      stage3Group.add(b);
    });
  });

  // Wiązary stalowe pod dach jednospadowy (wyżej od ogrodu Z = -3.5, spadek ku frontowi Z = +3.5 — dokładnie jak w Ofercie!)
  const frontH = 0.15;
  const backH = 1.15;
  const shedLen = Math.hypot(D, backH - frontH);
  const shedAngle = Math.atan2(backH - frontH, D);
  const shedRafterGeo = new THREE.BoxGeometry(0.1, 0.12, shedLen);

  for (let i = 0; i <= 5; i++) {
    const x = -W / 2 + (W / 5) * i;
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, D), lgsMat);
    tie.position.set(x, baseY + H, 0);
    stage3Group.add(tie);

    const rafter = new THREE.Mesh(shedRafterGeo, lgsMat);
    rafter.position.set(x, baseY + H + (frontH + backH) / 2, 0);
    rafter.rotation.x = shedAngle;
    rafter.castShadow = true;
    stage3Group.add(rafter);

    // Słupki kratownicy wiązara
    [-3.4, -1.7, 0, 1.7].forEach((sz) => {
      const tFrac = (D / 2 - sz) / D;
      const postH = frontH + (backH - frontH) * tFrac;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, postH, 0.07), lgsMat);
      post.position.set(x, baseY + H + postH / 2, sz);
      stage3Group.add(post);
    });
  }
  // Płatew tylna i przednia
  const highBeam = new THREE.Mesh(new THREE.BoxGeometry(W + 0.12, 0.12, 0.12), lgsMat);
  highBeam.position.set(0, baseY + H + backH, -D / 2);
  const lowBeam = new THREE.Mesh(new THREE.BoxGeometry(W + 0.12, 0.12, 0.12), lgsMat);
  lowBeam.position.set(0, baseY + H + frontH, D / 2);
  stage3Group.add(highBeam, lowBeam);

  stage3Group.visible = false;
  scene.add(stage3Group);

  // ================= GOTOWE OTOCZENIE DZIAŁKI (PŁYTY, RABATA, PICKUP — JAK W OFERCIE!) =================
  const finishedYard = createFinishedYardGroup(slabPBR);
  finishedYard.visible = false;
  scene.add(finishedYard);

  // Docelowe pozycje kamery dla każdego z 6 etapów
  const STAGE_CAMERAS = [
    { pos: new THREE.Vector3(12.5, 9.5, 13.5), target: new THREE.Vector3(0, 0.5, 0) },
    { pos: new THREE.Vector3(11.5, 8.2, 12.2), target: new THREE.Vector3(0, 0.7, 0) },
    { pos: new THREE.Vector3(10.5, 7.5, 16.5), target: new THREE.Vector3(-0.5, 1.2, 3.5) },
    { pos: new THREE.Vector3(13.0, 8.2, 13.2), target: new THREE.Vector3(0, 2.0, 0.2) },
    { pos: new THREE.Vector3(14.2, 8.5, 16.2), target: new THREE.Vector3(-0.4, 1.4, 2.2) },
    { pos: new THREE.Vector3(0.0, 14.4, 8.0), target: new THREE.Vector3(0, 0.8, 0.2) },
  ];

  let currentStage = -1;
  let desiredPos = STAGE_CAMERAS[0].pos.clone();
  let desiredTarget = STAGE_CAMERAS[0].target.clone();
  let cameraMoving = true;
  let targetRoofLift = 0;
  let stage5Clock = 0;
  let yardRevealedInStage5 = false;

  function resetInteriorItems(visibleFlag) {
    for (const item of interiorRevealItems) {
      item.obj.position.y = item.origY;
      item.obj.scale.copy(item.origScale);
      item.obj.visible = visibleFlag;
    }
  }

  function setStage(stageIndex) {
    const prev = currentStage;
    currentStage = stageIndex;

    const { slots } = house;

    stage0Group.visible = true;
    earthworkGroup.visible = stageIndex < 4;
    slots.foundation.visible = stageIndex >= 1;
    utilityStubs.visible = stageIndex >= 1 && stageIndex < 4;
    // W Etapie 5 (Elewacja) kontenery nadal stoją na placu! W Etapie 6 płynnie znikają w pierwszych 0.65 s.
    stage2Group.visible = stageIndex >= 2 && stageIndex <= 5;
    if (stageIndex <= 4) {
      stage2Group.scale.set(1, 1, 1);
      stage2Group.position.y = 0;
    }
    stage3Group.visible = stageIndex === 3;

    // Etap 5 (Elewacja drewniana + kontenery) i Etap 6 (otwarcie domu, pusty środek → stopniowe wypełnianie meblami!)
    const showExterior = stageIndex >= 4;
    slots.shell.visible = showExterior;
    slots.windows.visible = showExterior;
    slots.terrace.visible = showExterior;
    slots.roof.visible = showExterior;

    const showInterior = stageIndex >= 5;
    slots.floor.visible = showInterior;
    slots.layout.visible = showInterior;
    slots.kitchen.visible = showInterior;
    slots.bathroom.visible = showInterior;

    if (stageIndex < 5) {
      finishedYard.visible = false;
      finishedYard.scale.set(1, 1, 1);
      resetInteriorItems(false);
      yardRevealedInStage5 = false;
    } else {
      // Start choreografii Etapu 6: najpierw dom się otwiera i jest PUSTY, kontenery znikają, potem pojawia się wnętrze i ogród!
      stage5Clock = 0;
      yardRevealedInStage5 = false;
      finishedYard.visible = false;
      resetInteriorItems(false);
    }

    // W Etapie 6 (Wykończenie wewnątrz) dach płynnie unosi się do góry, odsłaniając najpierw pusty dom!
    targetRoofLift = stageIndex >= 5 ? 5.2 : 0;

    if (stageIndex === 1 && prev < 1) dropIn.trigger(slots.foundation, 0, 1.0, 0.5);
    if (stageIndex === 2 && prev < 2) dropIn.trigger(stage2Group, 0, 1.8, 0.6);
    if (stageIndex === 3 && prev < 3) dropIn.trigger(stage3Group, 0, 1.5, 0.6);
    if (stageIndex === 4 && prev < 4) {
      dropIn.trigger(slots.shell, 0, 1.1, 0.55);
      dropIn.trigger(slots.windows, 0, 1.25, 0.58);
      dropIn.trigger(slots.roof, 0, 1.5, 0.62);
    }

    const camPreset = STAGE_CAMERAS[stageIndex] || STAGE_CAMERAS[0];
    desiredPos = camPreset.pos.clone();
    desiredTarget = camPreset.target.clone();
    userDragging = false;
    cameraMoving = true;
  }

  setStage(0);

  function handleResize() {
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 400;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  handleResize();
  const ro = new ResizeObserver(handleResize);
  ro.observe(container);

  let rafId = 0;
  let lastTime = performance.now();
  let isActive = true;

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    if (!isActive) return;

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    dropIn.update(dt);

    // Płynne podnoszenie dachu w Etapie 6 (Wykończenie wewnątrz)
    house.slots.roofPivot.position.y +=
      (targetRoofLift - house.slots.roofPivot.position.y) * (1 - Math.exp(-5.2 * dt));
    house.slots.roofPivot.visible = currentStage >= 4 && house.slots.roofPivot.position.y < 4.5;

    // Choreografia Etapu 6: kontenery płynnie znikają → dom otwiera się pusty → powoli pojawiają się elementy wnętrza i ogród!
    if (currentStage === 5) {
      stage5Clock += dt;

      // 1. Płynne znikanie kontenerów (0.0s → 0.65s)
      if (stage5Clock < 0.65) {
        const k = stage5Clock / 0.65;
        const ease = 1 - k * k;
        stage2Group.visible = true;
        stage2Group.scale.setScalar(Math.max(0.001, ease));
        stage2Group.position.y = k * 0.6;
      } else {
        stage2Group.visible = false;
      }

      // 2. Płynne pojawienie się gotowego podjazdu, ogrodu z kamieniami i pickupa (od 0.72s)
      if (stage5Clock >= 0.72 && !yardRevealedInStage5) {
        yardRevealedInStage5 = true;
        finishedYard.visible = true;
        dropIn.trigger(finishedYard, 0, 0.65, 0.55);
      }

      // 3. Stopniowe wypełnianie pustego wnętrza przedmiotami (podłoga → ścianki i drzwi → salon → kuchnia → sypialnie → łazienka)
      for (const item of interiorRevealItems) {
        if (stage5Clock < item.delay) {
          item.obj.visible = false;
        } else {
          item.obj.visible = true;
          const p = Math.min(1, (stage5Clock - item.delay) / item.animDur);
          if (p < 1) {
            const c1 = 1.1;
            const c3 = c1 + 1;
            const eased = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
            item.obj.position.y = item.origY + item.dropHeight * (1 - eased);
            const s = 0.84 + 0.16 * Math.min(1, p * 1.4);
            item.obj.scale.copy(item.origScale).multiplyScalar(s);
          } else {
            item.obj.position.y = item.origY;
            item.obj.scale.copy(item.origScale);
          }
        }
      }
    }

    if (cameraMoving && !userDragging) {
      camera.position.lerp(desiredPos, 1 - Math.exp(-3.2 * dt));
      controls.target.lerp(desiredTarget, 1 - Math.exp(-3.5 * dt));
      if (camera.position.distanceTo(desiredPos) < 0.05) {
        cameraMoving = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(animate);

  return {
    setStage,
    setActive(flag) {
      isActive = flag;
      if (flag) handleResize();
    },
    dispose() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
