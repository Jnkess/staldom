import * as THREE from 'three';

/**
 * Proceduralny generator tekstur PBR wysokiej rozdzielczości (1024×1024)
 * z mapami koloru (map), wypukłości (bumpMap) i chropowatości (roughnessMap).
 * Zapewnia realistyczne materiały architektoniczne bez ciężkich zewnętrznych plików.
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. BLACHA NA RĄBEK STOJĄCY (PBR: map + bumpMap + roughnessMap)
 * Realistyczny antracyt z mikronierównościami (mikrofala), rąbkami 3D i satynowym połyskiem.
 */
export function createStandingSeamPBR(baseColor = '#2b323c', seamColor = '#14181f', repeatX = 3.5, repeatY = 1) {
  const S = 1024;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  cColor.width = cBump.width = cRough.width = S;
  cColor.height = cBump.height = cRough.height = S;

  const ctx = cColor.getContext('2d');
  const bCtx = cBump.getContext('2d');
  const rCtx = cRough.getContext('2d');
  const rand = mulberry32(1042);

  // Bazowe wypełnienie
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, S, S);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, S, S);
  rCtx.fillStyle = '#8e8e8e'; // ~0.55 bazowy satynowy mat
  rCtx.fillRect(0, 0, S, S);

  const panelCount = 8;
  const panelW = S / panelCount;

  for (let p = 0; p < panelCount; p++) {
    const x0 = p * panelW;

    // Delikatne cieniowanie arkusza blachy (naturalne naprężenie metalu między rąbkami)
    const panGrad = ctx.createLinearGradient(x0, 0, x0 + panelW, 0);
    panGrad.addColorStop(0, 'rgba(0,0,0,0.22)');
    panGrad.addColorStop(0.08, 'rgba(255,255,255,0.06)');
    panGrad.addColorStop(0.32, 'rgba(255,255,255,0.01)');
    panGrad.addColorStop(0.55, 'rgba(0,0,0,0.04)');
    panGrad.addColorStop(0.82, 'rgba(255,255,255,0.03)');
    panGrad.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = panGrad;
    ctx.fillRect(x0, 0, panelW, S);

    // 2 dyskretne przetłoczenia usztywniające w środku panelu (mikro-profilowanie blachy na rąbek)
    [0.34, 0.66].forEach((frac) => {
      const rx = x0 + panelW * frac;
      ctx.fillStyle = 'rgba(0,0,0,0.11)';
      ctx.fillRect(rx - 3, 0, 3, S);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(rx, 0, 2, S);
      bCtx.fillStyle = '#555555';
      bCtx.fillRect(rx - 2, 0, 4, S);
    });

    // Rąbek stojący 3D (wyraźny wypukły profil + ostry cień + połysk krawędzi)
    ctx.fillStyle = seamColor;
    ctx.fillRect(x0, 0, 10, S);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(x0 + 10, 0, 4, S);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(x0 + 14, 0, 7, S);

    // Wypukłość rąbka w bumpMap
    const bumpGrad = bCtx.createLinearGradient(x0, 0, x0 + 18, 0);
    bumpGrad.addColorStop(0, '#383838');
    bumpGrad.addColorStop(0.25, '#ffffff');
    bumpGrad.addColorStop(0.6, '#e0e0e0');
    bumpGrad.addColorStop(1, '#444444');
    bCtx.fillStyle = bumpGrad;
    bCtx.fillRect(x0, 0, 18, S);

    // Nieco gładszy metal na zagięciach rąbka
    rCtx.fillStyle = '#5c5c5c';
    rCtx.fillRect(x0 + 2, 0, 11, S);
  }

  // Drobne szczotkowane mikro-ziarno powłoki proszkowej (matowy purmat)
  for (let i = 0; i < 6000; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const bright = rand() > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(x, y, 2, 6);
    rCtx.fillStyle = bright ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
    rCtx.fillRect(x, y, 2, 6);
  }

  return {
    map: finalizeTexture(cColor, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX, repeatY, srgb: false }),
    roughnessMap: finalizeTexture(cRough, { repeatX, repeatY, srgb: false }),
  };
}

export function createStandingSeamTexture(baseColor = '#2f3742', seamColor = '#1e242c') {
  return createStandingSeamPBR(baseColor, seamColor).map;
}

/**
 * 2. DREWNO ELEWACYJNE / TARASOWE — MODRZEW SYBERYJSKI (PBR: map + bumpMap + roughnessMap)
 * Organiczne słoje, naturalne różnice odcieni desek, sęki i głębokie szczeliny wentylacyjne.
 */
export function createWoodSlatPBR(vertical = true, repeatX = 3, repeatY = 2) {
  const S = 1024;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  cColor.width = cBump.width = cRough.width = S;
  cColor.height = cBump.height = cRough.height = S;

  const ctx = cColor.getContext('2d');
  const bCtx = cBump.getContext('2d');
  const rCtx = cRough.getContext('2d');
  const rand = mulberry32(vertical ? 2088 : 3099);

  const tones = ['#b9814c', '#a86e39', '#c48d57', '#9c6433', '#b37b46', '#c9945f', '#a16937'];
  const plankCount = 16;
  const plankSize = S / plankCount;

  // Rysujemy zawsze w orientacji pionowej, a dla poziomych obracamy kontekst
  const drawAll = () => {
    for (let i = 0; i < plankCount; i++) {
      const x0 = i * plankSize;
      const baseTone = tones[(i + Math.floor(rand() * 3)) % tones.length];

      // Delikatny gradient 3D fazowanej deski (efekt zaokrąglonej krawędzi)
      ctx.fillStyle = baseTone;
      ctx.fillRect(x0, 0, plankSize, S);
      const bevelGrad = ctx.createLinearGradient(x0, 0, x0 + plankSize, 0);
      bevelGrad.addColorStop(0, 'rgba(35,18,5,0.42)');
      bevelGrad.addColorStop(0.1, 'rgba(255,235,205,0.12)');
      bevelGrad.addColorStop(0.5, 'rgba(0,0,0,0)');
      bevelGrad.addColorStop(0.9, 'rgba(0,0,0,0.08)');
      bevelGrad.addColorStop(1, 'rgba(25,12,3,0.45)');
      ctx.fillStyle = bevelGrad;
      ctx.fillRect(x0, 0, plankSize, S);

      // Bazowy bump i roughness dla deski
      const bGrad = bCtx.createLinearGradient(x0, 0, x0 + plankSize, 0);
      bGrad.addColorStop(0, '#101010');
      bGrad.addColorStop(0.12, '#cfcfcf');
      bGrad.addColorStop(0.5, '#e2e2e2');
      bGrad.addColorStop(0.88, '#c8c8c8');
      bGrad.addColorStop(1, '#101010');
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(x0, 0, plankSize, S);

      rCtx.fillStyle = i % 2 === 0 ? '#b6b6b6' : '#c6c6c6';
      rCtx.fillRect(x0, 0, plankSize, S);

      // Faliste słoje drewna (organiczne krzywe)
      const grainLines = 18;
      const phase = rand() * Math.PI * 2;
      for (let g = 0; g < grainLines; g++) {
        const gx = x0 + 5 + (g / grainLines) * (plankSize - 10);
        const dark = rand() > 0.35;
        ctx.strokeStyle = dark ? `rgba(68, 35, 11, ${0.08 + rand() * 0.14})` : `rgba(245, 210, 165, ${0.06 + rand() * 0.08})`;
        ctx.lineWidth = 0.8 + rand() * 1.8;
        ctx.beginPath();
        for (let y = 0; y <= S; y += 32) {
          const wave = Math.sin(y * 0.012 + phase + g * 0.45) * 3.5;
          if (y === 0) ctx.moveTo(gx + wave, y);
          else ctx.lineTo(gx + wave, y);
        }
        ctx.stroke();

        bCtx.strokeStyle = dark ? 'rgba(60,60,60,0.22)' : 'rgba(255,255,255,0.12)';
        bCtx.lineWidth = 1.1;
        bCtx.stroke();
      }

      // 1-2 subtelne sęki na desce
      const knots = 1 + Math.floor(rand() * 2);
      for (let k = 0; k < knots; k++) {
        const kx = x0 + 14 + rand() * (plankSize - 28);
        const ky = 60 + rand() * (S - 120);
        const kr = 4 + rand() * 5;
        ctx.save();
        ctx.translate(kx, ky);
        ctx.scale(0.65, 1.8);
        ctx.fillStyle = 'rgba(58, 29, 10, 0.48)';
        ctx.beginPath();
        ctx.arc(0, 0, kr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(72, 38, 14, 0.3)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, kr * 1.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Głęboka ciemna szczelina (pióro-wpust / cień między listwami)
      ctx.fillStyle = '#2b1909';
      ctx.fillRect(x0, 0, 4.5, S);
      bCtx.fillStyle = '#000000';
      bCtx.fillRect(x0, 0, 5, S);
      rCtx.fillStyle = '#f5f5f5';
      rCtx.fillRect(x0, 0, 5, S);
    }
  };

  if (!vertical) {
    [ctx, bCtx, rCtx].forEach((c) => {
      c.translate(S / 2, S / 2);
      c.rotate(Math.PI / 2);
      c.translate(-S / 2, -S / 2);
    });
  }
  drawAll();

  return {
    map: finalizeTexture(cColor, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX, repeatY, srgb: false }),
    roughnessMap: finalizeTexture(cRough, { repeatX, repeatY, srgb: false }),
  };
}

export function createWoodSlatTexture(vertical = true) {
  return createWoodSlatPBR(vertical).map;
}

/**
 * 3. PŁYTY WŁÓKNO-CEMENTOWE / BETON ARCHITEKTONICZNY (PBR)
 */
export function createFiberCementPBR(repeatX = 2.5, repeatY = 1.2) {
  const S = 1024;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  cColor.width = cBump.width = cRough.width = S;
  cColor.height = cBump.height = cRough.height = S;

  const ctx = cColor.getContext('2d');
  const bCtx = cBump.getContext('2d');
  const rCtx = cRough.getContext('2d');
  const rand = mulberry32(4111);

  ctx.fillStyle = '#e4dfd6';
  ctx.fillRect(0, 0, S, S);
  bCtx.fillStyle = '#b0b0b0';
  bCtx.fillRect(0, 0, S, S);
  rCtx.fillStyle = '#d4d4d4';
  rCtx.fillRect(0, 0, S, S);

  // Indywidualne delikatne różnice tonalne dużych płyt włókno-cementowych
  const cols = 4;
  const rows = 2;
  const pw = S / cols;
  const ph = S / rows;
  const panelTones = ['#e5e0d7', '#dfd9cf', '#e8e3da', '#dcd6cc', '#e2ddd4', '#eae5dc'];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = panelTones[(r * 3 + c) % panelTones.length];
      ctx.fillRect(c * pw, r * ph, pw, ph);

      // Subtelne mineralne chmury na każdej płycie
      for (let m = 0; m < 8; m++) {
        const mx = c * pw + rand() * pw;
        const my = r * ph + rand() * ph;
        const mr = 40 + rand() * 80;
        const g = ctx.createRadialGradient(mx, my, 4, mx, my, mr);
        g.addColorStop(0, rand() > 0.5 ? 'rgba(120,112,102,0.06)' : 'rgba(255,255,255,0.08)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(c * pw, r * ph, pw, ph);
      }

      // Dyskretne nity architektoniczne w narożnikach płyty
      [
        [c * pw + 18, r * ph + 24],
        [(c + 1) * pw - 18, r * ph + 24],
        [c * pw + 18, (r + 1) * ph - 24],
        [(c + 1) * pw - 18, (r + 1) * ph - 24],
      ].forEach(([rx, ry]) => {
        ctx.fillStyle = 'rgba(95, 90, 82, 0.35)';
        ctx.beginPath();
        ctx.arc(rx, ry, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  // Drobna mineralna porowatość
  for (let i = 0; i < 12000; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const d = rand() > 0.5;
    ctx.fillStyle = d ? 'rgba(0,0,0,0.032)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = d ? 'rgba(40,40,40,0.18)' : 'rgba(255,255,255,0.14)';
    bCtx.fillRect(x, y, 2, 2);
  }

  // Wyraźne, głębokie dylatacje (fugi) między płytami
  for (let x = 0; x <= S; x += pw) {
    ctx.fillStyle = '#8b8479';
    ctx.fillRect(x - 3, 0, 6, S);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 3, 0, 2, S);
    bCtx.fillStyle = '#181818';
    bCtx.fillRect(x - 3, 0, 6, S);
  }
  for (let y = 0; y <= S; y += ph) {
    ctx.fillStyle = '#8b8479';
    ctx.fillRect(0, y - 3, S, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(0, y + 3, S, 2);
    bCtx.fillStyle = '#181818';
    bCtx.fillRect(0, y - 3, S, 6);
  }

  return {
    map: finalizeTexture(cColor, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX, repeatY, srgb: false }),
    roughnessMap: finalizeTexture(cRough, { repeatX, repeatY, srgb: false }),
  };
}

export function createFiberCementTexture() {
  return createFiberCementPBR().map;
}

/**
 * 4. PODŁOGA DĘBOWA (SZEROKA DESKA DĘBOWA NATURALNA — PBR)
 */
export function createOakFloorPBR(repeatX = 3.2, repeatY = 2.4) {
  const S = 1024;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  cColor.width = cBump.width = cRough.width = S;
  cColor.height = cBump.height = cRough.height = S;

  const ctx = cColor.getContext('2d');
  const bCtx = cBump.getContext('2d');
  const rCtx = cRough.getContext('2d');
  const rand = mulberry32(5202);

  const tones = ['#cfa676', '#c69b6a', '#d7b183', '#bf9463', '#cba171', '#d2ab7d'];
  const rows = 10;
  const rowH = S / rows;

  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, S, S);
  rCtx.fillStyle = '#929292';
  rCtx.fillRect(0, 0, S, S);

  for (let r = 0; r < rows; r++) {
    const offset = ((r * 197) % 340) - 340;
    const plankW = 340;
    for (let x = offset; x < S + plankW; x += plankW) {
      const y = r * rowH;
      const tone = tones[Math.floor(rand() * tones.length)];
      ctx.fillStyle = tone;
      ctx.fillRect(x, y, plankW, rowH);

      // Naturalne usłojenie wzdłuż każdej deski
      const phase = rand() * 10;
      for (let g = 0; g < 16; g++) {
        const gy = y + 4 + (g / 16) * (rowH - 8);
        const dark = rand() > 0.35;
        ctx.strokeStyle = dark ? `rgba(98, 60, 24, ${0.07 + rand() * 0.12})` : `rgba(248, 224, 188, ${0.07 + rand() * 0.08})`;
        ctx.lineWidth = 1 + rand() * 1.8;
        ctx.beginPath();
        for (let px = x; px <= x + plankW; px += 24) {
          const wave = Math.sin(px * 0.018 + phase + g * 0.5) * 3.2;
          if (px === x) ctx.moveTo(px, gy + wave);
          else ctx.lineTo(px, gy + wave);
        }
        ctx.stroke();

        bCtx.strokeStyle = dark ? 'rgba(80,80,80,0.18)' : 'rgba(255,255,255,0.12)';
        bCtx.lineWidth = 1;
        bCtx.stroke();
      }

      // Satynowa zmienność lakieru
      rCtx.fillStyle = `rgb(${128 + Math.floor(rand() * 34)},${128 + Math.floor(rand() * 34)},${128 + Math.floor(rand() * 34)})`;
      rCtx.fillRect(x + 2, y + 2, plankW - 4, rowH - 4);

      // Mikro-faza V-fugi między deskami
      ctx.fillStyle = 'rgba(72, 44, 18, 0.38)';
      ctx.fillRect(x, y + rowH - 2.5, plankW, 2.5);
      ctx.fillRect(x + plankW - 2.5, y, 2.5, rowH);
      bCtx.fillStyle = '#252525';
      bCtx.fillRect(x, y + rowH - 3, plankW, 3);
      bCtx.fillRect(x + plankW - 3, y, 3, rowH);
    }
  }

  return {
    map: finalizeTexture(cColor, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX, repeatY, srgb: false }),
    roughnessMap: finalizeTexture(cRough, { repeatX, repeatY, srgb: false }),
  };
}

export function createOakFloorTexture() {
  return createOakFloorPBR().map;
}

/**
 * 5. TKANINA BOUCLÉ / LEN (KANAPA, PODUSZKI, DYWANY, POŚCIEL — PBR)
 */
export function createFabricPBR(baseHex = '#a09689', repeatX = 6, repeatY = 6) {
  const S = 512;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cColor.width = cBump.width = S;
  cColor.height = cBump.height = S;

  const ctx = cColor.getContext('2d');
  const bCtx = cBump.getContext('2d');
  const rand = mulberry32(6303);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, S, S);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, S, S);

  // Splot tkaniny osnowa + wątek
  for (let y = 0; y < S; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, y, S, 2);
    bCtx.fillStyle = y % 8 === 0 ? '#a8a8a8' : '#585858';
    bCtx.fillRect(0, y, S, 2);
  }
  for (let x = 0; x < S; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(x, 0, 2, S);
    bCtx.fillStyle = x % 8 === 0 ? 'rgba(220,220,220,0.5)' : 'rgba(40,40,40,0.5)';
    bCtx.fillRect(x, 0, 2, S);
  }

  // Subtelne pętelki bouclé
  for (let i = 0; i < 4500; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const light = rand() > 0.5;
    ctx.fillStyle = light ? 'rgba(255,252,245,0.08)' : 'rgba(40,35,30,0.07)';
    ctx.fillRect(x, y, 2.5, 2.5);
    bCtx.fillStyle = light ? '#d8d8d8' : '#3a3a3a';
    bCtx.fillRect(x, y, 2.5, 2.5);
  }

  return {
    map: finalizeTexture(cColor, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX, repeatY, srgb: false }),
  };
}

/**
 * 6. PŁYTKI WIELKOFORMATOWE TRAWERTYNOWE (ŁAZIENKA 60×120 — PBR)
 */
export function createTravertinePBR(repeatX = 2.2, repeatY = 2.2) {
  const S = 1024;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cColor.width = cBump.width = S;
  cColor.height = cBump.height = S;

  const ctx = cColor.getContext('2d');
  const bCtx = cBump.getContext('2d');
  const rand = mulberry32(7404);

  ctx.fillStyle = '#ddd5c9';
  ctx.fillRect(0, 0, S, S);
  bCtx.fillStyle = '#cccccc';
  bCtx.fillRect(0, 0, S, S);

  // Poziome żyłkowanie naturalnego trawertynu
  for (let y = 0; y < S; y += 3) {
    const v = Math.sin(y * 0.045) * 0.5 + Math.cos(y * 0.13) * 0.5;
    ctx.fillStyle = v > 0 ? `rgba(255,250,242,${0.05 + v * 0.08})` : `rgba(145,132,115,${0.04 + Math.abs(v) * 0.09})`;
    ctx.fillRect(0, y, S, 3);
  }
  for (let i = 0; i < 3500; i++) {
    const x = rand() * S;
    const y = rand() * S;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(130,118,104,0.08)' : 'rgba(255,252,248,0.08)';
    ctx.fillRect(x, y, 6 + rand() * 14, 1.5);
    bCtx.fillStyle = 'rgba(90,90,90,0.16)';
    bCtx.fillRect(x, y, 5 + rand() * 10, 1.5);
  }

  // Siatka wielkoformatowych płytek z cienką beżową fugą
  const stepX = 512;
  const stepY = 256;
  ctx.fillStyle = '#bfb6a8';
  bCtx.fillStyle = '#383838';
  for (let x = 0; x <= S; x += stepX) {
    ctx.fillRect(x - 2, 0, 4, S);
    bCtx.fillRect(x - 2, 0, 4, S);
  }
  for (let y = 0; y <= S; y += stepY) {
    ctx.fillRect(0, y - 2, S, 4);
    bCtx.fillRect(0, y - 2, S, 4);
  }

  return {
    map: finalizeTexture(cColor, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX, repeatY, srgb: false }),
  };
}

/**
 * 7. TYNK SPC / KASZMIR (ŚCIANY WEWNĘTRZNE — PBR)
 */
export function createPlasterPBR(baseHex = '#e6dfd5', repeatX = 3, repeatY = 2) {
  const S = 512;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cColor.width = cBump.width = S;
  cColor.height = cBump.height = S;

  const ctx = cColor.getContext('2d');
  const bCtx = cBump.getContext('2d');
  const rand = mulberry32(8505);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, S, S);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, S, S);

  // Delikatne przetarcia tynku mineralnego (limewash)
  for (let i = 0; i < 24; i++) {
    const mx = rand() * S;
    const my = rand() * S;
    const r = 45 + rand() * 85;
    const g = ctx.createRadialGradient(mx, my, 4, mx, my, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(255,253,249,0.07)' : 'rgba(130,120,108,0.05)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  for (let i = 0; i < 4000; i++) {
    const x = rand() * S;
    const y = rand() * S;
    bCtx.fillStyle = rand() > 0.5 ? 'rgba(220,220,220,0.16)' : 'rgba(50,50,50,0.16)';
    bCtx.fillRect(x, y, 2, 2);
  }

  return {
    map: finalizeTexture(cColor, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX, repeatY, srgb: false }),
  };
}

/**
 * 8. TRAWNIK (1024×1024 PBR: map + bumpMap + roughnessMap) I PŁYTY BETONOWE
 * Naturalny, bogaty odcień europejskiego trawnika z delikatnym pasowaniem koszenia i tysiącami źdźbeł.
 */
export function createGrassPBR(repeatX = 8, repeatY = 8) {
  const S = 1024;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  cColor.width = cBump.width = cRough.width = S;
  cColor.height = cBump.height = cRough.height = S;

  const ctx = cColor.getContext('2d');
  const bCtx = cBump.getContext('2d');
  const rCtx = cRough.getContext('2d');
  const rand = mulberry32(9606);

  // Bogata, naturalna zieleń trawnika (bez wyblakłego szaro-miętowego odcienia!)
  ctx.fillStyle = '#6f8f4c';
  ctx.fillRect(0, 0, S, S);
  bCtx.fillStyle = '#686868';
  bCtx.fillRect(0, 0, S, S);
  rCtx.fillStyle = '#dadada';
  rCtx.fillRect(0, 0, S, S);

  // Subtelne pasy koszenia trawnika (bardzo delikatny kontrast światła jak w zadbanym ogrodzie)
  const stripeW = S / 4;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,230,0.035)' : 'rgba(20,45,10,0.035)';
    ctx.fillRect(i * stripeW, 0, stripeW, S);
  }

  // Organiczne łaty głębszej i bardziej słonecznej zieleni + minimalne prześwity ziemi
  for (let i = 0; i < 90; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const r = 35 + rand() * 110;
    const g = ctx.createRadialGradient(x, y, 6, x, y, r);
    const pick = rand();
    if (pick < 0.42) g.addColorStop(0, 'rgba(84, 114, 52, 0.28)');
    else if (pick < 0.82) g.addColorStop(0, 'rgba(132, 162, 86, 0.24)');
    else g.addColorStop(0, 'rgba(92, 98, 56, 0.16)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }

  // 26 000 drobnych, wielokierunkowych źdźbeł trawy (ostry realizm nawet z bliska!)
  const bladeTones = ['#587638', '#688844', '#799b52', '#89ab60', '#4f6b32', '#95b26c', '#617f3e'];
  for (let i = 0; i < 26000; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const len = 5 + rand() * 9;
    const dx = (rand() - 0.5) * 4;
    ctx.strokeStyle = bladeTones[i % bladeTones.length];
    ctx.lineWidth = 1.2 + rand() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx, y - len);
    ctx.stroke();

    if (i % 2 === 0) {
      bCtx.fillStyle = i % 4 === 0 ? '#d8d8d8' : '#353535';
      bCtx.fillRect(x, y - len * 0.5, 2, len * 0.7);
    }
  }

  return {
    map: finalizeTexture(cColor, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX, repeatY, srgb: false }),
    roughnessMap: finalizeTexture(cRough, { repeatX, repeatY, srgb: false }),
  };
}

export function createConcreteSlabPBR(repeatX = 1, repeatY = 1) {
  const S = 512;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cColor.width = cBump.width = S;
  cColor.height = cBump.height = S;

  const ctx = cColor.getContext('2d');
  const bCtx = cBump.getContext('2d');
  const rand = mulberry32(9707);

  ctx.fillStyle = '#c8c4bc';
  ctx.fillRect(0, 0, S, S);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, S, S);

  for (let i = 0; i < 28; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const r = 35 + rand() * 80;
    const g = ctx.createRadialGradient(x, y, 5, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(255,255,255,0.1)' : 'rgba(95,90,84,0.09)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  for (let i = 0; i < 5500; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const d = rand() > 0.5;
    ctx.fillStyle = d ? 'rgba(60,56,52,0.07)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = d ? '#555555' : '#b8b8b8';
    bCtx.fillRect(x, y, 2, 2);
  }

  // Delikatna fazka przy brzegach płyty
  ctx.strokeStyle = 'rgba(85,80,74,0.35)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, S - 8, S - 8);

  return {
    map: finalizeTexture(cColor, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX, repeatY, srgb: false }),
  };
}

export function createSolarPanelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = '#172554';
  const cols = 4;
  const rows = 8;
  const cw = 256 / cols;
  const ch = 512 / rows;

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      ctx.fillRect(c * cw + 3, r * ch + 3, cw - 6, ch - 6);
    }
  }

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.5;
  for (let c = 1; c < cols; c++) {
    ctx.beginPath();
    ctx.moveTo(c * cw, 0);
    ctx.lineTo(c * cw, 512);
    ctx.stroke();
  }
  for (let r = 1; r < rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * ch);
    ctx.lineTo(256, r * ch);
    ctx.stroke();
  }

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createContainerTexture(baseHex = '#1e3a5f', stripeHex = '#f59e0b', label = 'STALDOM • 40’HC') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 256);

  for (let x = 0; x < 512; x += 14) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, 12, 5, 232);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(x + 5, 12, 3, 232);
  }

  ctx.fillStyle = stripeHex;
  ctx.fillRect(28, 168, 456, 12);

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = 'bold 28px Inter, sans-serif';
  ctx.fillText(label, 32, 148);

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createMirrorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#f3f6fa');
  grad.addColorStop(0.32, '#cfd7e0');
  grad.addColorStop(0.5, '#ecf0f5');
  grad.addColorStop(0.75, '#b6c0cc');
  grad.addColorStop(1, '#dfe5ec');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(80, 0);
  ctx.lineTo(210, 0);
  ctx.lineTo(0, 280);
  ctx.lineTo(0, 150);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath();
  ctx.moveTo(310, 0);
  ctx.lineTo(390, 0);
  ctx.lineTo(40, 512);
  ctx.lineTo(-40, 512);
  ctx.closePath();
  ctx.fill();

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createMarbleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const baseGrad = ctx.createLinearGradient(0, 0, 1024, 1024);
  baseGrad.addColorStop(0, '#f7f4ef');
  baseGrad.addColorStop(0.45, '#efeae2');
  baseGrad.addColorStop(0.75, '#f6f2eb');
  baseGrad.addColorStop(1, '#e8e2d8');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  const clouds = [
    [190, 220, 280, 'rgba(214, 206, 195, 0.28)'],
    [720, 320, 340, 'rgba(220, 212, 202, 0.24)'],
    [440, 700, 380, 'rgba(205, 196, 185, 0.25)'],
    [860, 820, 260, 'rgba(225, 218, 208, 0.28)'],
  ];
  clouds.forEach(([cx, cy, r, col]) => {
    const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(245, 242, 236, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 1024);
  });

  const drawVein = (startX, startY, endX, endY, seed, width, color, jitter = 44) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    const steps = 28;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const wave =
        Math.sin(t * Math.PI * 3.1 + seed) * jitter +
        Math.cos(t * Math.PI * 7.3 + seed * 1.7) * (jitter * 0.35);
      const x = startX + (endX - startX) * t + wave;
      const y = startY + (endY - startY) * t - wave * 0.45;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawVein(-60, 240, 1080, 760, 1.2, 32, 'rgba(155, 146, 136, 0.16)', 56);
  drawVein(80, -40, 920, 1060, 3.8, 24, 'rgba(148, 138, 127, 0.14)', 48);
  drawVein(-40, 680, 1040, 380, 5.1, 28, 'rgba(165, 154, 142, 0.13)', 44);

  drawVein(-50, 236, 1090, 768, 1.2, 6.2, 'rgba(105, 98, 92, 0.42)', 52);
  drawVein(84, -36, 916, 1056, 3.8, 4.6, 'rgba(116, 109, 102, 0.36)', 44);
  drawVein(-30, 684, 1050, 376, 5.1, 3.8, 'rgba(122, 115, 108, 0.32)', 40);
  drawVein(360, -30, 1070, 500, 2.4, 3.4, 'rgba(112, 104, 98, 0.3)', 36);

  drawVein(-40, 256, 1080, 784, 1.35, 4.2, 'rgba(186, 148, 98, 0.38)', 50);
  drawVein(104, -20, 936, 1040, 3.95, 3.0, 'rgba(192, 152, 100, 0.34)', 42);
  drawVein(220, 520, 840, 990, 6.2, 2.8, 'rgba(178, 140, 92, 0.3)', 32);

  drawVein(280, 380, 620, 190, 4.4, 2.0, 'rgba(125, 118, 110, 0.28)', 24);
  drawVein(520, 560, 930, 590, 2.9, 1.8, 'rgba(130, 122, 114, 0.25)', 20);
  drawVein(130, 840, 510, 620, 7.1, 2.0, 'rgba(118, 110, 104, 0.26)', 24);

  return finalizeTexture(canvas, { repeatX: 1.3, repeatY: 0.8, srgb: true });
}

/**
 * PŁYTKI MARMUROWE NA BACKSPLASH KUCHENNY (Carrara / Statuario — wyraźny rysunek żył + fuga + połysk PBR)
 */
export function createMarbleTileBacksplashPBR(repeatX = 2.6, repeatY = 1) {
  const W = 1024;
  const H = 512;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cColor.width = cBump.width = W;
  cColor.height = cBump.height = H;

  const ctx = cColor.getContext('2d');
  const bCtx = cBump.getContext('2d');
  const rand = mulberry32(4177);

  // Jasne, eleganckie chłodne tło marmuru Carrara
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, '#f8fafc');
  baseGrad.addColorStop(0.5, '#eef2f6');
  baseGrad.addColorStop(1, '#f4f7fa');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  bCtx.fillStyle = '#d4d4d4';
  bCtx.fillRect(0, 0, W, H);

  const cols = 4;
  const rows = 3;
  const tileW = W / cols;
  const tileH = H / rows;
  const grout = 5;

  // Rysujemy każdą płytkę osobno z subtelną różnicą odcienia i wyraźnym żyłkowaniem marmurowym!
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? tileW * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const tx = c * tileW + offset;
      const ty = r * tileH;
      const shade = 242 + Math.floor(rand() * 11);

      ctx.save();
      ctx.beginPath();
      ctx.rect(tx + grout / 2, ty + grout / 2, tileW - grout, tileH - grout);
      ctx.clip();

      ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${Math.min(255, shade + 4)})`;
      ctx.fillRect(tx, ty, tileW, tileH);

      // Miękkie chmurki kamienia na płytce
      for (let m = 0; m < 3; m++) {
        const cx = tx + rand() * tileW;
        const cy = ty + rand() * tileH;
        const rad = 45 + rand() * 85;
        const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        cg.addColorStop(0, 'rgba(148, 163, 184, 0.24)');
        cg.addColorStop(1, 'rgba(248, 250, 252, 0)');
        ctx.fillStyle = cg;
        ctx.fillRect(tx, ty, tileW, tileH);
      }

      // Wyraziste diagonalne żyły szaro-grafitowe (typowe dla płyt marmurowych Statuario)
      const veins = 3 + Math.floor(rand() * 2);
      for (let v = 0; v < veins; v++) {
        const sx = tx - 20 + rand() * (tileW * 0.6);
        const sy = ty + rand() * tileH;
        const ex = tx + tileW * 0.4 + rand() * (tileW * 0.75);
        const ey = ty + rand() * tileH;
        const seed = rand() * 20;

        // Szersza miękka poświata żyły
        ctx.strokeStyle = `rgba(100, 116, 139, ${0.18 + rand() * 0.14})`;
        ctx.lineWidth = 7 + rand() * 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        for (let s = 1; s <= 12; s++) {
          const t = s / 12;
          const wv = Math.sin(t * Math.PI * 3.5 + seed) * 14;
          ctx.lineTo(sx + (ex - sx) * t + wv, sy + (ey - sy) * t - wv * 0.5);
        }
        ctx.stroke();

        // Ostra ciemniejsza żyła główna
        ctx.strokeStyle = `rgba(51, 65, 85, ${0.42 + rand() * 0.24})`;
        ctx.lineWidth = 1.6 + rand() * 2.2;
        ctx.stroke();
      }

      // Subtelny blik krawędzi fazy płytki
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(tx + grout / 2 + 1, ty + grout / 2 + 1, tileW - grout - 2, tileH - grout - 2);
      ctx.restore();

      // Fuga między płytkami (widoczna kolorystycznie + wklęsła na bumpMap)
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = grout;
      ctx.strokeRect(tx, ty, tileW, tileH);

      bCtx.strokeStyle = '#303030';
      bCtx.lineWidth = grout + 2;
      bCtx.strokeRect(tx, ty, tileW, tileH);
    }
  }

  return {
    map: finalizeTexture(cColor, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX, repeatY, srgb: false }),
  };
}

export function createCrushedGravelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(9911);

  ctx.fillStyle = '#57534e';
  ctx.fillRect(0, 0, 512, 512);

  const stonePalette = ['#a8a29e', '#8c8782', '#78716c', '#b8b2ab', '#6b6763', '#c7c2bc', '#57534e'];
  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 2 + rand() * 4.5;
    ctx.fillStyle = stonePalette[i % stonePalette.length];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + r * (0.6 + rand() * 0.7), y + r * (rand() - 0.5));
    ctx.lineTo(x + r * (rand() * 0.8), y + r * (0.6 + rand() * 0.7));
    ctx.lineTo(x - r * 0.4, y + r * 0.5);
    ctx.closePath();
    ctx.fill();
  }

  return finalizeTexture(canvas, { repeatX: 3, repeatY: 4, srgb: true });
}

/**
 * 9. NOWOCZESNE CZARNE MATOWE DRZWI WEWNĘTRZNE Z 6 POZIOMYMI PRZESZKLENIAMI (PBR)
 */
export function createBlackModernDoorPBR() {
  const W = 512;
  const H = 1024;
  const cColor = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cColor.width = cBump.width = W;
  cColor.height = cBump.height = H;

  const ctx = cColor.getContext('2d');
  const bCtx = cBump.getContext('2d');
  const rand = mulberry32(8842);

  // Głęboka satynowa czerń antracytowa
  ctx.fillStyle = '#202226';
  ctx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, W, H);

  // Delikatna pionowa mikro-struktura forniru / matowego lakieru
  for (let i = 0; i < 1600; i++) {
    const x = rand() * W;
    const y = rand() * H;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(x, y, 2, 24);
  }

  // Boczne ramiaki pionowe z subtelnym cieniem łączenia
  const stileW = 72;
  ctx.fillStyle = '#1b1d20';
  ctx.fillRect(0, 0, stileW, H);
  ctx.fillRect(W - stileW, 0, stileW, H);

  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(stileW, 0, 3, H);
  ctx.fillRect(W - stileW - 3, 0, 3, H);
  bCtx.fillStyle = '#404040';
  bCtx.fillRect(stileW - 1, 0, 4, H);
  bCtx.fillRect(W - stileW - 3, 0, 4, H);

  // 6 wąskich poziomych przeszkleń z mlecznego szkła satynowego (dokładnie jak na zdjęciu!)
  const glassW = W - stileW * 2 - 6;
  const glassH = 18;
  const stripYs = [118, 258, 398, 538, 678, 818];
  stripYs.forEach((sy) => {
    const g = ctx.createLinearGradient(stileW + 3, sy, W - stileW - 3, sy);
    g.addColorStop(0, '#cfd5dc');
    g.addColorStop(0.35, '#eef2f6');
    g.addColorStop(0.7, '#d8dee6');
    g.addColorStop(1, '#c3cad2');
    ctx.fillStyle = g;
    ctx.fillRect(stileW + 3, sy, glassW, glassH);

    // Cienka ciemna ramka wpustu szyby
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(stileW + 3, sy, glassW, glassH);

    // Wklęsłość w bumpMap
    bCtx.fillStyle = '#303030';
    bCtx.fillRect(stileW + 3, sy, glassW, glassH);
  });

  // Dolna pozioma linia panelu (jak w drzwiach ramiakowych na zdjęciu)
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(stileW + 3, 932, glassW, 3);
  bCtx.fillStyle = '#484848';
  bCtx.fillRect(stileW + 3, 932, glassW, 3);

  return {
    map: finalizeTexture(cColor, { repeatX: 1, repeatY: 1, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX: 1, repeatY: 1, srgb: false }),
  };
}

// Pamięć podręczna tekstur botanicznych (tworzone raz — błyskawiczne ładowanie!)
let _botanicalCache = null;
function getBotanicalMaterials() {
  if (_botanicalCache) return _botanicalCache;

  // 1. Kora drzewa liściastego (pionowe spękania)
  const barkC = document.createElement('canvas');
  const barkB = document.createElement('canvas');
  barkC.width = barkB.width = 256;
  barkC.height = barkB.height = 512;
  const bc = barkC.getContext('2d');
  const bb = barkB.getContext('2d');
  const r1 = mulberry32(4411);
  bc.fillStyle = '#5a4636';
  bc.fillRect(0, 0, 256, 512);
  bb.fillStyle = '#808080';
  bb.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 420; i++) {
    const x = r1() * 256;
    const y = r1() * 512;
    const h = 30 + r1() * 85;
    const dark = r1() > 0.35;
    bc.fillStyle = dark ? 'rgba(38,26,18,0.42)' : 'rgba(130,108,88,0.28)';
    bc.fillRect(x, y, 2 + r1() * 4, h);
    bb.fillStyle = dark ? '#2a2a2a' : '#d2d2d2';
    bb.fillRect(x, y, 2 + r1() * 3, h);
  }
  const barkMap = finalizeTexture(barkC, { repeatX: 1, repeatY: 2, srgb: true });
  const barkBump = finalizeTexture(barkB, { repeatX: 1, repeatY: 2, srgb: false });

  // 2. Biała kora brzozowa z ciemnymi poziomymi przetchlinkami
  const birchC = document.createElement('canvas');
  birchC.width = 256;
  birchC.height = 512;
  const brc = birchC.getContext('2d');
  const r2 = mulberry32(5522);
  brc.fillStyle = '#ebe7df';
  brc.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 240; i++) {
    const x = r2() * 256;
    const y = r2() * 512;
    brc.fillStyle = r2() > 0.25 ? 'rgba(54,48,44,0.68)' : 'rgba(155,142,126,0.38)';
    brc.fillRect(x, y, 10 + r2() * 26, 2 + r2() * 3);
  }
  const birchMap = finalizeTexture(birchC, { repeatX: 1, repeatY: 2, srgb: true });

  // 3. Organiczna faktura drobnych listków na koronach drzew i krzewów
  const leafC = document.createElement('canvas');
  const leafB = document.createElement('canvas');
  leafC.width = leafB.width = 256;
  leafC.height = leafB.height = 256;
  const lc = leafC.getContext('2d');
  const lb = leafB.getContext('2d');
  const r3 = mulberry32(6633);
  lc.fillStyle = '#ffffff';
  lc.fillRect(0, 0, 256, 256);
  lb.fillStyle = '#707070';
  lb.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = r3() * 256;
    const y = r3() * 256;
    const rad = 4 + r3() * 8;
    const shade = 165 + Math.floor(r3() * 90);
    lc.fillStyle = `rgb(${shade},${shade},${shade})`;
    lc.beginPath();
    lc.ellipse(x, y, rad, rad * 0.62, r3() * Math.PI, 0, Math.PI * 2);
    lc.fill();
    lb.fillStyle = r3() > 0.4 ? '#d8d8d8' : '#383838';
    lb.beginPath();
    lb.ellipse(x, y, rad, rad * 0.62, r3() * Math.PI, 0, Math.PI * 2);
    lb.fill();
  }
  const leafMap = finalizeTexture(leafC, { repeatX: 2, repeatY: 2, srgb: true });
  const leafBump = finalizeTexture(leafB, { repeatX: 2, repeatY: 2, srgb: false });

  // 4. Kora sosnowa (ściółka rabat ogrodowych)
  const mulchC = document.createElement('canvas');
  const mulchB = document.createElement('canvas');
  mulchC.width = mulchB.width = 512;
  mulchC.height = mulchB.height = 512;
  const mc = mulchC.getContext('2d');
  const mb = mulchB.getContext('2d');
  const r4 = mulberry32(7744);
  mc.fillStyle = '#3b2b20';
  mc.fillRect(0, 0, 512, 512);
  mb.fillStyle = '#555555';
  mb.fillRect(0, 0, 512, 512);
  const chipCols = ['#4d3829', '#3f2d21', '#5c4432', '#2f2118', '#684e3a'];
  for (let i = 0; i < 2400; i++) {
    const x = r4() * 512;
    const y = r4() * 512;
    const w = 6 + r4() * 16;
    const h = 3 + r4() * 7;
    mc.save();
    mc.translate(x, y);
    mc.rotate(r4() * Math.PI);
    mc.fillStyle = chipCols[i % chipCols.length];
    mc.fillRect(-w / 2, -h / 2, w, h);
    mc.restore();
    mb.fillStyle = i % 2 === 0 ? '#bcbcbc' : '#2a2a2a';
    mb.fillRect(x, y, w * 0.7, h * 0.7);
  }
  const mulchMap = finalizeTexture(mulchC, { repeatX: 2, repeatY: 4, srgb: true });
  const mulchBump = finalizeTexture(mulchB, { repeatX: 2, repeatY: 4, srgb: false });

  _botanicalCache = {
    barkMat: new THREE.MeshStandardMaterial({ map: barkMap, bumpMap: barkBump, bumpScale: 0.04, roughness: 0.94 }),
    birchMat: new THREE.MeshStandardMaterial({ map: birchMap, bumpMap: barkBump, bumpScale: 0.02, roughness: 0.84 }),
    mulchMat: new THREE.MeshStandardMaterial({ map: mulchMap, bumpMap: mulchBump, bumpScale: 0.04, roughness: 0.97 }),
    broadleafMats: [
      new THREE.MeshStandardMaterial({ color: '#58784d', map: leafMap, bumpMap: leafBump, bumpScale: 0.045, roughness: 0.84 }),
      new THREE.MeshStandardMaterial({ color: '#6b8e5a', map: leafMap, bumpMap: leafBump, bumpScale: 0.045, roughness: 0.82 }),
      new THREE.MeshStandardMaterial({ color: '#47663e', map: leafMap, bumpMap: leafBump, bumpScale: 0.045, roughness: 0.88 }),
      new THREE.MeshStandardMaterial({ color: '#7fa169', map: leafMap, bumpMap: leafBump, bumpScale: 0.045, roughness: 0.8 }),
    ],
    birchLeafMats: [
      new THREE.MeshStandardMaterial({ color: '#82a666', map: leafMap, bumpMap: leafBump, bumpScale: 0.04, roughness: 0.8 }),
      new THREE.MeshStandardMaterial({ color: '#94b576', map: leafMap, bumpMap: leafBump, bumpScale: 0.04, roughness: 0.78 }),
      new THREE.MeshStandardMaterial({ color: '#6c8f54', map: leafMap, bumpMap: leafBump, bumpScale: 0.04, roughness: 0.84 }),
    ],
    evergreenMats: [
      new THREE.MeshStandardMaterial({ color: '#395a3c', map: leafMap, bumpMap: leafBump, bumpScale: 0.04, roughness: 0.86 }),
      new THREE.MeshStandardMaterial({ color: '#496e4b', map: leafMap, bumpMap: leafBump, bumpScale: 0.04, roughness: 0.84 }),
      new THREE.MeshStandardMaterial({ color: '#2e4b32', map: leafMap, bumpMap: leafBump, bumpScale: 0.04, roughness: 0.9 }),
    ],
    lavenderLeafMat: new THREE.MeshStandardMaterial({ color: '#758c78', map: leafMap, bumpMap: leafBump, bumpScale: 0.03, roughness: 0.88 }),
    lavenderBloomMat: new THREE.MeshStandardMaterial({ color: '#7c65ad', roughness: 0.82 }),
    hydrangeaBloomMat: new THREE.MeshStandardMaterial({ color: '#f3f1eb', map: leafMap, bumpMap: leafBump, bumpScale: 0.03, roughness: 0.85 }),
    grassBladeMat: new THREE.MeshStandardMaterial({ color: '#6e9456', roughness: 0.78, side: THREE.DoubleSide }),
    grassBladeMat2: new THREE.MeshStandardMaterial({ color: '#84a867', roughness: 0.76, side: THREE.DoubleSide }),
    plumeMat: new THREE.MeshStandardMaterial({ color: '#e6dcc8', roughness: 0.92 }),
    rockMat: new THREE.MeshStandardMaterial({ color: '#8a867f', bumpMap: barkBump, bumpScale: 0.03, roughness: 0.92 }),
  };

  return _botanicalCache;
}

export function getMulchMaterial() {
  return getBotanicalMaterials().mulchMat;
}

/**
 * Animuje płynne „upuszczanie” (drop-in) modułu 3D na miejsce jak w konfiguratorach samochodowych.
 */
export class DropInManager {
  constructor() {
    this.active = new Map();
  }

  trigger(object3D, targetY = 0, dropHeight = 1.35, duration = 0.52) {
    if (!object3D) return;
    object3D.position.y = targetY + dropHeight;
    object3D.scale.set(0.94, 0.94, 0.94);
    this.active.set(object3D, {
      targetY,
      dropHeight,
      elapsed: 0,
      duration,
    });
  }

  update(dt) {
    for (const [obj, anim] of this.active.entries()) {
      anim.elapsed += dt;
      const t = Math.min(1, anim.elapsed / anim.duration);
      const c1 = 1.15;
      const c3 = c1 + 1;
      const eased = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);

      obj.position.y = anim.targetY + anim.dropHeight * (1 - eased);
      const s = 0.94 + 0.06 * Math.min(1, t * 1.4);
      obj.scale.set(s, s, s);

      if (t >= 1) {
        obj.position.y = anim.targetY;
        obj.scale.set(1, 1, 1);
        this.active.delete(obj);
      }
    }
  }
}

/**
 * Tworzy realistyczne drzewo architektoniczne z korą PBR, rozgałęzionymi konarami i lekką,
 * wielowarstwową koroną (warianty: 'broadleaf' — liściaste, 'birch' — brzoza wielopniowa, 'pine' — iglaste).
 */
export function createMinimalTree(scale = 1, variant = 'broadleaf', seed = 1) {
  const group = new THREE.Group();
  const mats = getBotanicalMaterials();
  const rand = mulberry32(1000 + seed * 97);

  if (variant === 'birch') {
    // Wielopniowa brzoza ozdobna (3 smukłe białe pnie wygięte organicznie na boki + ażurowa jasna korona!)
    const stems = [
      [0, 0, -0.05, 0.14, 3.1],
      [0.14, 0.1, 0.34, 0.18, 2.75],
      [-0.12, -0.08, -0.32, -0.22, 2.5],
    ];
    stems.forEach(([sx, sz, tx, tz, h], idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0, sz),
        new THREE.Vector3(sx + tx * 0.45, h * 0.45, sz + tz * 0.45),
        new THREE.Vector3(sx + tx, h, sz + tz),
      ]);
      const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, idx === 0 ? 0.055 : 0.042, 8, false), mats.birchMat);
      stemMesh.castShadow = true;
      stemMesh.receiveShadow = true;
      group.add(stemMesh);

      // Delikatne boczne gałązki
      for (let b = 0; b < 3; b++) {
        const ang = (b / 3) * Math.PI * 2 + idx * 1.1;
        const bh = h * (0.62 + b * 0.12);
        const pStart = curve.getPoint(0.62 + b * 0.12);
        const pEnd = new THREE.Vector3(
          pStart.x + Math.cos(ang) * 0.55,
          bh + 0.38,
          pStart.z + Math.sin(ang) * 0.55
        );
        const bCurve = new THREE.CatmullRomCurve3([pStart, pEnd]);
        const bMesh = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 4, 0.016, 6, false), mats.birchMat);
        group.add(bMesh);
      }

      // Ażurowe drobne skupiska jasnych liści brzozy
      const topPt = curve.getPoint(1);
      for (let c = 0; c < 9; c++) {
        const ang = rand() * Math.PI * 2;
        const rad = 0.12 + rand() * 0.62;
        const cy = topPt.y - 0.55 + rand() * 0.95;
        const puffR = 0.24 + rand() * 0.22;
        const puff = new THREE.Mesh(
          new THREE.IcosahedronGeometry(puffR, 2),
          mats.birchLeafMats[c % mats.birchLeafMats.length]
        );
        puff.position.set(topPt.x + Math.cos(ang) * rad, cy, topPt.z + Math.sin(ang) * rad);
        puff.scale.set(1.2, 0.72, 1.1);
        puff.castShadow = true;
        puff.receiveShadow = true;
        group.add(puff);
      }
    });
  } else if (variant === 'pine') {
    // Ozdobna sosna / świerk z nieregularnymi piętrami igliwia
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.15, 2.75, 10), mats.barkMat);
    trunk.position.y = 1.375;
    trunk.castShadow = true;
    group.add(trunk);

    const tiers = [
      { y: 1.05, r: 0.98, count: 7 },
      { y: 1.62, r: 0.82, count: 6 },
      { y: 2.15, r: 0.64, count: 5 },
      { y: 2.62, r: 0.44, count: 4 },
      { y: 2.98, r: 0.26, count: 2 },
    ];
    tiers.forEach((tier, ti) => {
      for (let i = 0; i < tier.count; i++) {
        const ang = (i / tier.count) * Math.PI * 2 + ti * 0.6;
        const dist = tier.r * (0.48 + rand() * 0.25);
        const puff = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.32 + (4 - ti) * 0.055, 2),
          mats.evergreenMats[(i + ti) % mats.evergreenMats.length]
        );
        puff.position.set(Math.cos(ang) * dist, tier.y + (rand() - 0.5) * 0.12, Math.sin(ang) * dist);
        puff.scale.set(1.3, 0.56, 1.2);
        puff.castShadow = true;
        puff.receiveShadow = true;
        group.add(puff);
      }
    });
  } else {
    // Drzewo liściaste (klon / grab): poszerzona nasada pnia + krzywy pień + 5 konarów + 26 organicznych kęp liści!
    const rootFlare = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.34, 10), mats.barkMat);
    rootFlare.position.y = 0.17;
    rootFlare.castShadow = true;
    group.add(rootFlare);

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.1, 0),
      new THREE.Vector3(0.05, 0.85, -0.03),
      new THREE.Vector3(-0.02, 1.65, 0.04),
    ]);
    const trunkMesh = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.115, 9, false), mats.barkMat);
    trunkMesh.castShadow = true;
    trunkMesh.receiveShadow = true;
    group.add(trunkMesh);

    const branchDirs = [
      [0.68, 2.38, 0.32],
      [-0.65, 2.32, 0.26],
      [0.24, 2.48, -0.68],
      [-0.48, 2.25, -0.52],
      [0.1, 2.75, 0.08],
    ];
    branchDirs.forEach(([bx, by, bz], bi) => {
      const bStart = trunkCurve.getPoint(0.75 + (bi % 2) * 0.2);
      const bMid = new THREE.Vector3((bStart.x + bx) * 0.52, (bStart.y + by) * 0.54, (bStart.z + bz) * 0.52);
      const bCurve = new THREE.CatmullRomCurve3([bStart, bMid, new THREE.Vector3(bx, by, bz)]);
      const bMesh = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 8, 0.048, 7, false), mats.barkMat);
      bMesh.castShadow = true;
      group.add(bMesh);

      // 5 drobnych warstwowych kęp liści na każdym konarze (naturalna, nierówna sylwetka korony!)
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2 + rand() * 0.8;
        const spread = 0.18 + rand() * 0.38;
        const r = 0.28 + rand() * 0.22;
        const puff = new THREE.Mesh(
          new THREE.IcosahedronGeometry(r, 2),
          mats.broadleafMats[(bi + k) % mats.broadleafMats.length]
        );
        puff.position.set(bx + Math.cos(ang) * spread, by + (rand() - 0.35) * 0.45, bz + Math.sin(ang) * spread);
        puff.scale.set(1.18, 0.78 + rand() * 0.18, 1.12);
        puff.castShadow = true;
        puff.receiveShadow = true;
        group.add(puff);
      }
    });
  }

  group.scale.setScalar(scale);
  return group;
}

/**
 * Trawa ozdobna (miskant / rozplenica japońska) z łukowato opadającymi źdźbłami i pióropuszami kłosów!
 */
export function createOrnamentalGrass(scale = 1, withPlumes = true) {
  const g = new THREE.Group();
  const mats = getBotanicalMaterials();
  const bladeCount = 16;

  for (let i = 0; i < bladeCount; i++) {
    const ang = (i / bladeCount) * Math.PI * 2 + (i % 2) * 0.18;
    const h = 0.46 + (i % 4) * 0.09;
    const reach = 0.24 + (i % 3) * 0.08;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.cos(ang) * reach * 0.42, h * 0.72, Math.sin(ang) * reach * 0.42),
      new THREE.Vector3(Math.cos(ang) * reach, h * 0.56, Math.sin(ang) * reach),
    ]);
    const blade = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 6, 0.0085, 4, false),
      i % 2 === 0 ? mats.grassBladeMat : mats.grassBladeMat2
    );
    blade.castShadow = true;
    g.add(blade);
  }

  if (withPlumes) {
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2 + 0.35;
      const ph = 0.62 + (p % 2) * 0.12;
      const pr = 0.22 + (p % 2) * 0.06;
      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.cos(ang) * pr * 0.45, ph * 0.78, Math.sin(ang) * pr * 0.45),
        new THREE.Vector3(Math.cos(ang) * pr, ph, Math.sin(ang) * pr),
      ]);
      const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 6, 0.005, 4, false), mats.grassBladeMat2);
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.18, 7), mats.plumeMat);
      plume.position.set(Math.cos(ang) * (pr + 0.03), ph + 0.02, Math.sin(ang) * (pr + 0.03));
      plume.rotation.z = -Math.cos(ang) * 0.55;
      plume.rotation.x = Math.sin(ang) * 0.55;
      g.add(stem, plume);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Realistyczny krzew ogrodowy z wielu drobnych kępek liści ('evergreen' | 'lavender' | 'hydrangea').
 */
export function createDetailedShrub(scale = 1, kind = 'evergreen') {
  const g = new THREE.Group();
  const mats = getBotanicalMaterials();
  const rand = mulberry32(kind === 'lavender' ? 3131 : kind === 'hydrangea' ? 4242 : 2020);

  if (kind === 'lavender') {
    // Krzew lawendy: srebrzysto-zielona poducha + kilkanaście pionowych fioletowych kłosów
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const dist = i === 0 ? 0 : 0.09 + rand() * 0.06;
      const tuft = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11 + rand() * 0.04, 1), mats.lavenderLeafMat);
      tuft.position.set(Math.cos(ang) * dist, 0.1 + rand() * 0.05, Math.sin(ang) * dist);
      tuft.scale.set(1.1, 0.78, 1.1);
      tuft.castShadow = true;
      g.add(tuft);
    }
    for (let f = 0; f < 16; f++) {
      const ang = (f / 16) * Math.PI * 2 + rand() * 0.3;
      const dist = 0.04 + rand() * 0.15;
      const h = 0.14 + rand() * 0.08;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.016, h, 6), mats.lavenderBloomMat);
      spike.position.set(Math.cos(ang) * dist, 0.21 + h * 0.45, Math.sin(ang) * dist);
      spike.rotation.z = -Math.cos(ang) * 0.22;
      spike.rotation.x = Math.sin(ang) * 0.22;
      g.add(spike);
    }
  } else if (kind === 'hydrangea') {
    // Hortensja bukietowa: ciemnozielony krzew + 7 okazałych białych wiech kwiatowych!
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      const dist = i < 2 ? 0.05 : 0.14 + rand() * 0.09;
      const leaf = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.15 + rand() * 0.05, 1),
        mats.broadleafMats[i % 3]
      );
      leaf.position.set(Math.cos(ang) * dist, 0.16 + rand() * 0.14, Math.sin(ang) * dist);
      leaf.scale.set(1.15, 0.85, 1.1);
      leaf.castShadow = true;
      g.add(leaf);
    }
    for (let b = 0; b < 7; b++) {
      const ang = (b / 7) * Math.PI * 2 + 0.2;
      const dist = b === 0 ? 0.03 : 0.16 + (b % 2) * 0.06;
      const bloom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.088 + (b % 2) * 0.018, 2), mats.hydrangeaBloomMat);
      bloom.position.set(Math.cos(ang) * dist, 0.36 + (b % 3) * 0.055, Math.sin(ang) * dist);
      bloom.scale.set(1, 1.18, 1);
      bloom.castShadow = true;
      g.add(bloom);
    }
  } else {
    // Gęsty krzew zimozielony (bukszpan / kosodrzewina) złożony z 11 organicznych kępek
    for (let i = 0; i < 11; i++) {
      const ang = (i / 11) * Math.PI * 2 + rand() * 0.4;
      const dist = i < 2 ? 0.04 : 0.12 + rand() * 0.1;
      const puff = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.14 + rand() * 0.06, 2),
        mats.evergreenMats[i % mats.evergreenMats.length]
      );
      puff.position.set(Math.cos(ang) * dist, 0.14 + (i < 3 ? 0.12 : 0.04) + rand() * 0.06, Math.sin(ang) * dist);
      puff.scale.set(1.15, 0.82, 1.1);
      puff.castShadow = true;
      puff.receiveShadow = true;
      g.add(puff);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Naturalny głaz / kamień ogrodowy do rabat z korą.
 */
export function createGardenRock(scale = 1) {
  const mats = getBotanicalMaterials();
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), mats.rockMat);
  rock.scale.set(1.25, 0.68, 0.95);
  rock.position.y = 0.11 * scale;
  rock.scale.multiplyScalar(scale);
  rock.castShadow = true;
  rock.receiveShadow = true;
  return rock;
}

/**
 * Naturalne obrzeże z ręcznie układanych kamieni polnych / otoczaków wokół grządki z kwiatami.
 */
export function createStoneBorderRing(w, d, cx, cz, seed = 1) {
  const g = new THREE.Group();
  const mats = getBotanicalMaterials();
  const rand = mulberry32(5500 + seed * 131);

  const stonePalette = ['#9a958c', '#7c7871', '#b0aba1', '#696660', '#8d857b', '#a49e93'];
  const stoneMats = stonePalette.map(
    (col) =>
      new THREE.MeshStandardMaterial({
        color: col,
        bumpMap: mats.rockMat.bumpMap,
        bumpScale: 0.03,
        roughness: 0.88,
      })
  );

  // Współdzielona organiczna bryła kamienia (lekko kanciasty otoczak)
  const stoneGeo = new THREE.DodecahedronGeometry(0.11, 1);

  const addStoneAt = (sx, sz, idx) => {
    const s = new THREE.Mesh(stoneGeo, stoneMats[idx % stoneMats.length]);
    const scaleX = 0.82 + rand() * 0.58;
    const scaleY = 0.52 + rand() * 0.34;
    const scaleZ = 0.78 + rand() * 0.52;
    s.scale.set(scaleX, scaleY, scaleZ);
    s.position.set(sx + (rand() - 0.5) * 0.045, 0.055 * scaleY + 0.02, sz + (rand() - 0.5) * 0.045);
    s.rotation.set((rand() - 0.5) * 0.35, rand() * Math.PI * 2, (rand() - 0.5) * 0.35);
    s.castShadow = true;
    s.receiveShadow = true;
    g.add(s);
  };

  const step = 0.21;
  const hw = w / 2 + 0.04;
  const hd = d / 2 + 0.04;
  let idx = 0;

  // Górna i dolna krawędź rabaty
  const countX = Math.max(3, Math.round((hw * 2) / step));
  for (let i = 0; i <= countX; i++) {
    const x = cx - hw + (i / countX) * (hw * 2);
    addStoneAt(x, cz - hd, idx++);
    addStoneAt(x, cz + hd, idx++);
  }
  // Lewa i prawa krawędź rabaty (bez powielania narożników)
  const countZ = Math.max(3, Math.round((hd * 2) / step));
  for (let j = 1; j < countZ; j++) {
    const z = cz - hd + (j / countZ) * (hd * 2);
    addStoneAt(cx - hw, z, idx++);
    addStoneAt(cx + hw, z, idx++);
  }

  return g;
}

/**
 * Tworzy lekki, trójwymiarowy dywan z ~2400 kępek źdźbeł trawy (1 pojedynczy InstancedMesh = 60 FPS nawet na telefonie!).
 * Automatycznie omija dom, opaskę żwirową, taras, płyty podjazdu i rabaty kwiatowe (wypełniając przerwy między płytami!).
 */
export function createInstancedLawnTufts({ includeFrontDrive = true } = {}) {
  const rand = mulberry32(2026);

  // Geometria pojedynczej kępki: 3 skrzyżowane stożkowe źdźbła (bardzo lekka — tylko 9 trójkątów na kępkę!)
  const positions = [];
  const normals = [];
  const bladeDefs = [
    [0, 0, 0, 0.022, 0.095],
    [0.018, 0.012, 1.1, 0.02, 0.08],
    [-0.016, 0.014, 2.2, 0.02, 0.085],
  ];
  bladeDefs.forEach(([ox, oz, rot, hw, h]) => {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    const tiltX = Math.sin(rot) * 0.024;
    const tiltZ = Math.cos(rot) * 0.024;
    const x1 = ox - hw * c;
    const z1 = oz - hw * s;
    const x2 = ox + hw * c;
    const z2 = oz + hw * s;
    const xt = ox + tiltX;
    const zt = oz + tiltZ;
    positions.push(x1, 0, z1, x2, 0, z2, xt, h, zt);
    normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
  });

  const tuftGeo = new THREE.BufferGeometry();
  tuftGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  tuftGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));

  const tuftMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.84,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const isBlocked = (x, z) => {
    // Dom + opaska żwirowa
    if (x > -5.8 && x < 5.8 && z > -4.3 && z < 4.3) return true;
    // Strefa tarasu / pergoli
    if (x > -5.2 && x < 3.45 && z > -7.5 && z < -3.5) return true;
    // Opcjonalnie omijaj plac pod kontenery na Starcie
    if (!includeFrontDrive && x > -6.1 && x < 4.2 && z > 4.2 && z < 10.2) return true;
    // 7 płyt podjazdu i ścieżki (ale zostaw trawę w 28 cm przerwach pomiędzy płytami!)
    for (let i = 0; i < 7; i++) {
      const sz = 4.85 + i * 0.88;
      if (Math.abs(z - sz) < 0.34) {
        if (x > -5.7 && x < -1.6) return true;
        if (x > -0.86 && x < 0.96) return true;
      }
    }
    // 5 rabat kwiatowych z korą i kamieniami
    if (x > -1.78 && x < -0.68 && z > 4.55 && z < 10.5) return true;
    if (x > 4.95 && x < 9.75 && z > 5.6 && z < 9.6) return true;
    if (x > -10.0 && x < -4.8 && z > -10.25 && z < -7.45) return true;
    if (x > 4.8 && x < 10.0 && z > -10.25 && z < -7.35) return true;
    if (x > -10.05 && x < -8.4 && z > -2.9 && z < 3.7) return true;
    // Donice tarasowe
    if (Math.abs(x + 5.45) < 0.5 && Math.abs(z + 5.25) < 0.5) return true;
    if (Math.abs(x - 3.75) < 0.5 && Math.abs(z + 5.25) < 0.5) return true;
    return false;
  };

  const validPoints = [];
  for (let i = 0; i < 5200; i++) {
    const x = (rand() - 0.5) * 20.4;
    const z = (rand() - 0.5) * 20.4;
    if (!isBlocked(x, z)) {
      validPoints.push([x, z]);
      if (validPoints.length >= 2500) break;
    }
  }

  const inst = new THREE.InstancedMesh(tuftGeo, tuftMat, validPoints.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const palette = ['#648642', '#75994f', '#577738', '#83a55b', '#6d8f49', '#506f33'];

  validPoints.forEach(([x, z], idx) => {
    const s = 0.72 + rand() * 0.78;
    dummy.position.set(x, 0.02, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(s, 0.8 + rand() * 0.65, s);
    dummy.updateMatrix();
    inst.setMatrixAt(idx, dummy.matrix);
    col.set(palette[idx % palette.length]);
    inst.setColorAt(idx, col);
  });

  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.receiveShadow = true;
  return inst;
}
