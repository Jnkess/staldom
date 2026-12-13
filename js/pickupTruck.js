import * as THREE from 'three';

/**
 * Unbranded off-road Crew-Cab Pickup 3D (Desert Sand + Matte Black trim, bez jakichkolwiek logo).
 * Skala realistyczna: dł. ~5.1 m, szer. ~1.96 m, wys. ~1.90 m.
 * Przód skierowany w +Z (ku ulicy), paka w -Z (ku domowi).
 */
export function createOffroadPickup() {
  const truck = new THREE.Group();

  // Materiały: sportowa czerwień + matowa czerń + ciemnoszare przyciemniane szyby
  const sandPaint = new THREE.MeshPhysicalMaterial({
    color: '#c81e1e',
    roughness: 0.28,
    metalness: 0.22,
    clearcoat: 0.75,
    clearcoatRoughness: 0.16,
  });

  const matteBlack = new THREE.MeshStandardMaterial({
    color: '#191b1f',
    roughness: 0.74,
    metalness: 0.2,
  });

  const darkMetal = new THREE.MeshStandardMaterial({
    color: '#272a30',
    roughness: 0.52,
    metalness: 0.55,
  });

  const skidAluminum = new THREE.MeshStandardMaterial({
    color: '#9ca3af',
    roughness: 0.45,
    metalness: 0.65,
  });

  const tintedGlass = new THREE.MeshPhysicalMaterial({
    color: '#27272a',
    emissive: '#111113',
    emissiveIntensity: 0.22,
    roughness: 0.08,
    metalness: 0.65,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  const tireRubber = new THREE.MeshStandardMaterial({
    color: '#151618',
    roughness: 0.92,
  });

  const ledWhite = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#f8fafc',
    emissiveIntensity: 1.25,
    roughness: 0.1,
  });

  const tailRed = new THREE.MeshStandardMaterial({
    color: '#dc2626',
    emissive: '#b91c1c',
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });

  // ================= 1. PODWOZIE, ZAWIESZENIE I PROGI =================
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.22, 4.15), matteBlack);
  chassis.position.set(0, 0.48, 0.05);
  chassis.castShadow = true;
  truck.add(chassis);

  // Mosty napędowe (przód i tył)
  [1.52, -1.42].forEach((az) => {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.75, 10), darkMetal);
    axle.rotation.z = Math.PI / 2;
    axle.position.set(0, 0.44, az);
    truck.add(axle);
  });

  // Osłona podwozia (aluminiowa płyta z przodu)
  const skidPlate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.72), skidAluminum);
  skidPlate.position.set(0, 0.42, 2.15);
  skidPlate.rotation.x = -0.45;
  truck.add(skidPlate);

  // Boczne progi off-road (rock sliders)
  [-0.95, 0.95].forEach((sx) => {
    const slider = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 1.98), matteBlack);
    slider.position.set(sx, 0.5, 0.06);
    slider.castShadow = true;
    truck.add(slider);
  });

  // ================= 2. 4 DUŻE KOŁA TERENOWE Z PIERŚCIENIEM BEADLOCK =================
  const wheelPositions = [
    [-0.92, 1.52],
    [0.92, 1.52],
    [-0.92, -1.42],
    [0.92, -1.42],
  ];

  wheelPositions.forEach(([wx, wz]) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, 0.44, wz);
    const side = wx > 0 ? 1 : -1;

    // Szeroka opona AT (średnica 88 cm)
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.31, 28), tireRubber);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wGroup.add(tire);

    // Czarna felga terenowa
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.325, 20), matteBlack);
    rim.rotation.z = Math.PI / 2;
    wGroup.add(rim);

    // Charakterystyczny piaskowy pierścień beadlock (jak na zdjęciu!)
    const beadlock = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.028, 8, 22), sandPaint);
    beadlock.rotation.y = Math.PI / 2;
    beadlock.position.x = side * 0.16;
    wGroup.add(beadlock);

    // Piasta centralna
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 12), darkMetal);
    hub.rotation.z = Math.PI / 2;
    wGroup.add(hub);

    truck.add(wGroup);

    // Czarne poszerzenia nadkoli (fender flares)
    const flare = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.065, 8, 20, Math.PI), matteBlack);
    flare.rotation.y = Math.PI / 2;
    flare.position.set(wx + side * 0.01, 0.56, wz);
    flare.castShadow = true;
    truck.add(flare);
  });

  // ================= 3. NADWOZIE: MASKA, DRZWI I OTWARTA PAKA =================
  // Przód (maska + przednie błotniki)
  const noseBody = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.58, 1.56), sandPaint);
  noseBody.position.set(0, 0.9, 1.66);
  noseBody.castShadow = true;
  noseBody.receiveShadow = true;
  truck.add(noseBody);

  // Lekko opadająca góra maski
  const hoodTop = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.09, 1.48), sandPaint);
  hoodTop.position.set(0, 1.2, 1.62);
  hoodTop.rotation.x = 0.05;
  hoodTop.castShadow = true;
  truck.add(hoodTop);

  // Czarny sportowy pas / przetłoczenie na środku maski (jak na zdjęciu)
  const hoodDecal = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.035, 1.18), matteBlack);
  hoodDecal.position.set(0, 1.245, 1.56);
  hoodDecal.rotation.x = 0.05;
  truck.add(hoodDecal);

  // Środkowa część nadwozia (4 drzwi Crew Cab)
  const midBody = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.62, 1.72), sandPaint);
  midBody.position.set(0, 0.91, 0.04);
  midBody.castShadow = true;
  midBody.receiveShadow = true;
  truck.add(midBody);

  // Klamki drzwi (4 sztuki)
  [-0.93, 0.93].forEach((dx) => {
    [0.24, -0.5].forEach((dz) => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.16), matteBlack);
      handle.position.set(dx, 1.07, dz);
      truck.add(handle);
    });
  });

  // Otwarta paka ładunkowa (boki piaskowe + czarna wanna w środku)
  const bedSideL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 1.66), sandPaint);
  bedSideL.position.set(-0.83, 0.91, -1.65);
  bedSideL.castShadow = true;
  bedSideL.receiveShadow = true;

  const bedSideR = bedSideL.clone();
  bedSideR.position.x = 0.83;

  const tailgate = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.62, 0.14), sandPaint);
  tailgate.position.set(0, 0.91, -2.41);
  tailgate.castShadow = true;

  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.1, 1.58), matteBlack);
  bedFloor.position.set(0, 0.66, -1.62);
  bedFloor.receiveShadow = true;

  // Czarne nakładki górne burt paki
  const railCapL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.04, 1.66), matteBlack);
  railCapL.position.set(-0.83, 1.23, -1.65);
  const railCapR = railCapL.clone();
  railCapR.position.x = 0.83;
  const tailCap = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.04, 0.15), matteBlack);
  tailCap.position.set(0, 1.23, -2.41);

  truck.add(bedSideL, bedSideR, tailgate, bedFloor, railCapL, railCapR, tailCap);

  // ================= 4. KABINA CREW CAB + REALISTYCZNE SZYBY =================
  // Profil boczny kabiny (piaskowa struktura słupków i dachu)
  const cabShape = new THREE.Shape();
  cabShape.moveTo(-0.78, 1.2);
  cabShape.lineTo(0.96, 1.2);
  cabShape.lineTo(0.5, 1.8);
  cabShape.lineTo(-0.72, 1.8);
  cabShape.closePath();

  const cabGeo = new THREE.ExtrudeGeometry(cabShape, {
    depth: 1.58,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  cabGeo.translate(0, 0, -0.79);
  cabGeo.rotateY(-Math.PI / 2);
  const cabMesh = new THREE.Mesh(cabGeo, sandPaint);
  cabMesh.castShadow = true;
  cabMesh.receiveShadow = true;
  truck.add(cabMesh);

  // Przednia szyba (pochylona zgodnie ze słupkiem A)
  const wsAngle = Math.atan2(0.96 - 0.5, 1.8 - 1.2);
  const wsLen = Math.hypot(0.96 - 0.5, 1.8 - 1.2);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.44, wsLen - 0.12, 0.04), tintedGlass);
  windshield.position.set(0, 1.525, 0.775);
  windshield.rotation.x = -wsAngle;
  truck.add(windshield);

  // Tylna szyba kabiny
  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.44, 0.05), tintedGlass);
  rearGlass.position.set(0, 1.51, -0.79);
  truck.add(rearGlass);

  // Boczne szyby (przednie i tylne drzwi wyraźnie rozdzielone czarnym słupkiem B)
  [-0.855, 0.855].forEach((gx) => {
    const frontWinShape = new THREE.Shape();
    frontWinShape.moveTo(0.06, 1.26);
    frontWinShape.lineTo(0.84, 1.26);
    frontWinShape.lineTo(0.46, 1.73);
    frontWinShape.lineTo(0.06, 1.73);
    frontWinShape.closePath();

    const frontWinGeo = new THREE.ExtrudeGeometry(frontWinShape, { depth: 0.03, bevelEnabled: false });
    frontWinGeo.translate(0, 0, -0.015);
    frontWinGeo.rotateY(-Math.PI / 2);
    const frontWin = new THREE.Mesh(frontWinGeo, tintedGlass);
    frontWin.position.x = gx;

    const rearWin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.47, 0.66), tintedGlass);
    rearWin.position.set(gx, 1.495, -0.34);

    // Czarny słupek B między drzwiami
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.48, 0.1), matteBlack);
    bPillar.position.set(gx, 1.495, 0.02);

    truck.add(frontWin, rearWin, bPillar);
  });

  // Czarne lusterka boczne
  [-1.02, 1.02].forEach((mx) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.08), matteBlack);
    arm.position.set(mx * 0.93, 1.26, 0.64);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.12), matteBlack);
    housing.position.set(mx, 1.29, 0.62);
    housing.castShadow = true;
    truck.add(arm, housing);
  });

  // ================= 5. PAŁĄK SPORTOWY NA PACE + GÓRNA LISTWA LED =================
  const rollGroup = new THREE.Group();
  [-0.78, 0.78].forEach((rx) => {
    // Pionowy słupek za kabiną
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.66, 0.16), matteBlack);
    upright.position.set(rx, 1.54, -0.9);
    upright.castShadow = true;

    // Skośny wspornik opadający z góry pałąka na burtę paki (charakterystyczny sail-bar)
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 1.08), matteBlack);
    brace.position.set(rx, 1.545, -1.36);
    brace.rotation.x = -0.57;
    brace.castShadow = true;

    // Dolna szyna wzdłuż paki
    const baseRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 1.1), matteBlack);
    baseRail.position.set(rx, 1.25, -1.45);

    rollGroup.add(upright, brace, baseRail);
  });

  // Poprzeczka nad dachem kabiny
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.08, 0.1), matteBlack);
  topBar.position.set(0, 1.86, -0.9);
  topBar.castShadow = true;
  rollGroup.add(topBar);

  // Długa listwa LED na pałąku (jak na zdjęciu!)
  const roofLightHousing = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.09, 0.1), matteBlack);
  roofLightHousing.position.set(0, 1.91, -0.86);
  const roofLightLens = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.055, 0.03), ledWhite);
  roofLightLens.position.set(0, 1.91, -0.805);
  rollGroup.add(roofLightHousing, roofLightLens);
  truck.add(rollGroup);

  // ================= 6. PRZÓD BEZ LOGO: GRILL, SMUKŁE LAMPY I ORUROWANIE =================
  // Matowy czarny grill (czysty, bez żadnego znaczka marki)
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.42, 0.08), matteBlack);
  grille.position.set(0, 0.9, 2.43);
  truck.add(grille);

  // Poziome żebra grilla
  [0.78, 0.89, 1.0].forEach((gy) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.035, 0.1), darkMetal);
    bar.position.set(0, gy, 2.44);
    truck.add(bar);
  });

  // Smukłe reflektory LED po bokach grilla (wtopione równo w linię przodu)
  [-0.74, 0.74].forEach((lx) => {
    const side = lx > 0 ? 1 : -1;
    // Przyciemniona obudowa lampy
    const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.16), matteBlack);
    lampBox.position.set(lx, 1.04, 2.4);
    // Ostry górny pasek LED + główny moduł światła
    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.04), ledWhite);
    drl.position.set(lx, 1.085, 2.47);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.04), ledWhite);
    beam.position.set(lx - side * 0.03, 1.025, 2.47);
    // Boczne zawinięcie lampy na błotnik
    const sideCorner = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.16), ledWhite);
    sideCorner.position.set(side * 0.915, 1.05, 2.34);
    truck.add(lampBox, drl, beam, sideCorner);
  });

  // Czarny terenowy zderzak przedni + zakrzywione orurowanie (bull bar) + 2 halogeny LED
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 0.22), matteBlack);
  frontBumper.position.set(0, 0.58, 2.48);
  frontBumper.castShadow = true;
  truck.add(frontBumper);

  // Orurowanie przednie (Safari / Bull Bar — dokładnie jak na zdjęciu)
  const bullArch = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.042, 10, 22, Math.PI), matteBlack);
  bullArch.position.set(0, 0.62, 2.61);
  bullArch.castShadow = true;
  truck.add(bullArch);

  [-0.42, 0.42].forEach((bx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.16, 10), matteBlack);
    leg.position.set(bx, 0.55, 2.61);
    truck.add(leg);
  });

  const bullCross = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.84, 10), matteBlack);
  bullCross.rotation.z = Math.PI / 2;
  bullCross.position.set(0, 0.62, 2.61);
  truck.add(bullCross);

  // Dwa małe kwadratowe światła LED w dolnym zderzaku pod orurowaniem
  [-0.28, 0.28].forEach((fx) => {
    const fogHousing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.08), matteBlack);
    fogHousing.position.set(fx, 0.56, 2.6);
    const fogLens = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.03), ledWhite);
    fogLens.position.set(fx, 0.56, 2.635);
    truck.add(fogHousing, fogLens);
  });

  // ================= 7. TYŁ: ZDERZAK I PIONOWE LAMPY TYLNE =================
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 0.2), matteBlack);
  rearBumper.position.set(0, 0.58, -2.48);
  rearBumper.castShadow = true;
  truck.add(rearBumper);

  [-0.86, 0.86].forEach((rx) => {
    const tailBezel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.09), matteBlack);
    tailBezel.position.set(rx, 0.95, -2.455);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.05), tailRed);
    tail.position.set(rx, 0.95, -2.485);
    truck.add(tailBezel, tail);
  });

  return truck;
}
