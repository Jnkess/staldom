import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  createBlackModernDoorPBR,
  createConcreteSlabPBR,
  createCrushedGravelTexture,
  createDetailedShrub,
  createFabricPBR,
  createFiberCementPBR,
  createGardenRock,
  createGrassPBR,
  createInstancedLawnTufts,
  createMarbleTexture,
  createMarbleTileBacksplashPBR,
  createMinimalTree,
  createMirrorTexture,
  createOakFloorPBR,
  createOrnamentalGrass,
  createPlasterPBR,
  createSolarPanelTexture,
  createStandingSeamPBR,
  createStoneBorderRing,
  createTravertinePBR,
  createWoodSlatPBR,
  DropInManager,
  getMulchMaterial,
} from './threeHelpers.js';
import { createOffroadPickup } from './pickupTruck.js';

/**
 * Wspólny generator modelu 3D domu 70 m² (10 × 7 m) z teksturami PBR i zaokrąglonymi meblami.
 * Używany zarówno w zakładce OFERTA (konfigurator), jak i w zakładce START (proces budowy).
 */
export function createHouseAssembly(slabPBR = createConcreteSlabPBR(1, 1)) {
  // Wspólne materiały i wysokiej jakości tekstury PBR (1024×1024 z mapami bump + roughness)
  const seamFacadePBR = createStandingSeamPBR('#2a313b', '#13171e', 3.5, 1);
  const seamRoofPBR = createStandingSeamPBR('#232830', '#12151a', 4.5, 2);
  const larchPBR = createWoodSlatPBR(true, 3.2, 1.2);
  const deckWoodPBR = createWoodSlatPBR(false, 2.8, 2.2);
  const fiberCementPBR = createFiberCementPBR(2.8, 1.2);
  const oakFloorPBR = createOakFloorPBR(3.2, 2.4);
  const oakFurniturePBR = createOakFloorPBR(1.4, 1.4);
  const travertinePBR = createTravertinePBR(2.2, 2.2);
  const plasterPBR = createPlasterPBR('#ffffff', 3, 2);
  const marbleTileSplashPBR = createMarbleTileBacksplashPBR(2.8, 1);
  const sofaBouclePBR = createFabricPBR('#ffffff', 6, 6);
  const blanketBouclePBR = createFabricPBR('#c7bfb4', 5, 5);
  const rugWeavePBR = createFabricPBR('#dfd7cc', 10, 10);

  const textures = {
    seamDark: seamFacadePBR.map,
    larch: larchPBR.map,
    deckWood: deckWoodPBR.map,
    fibercement: fiberCementPBR.map,
    oakFloor: oakFloorPBR.map,
    solar: createSolarPanelTexture(),
  };

  const facadeMaterials = {
    anthracite: new THREE.MeshStandardMaterial({
      map: seamFacadePBR.map,
      bumpMap: seamFacadePBR.bumpMap,
      bumpScale: 0.038,
      roughnessMap: seamFacadePBR.roughnessMap,
      roughness: 0.56,
      metalness: 0.48,
    }),
    larch: new THREE.MeshStandardMaterial({
      map: larchPBR.map,
      bumpMap: larchPBR.bumpMap,
      bumpScale: 0.045,
      roughnessMap: larchPBR.roughnessMap,
      roughness: 0.82,
      metalness: 0.03,
    }),
    fibercement: new THREE.MeshStandardMaterial({
      map: fiberCementPBR.map,
      bumpMap: fiberCementPBR.bumpMap,
      bumpScale: 0.032,
      roughnessMap: fiberCementPBR.roughnessMap,
      roughness: 0.88,
      metalness: 0.04,
    }),
  };

  const floorMaterials = {
    screed: new THREE.MeshStandardMaterial({
      map: slabPBR.map,
      bumpMap: slabPBR.bumpMap,
      bumpScale: 0.015,
      color: '#babec4',
      roughness: 0.88,
    }),
    oak: new THREE.MeshStandardMaterial({
      map: oakFloorPBR.map,
      bumpMap: oakFloorPBR.bumpMap,
      bumpScale: 0.018,
      roughnessMap: oakFloorPBR.roughnessMap,
      roughness: 0.62,
      metalness: 0.04,
    }),
    microcement: new THREE.MeshStandardMaterial({
      map: plasterPBR.map,
      bumpMap: plasterPBR.bumpMap,
      bumpScale: 0.012,
      color: '#91959c',
      roughness: 0.36,
      metalness: 0.14,
    }),
  };

  const innerWallMat = new THREE.MeshStandardMaterial({
    color: '#e7e0d6',
    map: plasterPBR.map,
    bumpMap: plasterPBR.bumpMap,
    bumpScale: 0.012,
    roughness: 0.9,
  }); // Salon / Kuchnia / Hol — tynk SPC
  const bedroomAccentMat = new THREE.MeshStandardMaterial({
    color: '#82957f',
    map: plasterPBR.map,
    bumpMap: plasterPBR.bumpMap,
    bumpScale: 0.012,
    roughness: 0.9,
  }); // Ściana akcentowa w sypialni głównej
  const officeAccentMat = new THREE.MeshStandardMaterial({
    color: '#d9cfc2',
    map: plasterPBR.map,
    bumpMap: plasterPBR.bumpMap,
    bumpScale: 0.012,
    roughness: 0.9,
  }); // Osobny odcień ścian w biurze / pokoju dziecka
  const bathTileMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: travertinePBR.map,
    bumpMap: travertinePBR.bumpMap,
    bumpScale: 0.018,
    roughness: 0.42,
    metalness: 0.04,
  }); // Wielkoformatowy trawertyn 60×120 w łazience

  const cabCarcassMat = new THREE.MeshStandardMaterial({ color: '#1e1c1a', roughness: 0.72 });
  const cabFrontLowerMat = new THREE.MeshStandardMaterial({ color: '#393531', roughness: 0.44, metalness: 0.05 });
  const cabFrontUpperMat = new THREE.MeshStandardMaterial({ color: '#dcd2c6', roughness: 0.46, metalness: 0.03 });
  const upperCarcassMat = new THREE.MeshStandardMaterial({ color: '#c4b9ab', roughness: 0.56 });
  const fridgeBodyMat = new THREE.MeshStandardMaterial({ color: '#c4cbd4', roughness: 0.24, metalness: 0.75 });
  const fridgeDoorMat = new THREE.MeshStandardMaterial({ color: '#dce2ea', roughness: 0.2, metalness: 0.82 });
  const kitchenCounterMat = new THREE.MeshStandardMaterial({
    map: oakFurniturePBR.map,
    bumpMap: oakFurniturePBR.bumpMap,
    bumpScale: 0.012,
    color: '#dfb88d',
    roughness: 0.52,
    metalness: 0.03,
  });
  const kitchenBacksplashMat = new THREE.MeshPhysicalMaterial({
    map: createMarbleTexture(),
    bumpMap: null,
    bumpScale: 0.014,
    color: '#ffffff',
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });
  const defaultBacksplashMap = kitchenBacksplashMat.map;

  const WALL_PALETTES = {
    warm_sand: {
      main: '#eee2cf',        // Salon/Hol: Słoneczny jasny piasek
      bedroom: '#c49872',     // Sypialnia główna: Ciepły karmel / glinka
      office: '#dfd2be',      // Biuro / Pokój: Ciepły len
      bath: '#f8efe0',        // Łazienka: Piaskowy trawertyn
      cabLower: '#3b3632',    // Dolna kuchnia: Ciepły grafit-taupe
      cabCarcass: '#211e1b',
      cabUpper: '#dfd4c6',    // Górna kuchnia: Jasny kaszmir
      cabUpperBody: '#cabfb1',
      wardrobe: '#dfd4c6',    // Szafy: Jasny kaszmir
      pillow1: '#cf7426',     // Akcent 1: Ciepły bursztyn/terakota
      pillow2: '#6b8269',     // Akcent 2: Szałwia
      fridgeBody: '#c4cbd4',  // Jasna srebrna lodówka (szczotkowany inox!)
      fridgeDoor: '#dce2ea',
      fridgeMetal: 0.82,
      sofaCushion: '#36261e', // Kanapa w bardzo ciemnym brązie!
      sofaBase: '#261a14',
      bedBlanket: '#cfc0ae',  // Koc/narzuta w sypialni: ciepły kaszmir (pod szafki)
      bedPillowMain: '#e8dfd2',
      bedPillowAccent: '#4d443e',
      handleColor: '#c8a464',
      handleEmissive: '#000000',
      handleEmissiveInt: 0,
      handleRough: 0.3,
      handleMetal: 0.78,
      blackCounter: false,
      marbleTiles: false,
    },
    dark_espresso: {
      main: '#8a7463',        // Salon/Hol: Ciemny orzech / ciepły brąz taupe
      bedroom: '#221712',     // Sypialnia główna: Bardzo ciemny brąz / gorzka czekolada
      office: '#524034',      // Biuro / Pokój: Głęboki ciemny orzech
      bath: '#4c362a',        // Łazienka: Głęboki czekoladowy kamień / ciemny trawertyn
      cabLower: '#343f2c',    // Dolna kuchnia: Głęboka wojskowa zieleń
      cabCarcass: '#21281c',
      cabUpper: '#47543c',    // Górna kuchnia: Wojskowa zieleń / oliwkowe khaki
      cabUpperBody: '#394430',
      wardrobe: '#434f39',    // Szafy w przedpokoju i sypialni: Wojskowa zieleń
      pillow1: '#b85f28',     // Akcent 1: Ciepły koniak
      pillow2: '#46543b',     // Akcent 2: Wojskowa zieleń
      fridgeBody: '#131417',  // Czarna lodówka
      fridgeDoor: '#1a1c20',
      fridgeMetal: 0.45,
      sofaCushion: '#b5a898', // Jasna ciepła kanapa kontrastująca z ciemnym wnętrzem
      sofaBase: '#998b7b',
      bedBlanket: '#414e37',  // Koc/narzuta w sypialni: wojskowa zieleń (pod szafki i szafy!)
      bedPillowMain: '#5a684e',
      bedPillowAccent: '#2c3625',
      handleColor: '#d4af5a',
      handleEmissive: '#261a00',
      handleEmissiveInt: 0.08,
      handleRough: 0.26,
      handleMetal: 0.76,
      blackCounter: true,     // Czarny matowy blat kuchenny!
      marbleTiles: false,
    },
    bold_cobalt: {
      main: '#eef3f7',        // Salon/Hol: Świeża chłodna biel pod kontrast
      bedroom: '#0e1726',     // Sypialnia główna: Bardzo ciemny nocny granat podchodzący pod czerń
      office: '#e1edf5',      // Biuro / Pokój: Bardzo jasny błękit przechodzący w biel
      bath: '#b6cade',        // Łazienka: Chłodny błękitny kamień
      cabLower: '#9ec5e8',    // Dolna kuchnia: Baby blue!
      cabCarcass: '#78a3cc',
      cabUpper: '#a6ccf0',    // Górna kuchnia: Baby blue!
      cabUpperBody: '#86b0d6',
      wardrobe: '#4b6f96',    // Szafy: Elegancki stalowy niebieski!
      pillow1: '#e09f1f',     // Akcent 1: Odważna musztarda!
      pillow2: '#1f4e7d',     // Akcent 2: Królewski kobalt!
      fridgeBody: '#b4beca',
      fridgeDoor: '#cfd8e3',
      fridgeMetal: 0.78,
      sofaCushion: '#a19990',
      sofaBase: '#877f76',
      bedBlanket: '#8fb9e0',  // Koc/narzuta w sypialni: baby blue (pod szafki!)
      bedPillowMain: '#b6d6f2',
      bedPillowAccent: '#4b6f96',
      handleColor: '#f5c542', // Wyraźne, lśniące złoto 18K na uchwytach szaf i szafek!
      handleEmissive: '#593d00',
      handleEmissiveInt: 0.22,
      handleRough: 0.16,
      handleMetal: 0.68,
      blackCounter: false,
      marbleTiles: true,      // Wyraziste płytki marmurowe między szafkami a blatem!
    },
  };

  function applyWallPalette(wallsType) {
    const pal = WALL_PALETTES[wallsType] || WALL_PALETTES.warm_sand;
    innerWallMat.color.set(pal.main);
    bedroomAccentMat.color.set(pal.bedroom);
    officeAccentMat.color.set(pal.office);
    bathTileMat.color.set(pal.bath);
    cabFrontLowerMat.color.set(pal.cabLower);
    cabCarcassMat.color.set(pal.cabCarcass);
    cabFrontUpperMat.color.set(pal.cabUpper);
    upperCarcassMat.color.set(pal.cabUpperBody);
    cabinetWarmMat.color.set(pal.wardrobe);
    pillowMat.color.set(pal.pillow1);
    sagePillowMat.color.set(pal.pillow2);
    fridgeBodyMat.color.set(pal.fridgeBody);
    fridgeDoorMat.color.set(pal.fridgeDoor);
    fridgeDoorMat.metalness = pal.fridgeMetal;
    sofaFabricMat.color.set(pal.sofaCushion);
    sofaBaseMat.color.set(pal.sofaBase);
    bedBlanketMat.color.set(pal.bedBlanket);
    bedPillowMainMat.color.set(pal.bedPillowMain);
    bedPillowAccentMat.color.set(pal.bedPillowAccent);
    brassMat.color.set(pal.handleColor);
    brassMat.emissive.set(pal.handleEmissive);
    brassMat.emissiveIntensity = pal.handleEmissiveInt;
    brassMat.roughness = pal.handleRough;
    brassMat.metalness = pal.handleMetal;
    if (pal.blackCounter) {
      kitchenCounterMat.map = null;
      kitchenCounterMat.bumpMap = null;
      kitchenCounterMat.color.set('#1a1b1f');
      kitchenCounterMat.roughness = 0.28;
      kitchenCounterMat.metalness = 0.12;
    } else {
      kitchenCounterMat.map = oakFurniturePBR.map;
      kitchenCounterMat.bumpMap = oakFurniturePBR.bumpMap;
      kitchenCounterMat.color.set('#dfb88d');
      kitchenCounterMat.roughness = 0.52;
      kitchenCounterMat.metalness = 0.03;
    }
    kitchenCounterMat.needsUpdate = true;

    if (pal.marbleTiles) {
      kitchenBacksplashMat.map = marbleTileSplashPBR.map;
      kitchenBacksplashMat.bumpMap = marbleTileSplashPBR.bumpMap;
      kitchenBacksplashMat.bumpScale = 0.016;
      kitchenBacksplashMat.roughness = 0.1;
      kitchenBacksplashMat.clearcoat = 0.96;
    } else {
      kitchenBacksplashMat.map = defaultBacksplashMap;
      kitchenBacksplashMat.bumpMap = null;
      kitchenBacksplashMat.roughness = 0.16;
      kitchenBacksplashMat.clearcoat = 0.85;
    }
    kitchenBacksplashMat.needsUpdate = true;
  }
  const wallCapMat = new THREE.MeshStandardMaterial({ color: '#b5ada1', roughness: 0.9 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: '#1b1f25', roughness: 0.36, metalness: 0.68 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#c8a464', roughness: 0.28, metalness: 0.86 });
  const roofMetalMat = new THREE.MeshStandardMaterial({
    map: seamRoofPBR.map,
    bumpMap: seamRoofPBR.bumpMap,
    bumpScale: 0.042,
    roughnessMap: seamRoofPBR.roughnessMap,
    roughness: 0.52,
    metalness: 0.52,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#cce7f5',
    roughness: 0.05,
    metalness: 0.06,
    reflectivity: 0.9,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.42,
  });
  const oakAccentMat = new THREE.MeshStandardMaterial({
    map: oakFurniturePBR.map,
    bumpMap: oakFurniturePBR.bumpMap,
    bumpScale: 0.012,
    color: '#dfb88d',
    roughness: 0.52,
    metalness: 0.03,
  });
  const marbleIslandMat = new THREE.MeshPhysicalMaterial({
    map: createMarbleTexture(),
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
  });
  const doorBlackPBR = createBlackModernDoorPBR();
  const doorFrameBlackMat = new THREE.MeshStandardMaterial({ color: '#1a1c20', roughness: 0.44, metalness: 0.14 });
  const doorLeafBlackMat = new THREE.MeshStandardMaterial({
    map: doorBlackPBR.map,
    bumpMap: doorBlackPBR.bumpMap,
    bumpScale: 0.014,
    roughness: 0.42,
    metalness: 0.12,
  });
  const frostedStripMat = new THREE.MeshPhysicalMaterial({
    color: '#e5eaf0',
    emissive: '#ffffff',
    emissiveIntensity: 0.12,
    roughness: 0.25,
    metalness: 0.08,
    clearcoat: 0.6,
  });
  const doorOakMat = new THREE.MeshStandardMaterial({
    map: oakFurniturePBR.map,
    bumpMap: oakFurniturePBR.bumpMap,
    bumpScale: 0.012,
    color: '#e2be94',
    roughness: 0.54,
  });
  const cabinetWarmMat = new THREE.MeshStandardMaterial({ color: '#d9cfc2', roughness: 0.48, metalness: 0.03 }); // Satynowy kaszmir
  const whiteMatteMat = new THREE.MeshStandardMaterial({ color: '#fafaf9', roughness: 0.52 });
  const charcoalCabMat = new THREE.MeshStandardMaterial({ color: '#34302c', roughness: 0.46, metalness: 0.06 }); // Satynowy grafit-taupe
  const fabricMat = new THREE.MeshStandardMaterial({
    map: blanketBouclePBR.map,
    bumpMap: blanketBouclePBR.bumpMap,
    bumpScale: 0.022,
    roughness: 0.92,
  });
  const bedBlanketMat = new THREE.MeshStandardMaterial({
    color: '#cfc0ae',
    map: sofaBouclePBR.map,
    bumpMap: sofaBouclePBR.bumpMap,
    bumpScale: 0.022,
    roughness: 0.92,
  });
  const bedPillowMainMat = new THREE.MeshStandardMaterial({
    color: '#e8dfd2',
    map: sofaBouclePBR.map,
    bumpMap: sofaBouclePBR.bumpMap,
    bumpScale: 0.018,
    roughness: 0.9,
  });
  const bedPillowAccentMat = new THREE.MeshStandardMaterial({
    color: '#4d443e',
    map: sofaBouclePBR.map,
    bumpMap: sofaBouclePBR.bumpMap,
    bumpScale: 0.02,
    roughness: 0.92,
  });
  const sofaFabricMat = new THREE.MeshStandardMaterial({
    color: '#36261e',
    map: sofaBouclePBR.map,
    bumpMap: sofaBouclePBR.bumpMap,
    bumpScale: 0.026,
    roughness: 0.94,
  });
  const sofaBaseMat = new THREE.MeshStandardMaterial({
    color: '#261a14',
    map: sofaBouclePBR.map,
    bumpMap: sofaBouclePBR.bumpMap,
    bumpScale: 0.024,
    roughness: 0.92,
  });
  const rugMat = new THREE.MeshStandardMaterial({
    map: rugWeavePBR.map,
    bumpMap: rugWeavePBR.bumpMap,
    bumpScale: 0.03,
    roughness: 0.96,
  });
  const pillowMat = new THREE.MeshStandardMaterial({ color: '#cf7426', bumpMap: sofaBouclePBR.bumpMap, bumpScale: 0.02, roughness: 0.88 });
  const sagePillowMat = new THREE.MeshStandardMaterial({ color: '#6b8269', bumpMap: sofaBouclePBR.bumpMap, bumpScale: 0.02, roughness: 0.9 });
  const plantLeafMat = new THREE.MeshStandardMaterial({ color: '#3f6e44', roughness: 0.55, metalness: 0.02 });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: '#fef3c7',
    emissive: '#f59e0b',
    emissiveIntensity: 0.72,
    roughness: 0.28,
  });

  // Wymiary domu optymalne pod 3 pomieszczenia w pionie po prawej stronie: 10.0 m × 7.0 m = 70 m²
  const W = 10.0;
  const D = 7.0;
  const H = 2.95;
  const BASE_Y = 0.42;

  const houseRoot = new THREE.Group();

  // Kontenery dla niezależnych warstw konfiguracyjnych
  const slots = {
    foundation: new THREE.Group(),
    shell: new THREE.Group(),
    windows: new THREE.Group(),
    roofPivot: new THREE.Group(), // płynnie unosi się przy roofOpen
    roof: new THREE.Group(),
    solar: new THREE.Group(),
    terrace: new THREE.Group(),
    floor: new THREE.Group(),
    layout: new THREE.Group(),
    kitchen: new THREE.Group(),
    bathroom: new THREE.Group(),
    energySide: new THREE.Group(),
  };

  houseRoot.add(slots.foundation);
  houseRoot.add(slots.shell);
  houseRoot.add(slots.windows);
  houseRoot.add(slots.terrace);
  houseRoot.add(slots.floor);
  houseRoot.add(slots.layout);
  houseRoot.add(slots.kitchen);
  houseRoot.add(slots.bathroom);
  houseRoot.add(slots.energySide);

  slots.roofPivot.add(slots.roof);
  slots.roofPivot.add(slots.solar);
  houseRoot.add(slots.roofPivot);

  const dropIn = new DropInManager();

  function clearGroup(group) {
    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }
  }

  // ============== 1. FUNDAMENT ==============
  function buildFoundation(type) {
    clearGroup(slots.foundation);
    if (type === 'slab') {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(W + 0.35, 0.36, D + 0.35),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.88 })
      );
      slab.position.y = 0.24;
      slab.castShadow = true;
      slab.receiveShadow = true;
      slots.foundation.add(slab);
    } else if (type === 'piers') {
      const pierMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.9 });
      for (let ix = -4.8; ix <= 4.9; ix += 2.4) {
        for (let iz = -2.9; iz <= 3.0; iz += 2.9) {
          const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.36, 12), pierMat);
          pier.position.set(ix, 0.18, iz);
          pier.castShadow = true;
          slots.foundation.add(pier);
        }
      }
      const steelRim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.1, 0.14, D + 0.1), darkSteelMat);
      steelRim.position.y = 0.35;
      steelRim.castShadow = true;
      slots.foundation.add(steelRim);
    } else {
      const heatedSlab = new THREE.Mesh(
        new THREE.BoxGeometry(W + 0.45, 0.4, D + 0.45),
        new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.82 })
      );
      heatedSlab.position.y = 0.22;
      heatedSlab.castShadow = true;
      heatedSlab.receiveShadow = true;
      slots.foundation.add(heatedSlab);

      const thermalStripe = new THREE.Mesh(
        new THREE.BoxGeometry(W + 0.52, 0.1, D + 0.52),
        new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.5 })
      );
      thermalStripe.position.y = 0.12;
      slots.foundation.add(thermalStripe);
    }
  }

  // ============== 2. ŚCIANY ZEWNĘTRZNE (ELEWACJA) ==============
  function buildShell(facadeType, windowsType) {
    clearGroup(slots.shell);
    const extMat = facadeMaterials[facadeType] || facadeMaterials.anthracite;
    const t = 0.22; // grubość ściany izolowanej

    function addWallSegment(w, h, d, x, y, z) {
      // Tablica 6 materiałów [ +X, -X, +Y (przekrój górny), -Y, +Z, -Z ]:
      // Elewacja (extMat) jest WYŁĄCZNIE na zewnętrznej stronie ściany — wewnątrz zawsze ciepły kaszmir SPC!
      let mats;
      if (w === t && x < 0) {
        // Ściana lewa (zewnątrz = -X, wewnątrz = +X)
        mats = [innerWallMat, extMat, wallCapMat, innerWallMat, innerWallMat, innerWallMat];
      } else if (w === t && x > 0) {
        // Ściana prawa (zewnątrz = +X, wewnątrz = -X)
        mats = [extMat, innerWallMat, wallCapMat, innerWallMat, extMat, extMat];
      } else if (d === t && z > 0) {
        // Ściana frontowa / wejściowa (zewnątrz = +Z, wewnątrz = -Z)
        mats = [innerWallMat, innerWallMat, wallCapMat, innerWallMat, extMat, innerWallMat];
      } else {
        // Ściana tylna / ogrodowa (zewnątrz = -Z, wewnątrz = +Z)
        mats = [innerWallMat, innerWallMat, wallCapMat, innerWallMat, innerWallMat, extMat];
      }

      const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
      wallMesh.position.set(x, y, z);
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      slots.shell.add(wallMesh);
    }

    // Ściana lewa (X = -5.0) z oknem między kanapą a kuchnią (Z = -0.90..+0.20, szer. 1.1 m) + pełna ściana prawa (X = +5.0)
    addWallSegment(t, H, 2.6, -W / 2, BASE_Y + H / 2, -2.2);
    addWallSegment(t, 0.95, 1.1, -W / 2, BASE_Y + 0.475, -0.35);
    addWallSegment(t, 0.55, 1.1, -W / 2, BASE_Y + H - 0.275, -0.35);
    addWallSegment(t, H, 3.3, -W / 2, BASE_Y + H / 2, 1.85);
    addWallSegment(t, H, D, W / 2, BASE_Y + H / 2, 0);

    // Ściana WEJŚCIOWA (Z = +3.5, X = -5.0..+5.0) — drzwi wejściowe przy X = +0.05, pełna ściana przy łazience (bez okna)
    addWallSegment(4.35, H, t, -2.825, BASE_Y + H / 2, D / 2);
    // Nadproże nad drzwiami wejściowymi (X = +0.05, szer. 1.4 m z doświetlem)
    addWallSegment(1.4, 0.65, t, 0.05, BASE_Y + H - 0.325, D / 2);
    addWallSegment(4.25, H, t, 2.875, BASE_Y + H / 2, D / 2);

    // Ściana OGRODOWA / TARASOWA (Z = -3.5, X = -5.0..+5.0): drzwi tarasowe + okno biura (X = +0.75) + okno Master Bedroom (X = +3.35)
    if (windowsType === 'standard') {
      addWallSegment(1.0, H, t, -4.5, BASE_Y + H / 2, -D / 2);
      addWallSegment(2.8, 0.85, t, -2.6, BASE_Y + H - 0.425, -D / 2);
      addWallSegment(1.5, H, t, -0.45, BASE_Y + H / 2, -D / 2);
      // Okno biura (Office) na górnej ścianie (X = +0.75, szer. 0.9 m)
      addWallSegment(0.9, 0.95, t, 0.75, BASE_Y + 0.475, -D / 2);
      addWallSegment(0.9, 0.55, t, 0.75, BASE_Y + H - 0.275, -D / 2);
      addWallSegment(1.35, H, t, 1.875, BASE_Y + H / 2, -D / 2);
      // Okno Master Bedroom (X = +3.35, szer. 1.6 m)
      addWallSegment(1.6, 0.9, t, 3.35, BASE_Y + 0.45, -D / 2);
      addWallSegment(1.6, 0.55, t, 3.35, BASE_Y + H - 0.275, -D / 2);
      addWallSegment(0.85, H, t, 4.575, BASE_Y + H / 2, -D / 2);
    } else {
      addWallSegment(0.65, H, t, -4.675, BASE_Y + H / 2, -D / 2);
      addWallSegment(3.8, 0.28, t, -2.45, BASE_Y + H - 0.14, -D / 2);
      addWallSegment(0.85, H, t, -0.125, BASE_Y + H / 2, -D / 2);
      addWallSegment(0.9, 0.95, t, 0.75, BASE_Y + 0.475, -D / 2);
      addWallSegment(0.9, 0.55, t, 0.75, BASE_Y + H - 0.275, -D / 2);
      addWallSegment(1.35, H, t, 1.875, BASE_Y + H / 2, -D / 2);
      addWallSegment(1.6, 0.85, t, 3.35, BASE_Y + 0.425, -D / 2);
      addWallSegment(1.6, 0.45, t, 3.35, BASE_Y + H - 0.225, -D / 2);
      addWallSegment(0.85, H, t, 4.575, BASE_Y + H / 2, -D / 2);
    }

    // Akcentowe okładziny wewnętrzne: szałwia w Master Bedroom + trawertyn w łazience (reszta ścian ma już kaszmir SPC!)
    const rightLinerBed = new THREE.Mesh(new THREE.BoxGeometry(0.04, H - 0.04, 3.65), bedroomAccentMat);
    rightLinerBed.position.set(W / 2 - 0.13, BASE_Y + H / 2, -1.55);
    rightLinerBed.receiveShadow = true;
    slots.shell.add(rightLinerBed);

    const rightLinerBath = new THREE.Mesh(new THREE.BoxGeometry(0.04, H - 0.04, 3.1), bathTileMat);
    rightLinerBath.position.set(W / 2 - 0.13, BASE_Y + H / 2, 1.82);
    rightLinerBath.receiveShadow = true;
    slots.shell.add(rightLinerBath);

    const bottomLinerBath = new THREE.Mesh(new THREE.BoxGeometry(1.66, H - 0.04, 0.04), bathTileMat);
    bottomLinerBath.position.set(4.04, BASE_Y + H / 2, D / 2 - 0.13);
    bottomLinerBath.receiveShadow = true;
    slots.shell.add(bottomLinerBath);

    // Precyzyjne obróbki blacharskie na 4 narożnikach budynku + kinkiety elewacyjne LED góra/dół!
    [
      [-W / 2 - 0.01, -D / 2 - 0.01],
      [W / 2 + 0.01, -D / 2 - 0.01],
      [-W / 2 - 0.01, D / 2 + 0.01],
      [W / 2 + 0.01, D / 2 + 0.01],
    ].forEach(([cx, cz]) => {
      const cornerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, H + 0.02, 0.11), darkSteelMat);
      cornerTrim.position.set(cx, BASE_Y + H / 2, cz);
      cornerTrim.castShadow = true;
      slots.shell.add(cornerTrim);
    });

    const addWallSconce = (sx, sy, sz, outZ) => {
      const body = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.24, 0.1, 2, 0.015), darkSteelMat);
      body.position.set(sx, sy, sz + outZ * 0.05);
      body.castShadow = true;
      const topGlow = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.018, 0.08), lampGlowMat);
      topGlow.position.set(sx, sy + 0.125, sz + outZ * 0.05);
      const botGlow = topGlow.clone();
      botGlow.position.y = sy - 0.125;
      slots.shell.add(body, topGlow, botGlow);
    };
    // 2 kinkiety przy wejściu frontowym + 2 przy strefie tarasu
    addWallSconce(-0.88, BASE_Y + 1.85, D / 2 + 0.11, 1);
    addWallSconce(0.98, BASE_Y + 1.85, D / 2 + 0.11, 1);
    addWallSconce(-4.68, BASE_Y + 1.95, -(D / 2 + 0.11), -1);
    addWallSconce(0.05, BASE_Y + 1.95, -(D / 2 + 0.11), -1);
  }

  // ============== 4. PRZESZKLENIA, DRZWI WEJŚCIOWE 10 CM I ŻALUZJE ==============
  function buildWindows(windowsType) {
    clearGroup(slots.windows);

    function addGlassUnit(w, h, x, y, z, mullions = 1, withBlinds = false, outDir = -1, rotY = 0) {
      const unit = new THREE.Group();
      unit.position.set(x, y, z);
      unit.rotation.y = rotY;

      // Rama zewnętrzna
      const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.08, 0.18), darkSteelMat);
      top.position.y = h / 2;
      const bot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.08, 0.18), darkSteelMat);
      bot.position.y = -h / 2;
      const left = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.18), darkSteelMat);
      left.position.x = -w / 2;
      const right = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.18), darkSteelMat);
      right.position.x = w / 2;
      unit.add(top, bot, left, right);

      // Zewnętrzny aluminiowy parapet pod oknami (dla okien nie sięgających ziemi)
      if (h < 1.95) {
        const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.035, 0.24), darkSteelMat);
        sill.position.set(0, -h / 2 - 0.035, outDir * 0.04);
        sill.castShadow = true;
        unit.add(sill);
      }

      // Szprosy / podziały HS
      for (let i = 1; i <= mullions; i++) {
        const mx = -w / 2 + (w / (mullions + 1)) * i;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.14), darkSteelMat);
        m.position.x = mx;
        unit.add(m);
      }

      // Szyba
      const pane = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.04, 0.04), glassMat);
      unit.add(pane);

      // Żaluzje fasadowe zewnętrzne (opcja premium)
      if (withBlinds) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.22, 0.24), darkSteelMat);
        box.position.set(0, h / 2 + 0.08, outDir * 0.08);
        box.castShadow = true;
        unit.add(box);

        const slatCount = 7;
        for (let s = 0; s < slatCount; s++) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.055, 0.06), darkSteelMat);
          slat.position.set(0, h / 2 - 0.14 - s * 0.095, outDir * 0.13);
          slat.rotation.x = outDir * 0.45;
          slat.castShadow = true;
          unit.add(slat);
        }
      }

      slots.windows.add(unit);
    }

    // --- STRONA WEJŚCIOWA (Z = +3.5): Ciepłe drzwi wejściowe 10 cm (X = +0.05) ---
    const entryGroup = new THREE.Group();
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.44, 2.32, 0.2), darkSteelMat);
    doorFrame.position.set(0.05, BASE_Y + 1.16, D / 2);
    const doorLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 2.22, 0.12),
      new THREE.MeshStandardMaterial({ color: '#1f2329', roughness: 0.38, metalness: 0.35 })
    );
    doorLeaf.position.set(-0.13, BASE_Y + 1.11, D / 2 + 0.05);
    doorLeaf.castShadow = true;

    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 1.15, 10),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.85, roughness: 0.2 })
    );
    handle.position.set(0.21, BASE_Y + 1.15, D / 2 + 0.14);

    const sidelight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.18, 0.05), glassMat);
    sidelight.position.set(0.53, BASE_Y + 1.11, D / 2 + 0.03);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.95), darkSteelMat);
    canopy.position.set(0.05, BASE_Y + 2.48, D / 2 + 0.48);
    canopy.castShadow = true;

    const entryStep = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.24, 0.85),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.88 })
    );
    entryStep.position.set(0.05, 0.18, D / 2 + 0.5);
    entryStep.castShadow = true;
    entryStep.receiveShadow = true;

    entryGroup.add(doorFrame, doorLeaf, handle, sidelight, canopy, entryStep);
    slots.windows.add(entryGroup);

    // --- STRONA OGRODOWA / TARASOWA (Z = -3.5): Wyjście na taras + okno biura + okno Master Bedroom ---
    const blinds = windowsType === 'panoramic_blinds';
    // Okno boczne na lewej ścianie (X = -5.0) między kanapą a zabudową kuchni
    addGlassUnit(1.1, 1.45, -W / 2, BASE_Y + 1.675, -0.35, 0, blinds, -1, Math.PI / 2);
    if (windowsType === 'standard') {
      addGlassUnit(2.8, 2.1, -2.6, BASE_Y + 1.05, -D / 2, 1, false, -1);
      const terraceHandle = new THREE.Mesh(
        new THREE.BoxGeometry(0.035, 0.26, 0.08),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.85, roughness: 0.2 })
      );
      terraceHandle.position.set(-2.52, BASE_Y + 1.02, -D / 2 - 0.11);
      slots.windows.add(terraceHandle);

      addGlassUnit(0.9, 1.45, 0.75, BASE_Y + 1.675, -D / 2, 0, false, -1);
      addGlassUnit(1.6, 1.5, 3.35, BASE_Y + 1.65, -D / 2, 0, false, -1);
    } else {
      addGlassUnit(3.8, 2.66, -2.45, BASE_Y + 1.33, -D / 2, 2, blinds, -1);
      addGlassUnit(0.9, 1.45, 0.75, BASE_Y + 1.675, -D / 2, 0, false, -1);
      addGlassUnit(1.6, 1.65, 3.35, BASE_Y + 1.675, -D / 2, 1, blinds, -1);
    }
  }

  // ============== 3. DACH + 10. FOTOWOLTAIKA ==============
  function buildRoof(roofType, facadeType) {
    clearGroup(slots.roof);
    const extMat = facadeMaterials[facadeType] || facadeMaterials.anthracite;
    const roofY = BASE_Y + H;

    if (roofType === 'shed') {
      // Dach jednospadowy (10.6 × 6.6 m: wyższy od ogrodu Z = -3.35, spadek ku frontowi Z = +3.35)
      const halfD = D / 2 + 0.05;
      const frontH = 0.15;
      const backH = 1.15;
      const wedgeShape = new THREE.Shape();
      wedgeShape.moveTo(-halfD, 0);
      wedgeShape.lineTo(halfD, 0);
      wedgeShape.lineTo(halfD, backH);
      wedgeShape.lineTo(-halfD, frontH);
      wedgeShape.closePath();

      const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: W + 0.04, bevelEnabled: false });
      wedgeGeo.rotateY(Math.PI / 2);
      const wedgeMesh = new THREE.Mesh(wedgeGeo, extMat);
      wedgeMesh.position.set(-(W + 0.04) / 2, roofY, 0);
      wedgeMesh.castShadow = true;
      wedgeMesh.receiveShadow = true;
      slots.roof.add(wedgeMesh);

      const shedAngle = Math.atan2(backH - frontH, halfD * 2);
      const slopeLen = Math.hypot(D + 0.75, ((backH - frontH) / (halfD * 2)) * (D + 0.75));
      const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(W + 0.55, 0.18, slopeLen), roofMetalMat);
      roofDeck.position.set(0, roofY + (frontH + backH) / 2 + 0.09, 0);
      roofDeck.rotation.x = shedAngle;
      roofDeck.castShadow = true;
      roofDeck.receiveShadow = true;
      slots.roof.add(roofDeck);

      const frontEave = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.2, 0.12), darkSteelMat);
      frontEave.position.set(0, roofY + frontH + 0.04, D / 2 + 0.34);
      frontEave.castShadow = true;
      // Rynna okapowa wzdłuż dolnej krawędzi dachu + narożna rura spustowa
      const gutter = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, W + 0.66, 12, 1, false, 0, Math.PI), darkSteelMat);
      gutter.rotation.z = Math.PI / 2;
      gutter.rotation.x = Math.PI / 2;
      gutter.position.set(0, roofY + frontH - 0.05, D / 2 + 0.43);
      const downspout = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, H + 0.2, 10), darkSteelMat);
      downspout.position.set(W / 2 + 0.12, BASE_Y + H / 2, D / 2 + 0.12);
      downspout.castShadow = true;
      const backFascia = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.24, 0.12), darkSteelMat);
      backFascia.position.set(0, roofY + backH + 0.12, -(D / 2 + 0.34));
      backFascia.castShadow = true;
      slots.roof.add(frontEave, gutter, downspout, backFascia);
    } else if (roofType === 'flat') {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, 0.26, D + 0.3), roofMetalMat);
      deck.position.set(0, roofY + 0.13, 0);
      deck.castShadow = true;
      deck.receiveShadow = true;
      slots.roof.add(deck);

      const parapetH = 0.42;
      const pFront = new THREE.Mesh(new THREE.BoxGeometry(W + 0.36, parapetH, 0.22), darkSteelMat);
      pFront.position.set(0, roofY + 0.26 + parapetH / 2, D / 2 + 0.05);
      const pBack = pFront.clone();
      pBack.position.z = -(D / 2 + 0.05);
      const pLeft = new THREE.Mesh(new THREE.BoxGeometry(0.22, parapetH, D + 0.32), darkSteelMat);
      pLeft.position.set(-(W / 2 + 0.07), roofY + 0.26 + parapetH / 2, 0);
      const pRight = pLeft.clone();
      pRight.position.x = W / 2 + 0.07;
      slots.roof.add(pFront, pBack, pLeft, pRight);

      const membrane = new THREE.Mesh(
        new THREE.BoxGeometry(W - 0.1, 0.05, D - 0.1),
        new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.92 })
      );
      membrane.position.set(0, roofY + 0.28, 0);
      membrane.receiveShadow = true;
      slots.roof.add(membrane);
    } else {
      const halfD = D / 2 + 0.05;
      const ridgeH = 1.7;
      const gableShape = new THREE.Shape();
      gableShape.moveTo(-halfD, 0);
      gableShape.lineTo(halfD, 0);
      gableShape.lineTo(0, ridgeH);
      gableShape.closePath();

      const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: W + 0.04, bevelEnabled: false });
      gableGeo.rotateY(Math.PI / 2);
      const gableMesh = new THREE.Mesh(gableGeo, extMat);
      gableMesh.position.set(-(W + 0.04) / 2, roofY, 0);
      gableMesh.castShadow = true;
      slots.roof.add(gableMesh);

      const slopeLen = Math.hypot(halfD + 0.3, ridgeH + 0.14);
      const angle = Math.atan2(ridgeH + 0.14, halfD + 0.3);
      const panelGeo = new THREE.BoxGeometry(W + 0.42, 0.15, slopeLen);

      const frontSlope = new THREE.Mesh(panelGeo, roofMetalMat);
      frontSlope.position.set(0, roofY + ridgeH / 2 + 0.04, (halfD + 0.22) / 2);
      frontSlope.rotation.x = angle;
      frontSlope.castShadow = true;
      frontSlope.receiveShadow = true;
      slots.roof.add(frontSlope);

      const backSlope = new THREE.Mesh(panelGeo, roofMetalMat);
      backSlope.position.set(0, roofY + ridgeH / 2 + 0.04, -(halfD + 0.22) / 2);
      backSlope.rotation.x = -angle;
      backSlope.castShadow = true;
      backSlope.receiveShadow = true;
      slots.roof.add(backSlope);
    }
  }

  function buildEnergySystems(energyType, roofType) {
    clearGroup(slots.solar);
    clearGroup(slots.energySide);

    const roofY = BASE_Y + H;

    if (energyType === 'heatpump' || energyType === 'eco_solar') {
      // Jednostka zewnętrzna pompy ciepła przy prawej elewacji — pod sypialnią (nie zasłania okna biura!)
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.12, 1.3),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.9 })
      );
      pad.position.set(W / 2 + 0.6, 0.06, -2.2);
      slots.energySide.add(pad);

      const unit = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.95, 1.05),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45, metalness: 0.2 })
      );
      unit.position.set(W / 2 + 0.6, 0.6, -2.2);
      unit.castShadow = true;
      slots.energySide.add(unit);

      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 20), darkSteelMat);
      fan.rotation.z = Math.PI / 2;
      fan.position.set(W / 2 + 0.83, 0.65, -2.2);
      slots.energySide.add(fan);
    }

    if (energyType === 'eco_solar') {
      const battery = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 1.05, 0.65),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35, metalness: 0.15 })
      );
      battery.position.set(W / 2 + 0.2, 1.35, 2.35);
      battery.castShadow = true;
      slots.energySide.add(battery);

      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.35, 0.05),
        new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 0.8 })
      );
      led.position.set(W / 2 + 0.32, 1.45, 2.35);
      slots.energySide.add(led);

      // 14 paneli fotowoltaicznych na dachu!
      const pvMat = new THREE.MeshStandardMaterial({
        map: textures.solar,
        roughness: 0.22,
        metalness: 0.55,
      });

      if (roofType === 'shed') {
        // 14 paneli płasko na połaci dachu jednospadowego (spadek ku frontowi)
        const frontH = 0.15;
        const backH = 1.15;
        const shedAngle = Math.atan2(backH - frontH, 7.1);
        const xs = [-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9];
        xs.forEach((px) => {
          [-1.4, 1.4].forEach((pz) => {
            const yOnSlope = roofY + (frontH + backH) / 2 + 0.21 - pz * Math.tan(shedAngle);
            const panel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 1.65), pvMat);
            panel.position.set(px, yOnSlope, pz);
            panel.rotation.x = shedAngle;
            panel.castShadow = true;
            slots.solar.add(panel);
          });
        });
      } else if (roofType === 'flat') {
        // 2 rzędy paneli na stelażach na dachu płaskim
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 6; col++) {
            const panel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 1.65), pvMat);
            panel.position.set(-3.45 + col * 1.35, roofY + 0.62, -1.35 + row * 2.5);
            panel.rotation.x = 0.28;
            panel.castShadow = true;
            slots.solar.add(panel);
          }
        }
      } else {
        // Panele na południowej połaci dachu dwuspadowego (omijają ewentualne okna połaciowe)
        const ridgeH = 1.75;
        const angle = Math.atan2(ridgeH + 0.14, 3.85);
        const xs =
          roofType === 'gable_skylight'
            ? [-4.0, -0.3, 3.7]
            : [-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9];

        xs.forEach((px) => {
          [0.95, 2.65].forEach((pz) => {
            const yOnSlope = roofY + ridgeH + 0.18 - pz * Math.tan(angle);
            const panel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 1.48), pvMat);
            panel.position.set(px, yOnSlope, pz);
            panel.rotation.x = angle;
            panel.castShadow = true;
            slots.solar.add(panel);
          });
        });
      }
    }
  }

  // ============== 5. TARAS I PERGOLA (STRONA OGRODOWA Z = -3.5) ==============
  function buildTerrace(terraceType) {
    clearGroup(slots.terrace);
    if (terraceType === 'none') return;

    const deckMat = new THREE.MeshStandardMaterial({
      map: deckWoodPBR.map,
      bumpMap: deckWoodPBR.bumpMap,
      bumpScale: 0.03,
      roughnessMap: deckWoodPBR.roughnessMap,
      roughness: 0.76,
    });
    const isPergola = terraceType === 'pergola';
    const deckW = isPergola ? 8.2 : 6.6;
    const deckD = isPergola ? 3.2 : 2.6;
    const deckCenterZ = -(D / 2 + deckD / 2 + 0.08);

    const deck = new THREE.Mesh(new RoundedBoxGeometry(deckW, 0.18, deckD, 2, 0.015), deckMat);
    deck.position.set(-0.9, 0.32, deckCenterZ);
    deck.castShadow = true;
    deck.receiveShadow = true;
    slots.terrace.add(deck);

    // Stopień zejściowy do ogrodu
    const step = new THREE.Mesh(new RoundedBoxGeometry(deckW * 0.55, 0.14, 0.42, 2, 0.012), deckMat);
    step.position.set(-0.9, 0.15, -(D / 2 + deckD + 0.25));
    step.castShadow = true;
    slots.terrace.add(step);

    if (isPergola) {
      const pH = 2.78;
      const pX = -0.9;
      const pZ = deckCenterZ;
      const postGeo = new THREE.BoxGeometry(0.14, pH, 0.14);

      // 4 słupy pergoli
      [
        [pX - deckW / 2 + 0.18, pZ - deckD / 2 + 0.18],
        [pX + deckW / 2 - 0.18, pZ - deckD / 2 + 0.18],
        [pX - deckW / 2 + 0.18, pZ + deckD / 2 - 0.12],
        [pX + deckW / 2 - 0.18, pZ + deckD / 2 - 0.12],
      ].forEach(([x, z]) => {
        const post = new THREE.Mesh(postGeo, darkSteelMat);
        post.position.set(x, 0.41 + pH / 2, z);
        post.castShadow = true;
        slots.terrace.add(post);
      });

      // Rama górna pergoli
      const topOuter = new THREE.Mesh(new THREE.BoxGeometry(deckW - 0.2, 0.16, 0.14), darkSteelMat);
      topOuter.position.set(pX, 0.41 + pH, pZ - deckD / 2 + 0.18);
      topOuter.castShadow = true;
      const topInner = topOuter.clone();
      topInner.position.z = pZ + deckD / 2 - 0.12;
      const topLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, deckD - 0.2), darkSteelMat);
      topLeft.position.set(pX - deckW / 2 + 0.18, 0.41 + pH, pZ);
      const topRight = topLeft.clone();
      topRight.position.x = pX + deckW / 2 - 0.18;
      slots.terrace.add(topOuter, topInner, topLeft, topRight);

      // Lamele dachowe pergoli
      const louverCount = 13;
      for (let i = 0; i < louverCount; i++) {
        const lx = pX - deckW / 2 + 0.55 + (i * (deckW - 1.1)) / (louverCount - 1);
        const louver = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, deckD - 0.35), darkSteelMat);
        louver.position.set(lx, 0.41 + pH, pZ);
        louver.rotation.z = 0.25;
        louver.castShadow = true;
        slots.terrace.add(louver);
      }

      // Zestaw wypoczynkowy tarasowy (stolik z ramą stalową + miękka sofa ogrodowa z poduchami)
      const tableTop = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.045, 0.72, 2, 0.012), oakAccentMat);
      tableTop.position.set(pX, 0.78, pZ - 0.2);
      tableTop.castShadow = true;
      [-0.58, 0.58].forEach((tx) => {
        const legFrame = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.66), darkSteelMat);
        legFrame.position.set(pX + tx, 0.59, pZ - 0.2);
        slots.terrace.add(legFrame);
      });
      slots.terrace.add(tableTop);

      const benchFrame = new THREE.Mesh(new RoundedBoxGeometry(2.14, 0.16, 0.74, 2, 0.02), darkSteelMat);
      benchFrame.position.set(pX, 0.52, pZ + 0.75);
      const benchSeat = new THREE.Mesh(new RoundedBoxGeometry(2.04, 0.16, 0.68, 4, 0.05), sofaFabricMat);
      benchSeat.position.set(pX, 0.66, pZ + 0.74);
      benchSeat.castShadow = true;
      const benchBack = new THREE.Mesh(new RoundedBoxGeometry(2.04, 0.36, 0.16, 4, 0.06), sofaFabricMat);
      benchBack.position.set(pX, 0.88, pZ + 1.02);
      benchBack.rotation.x = -0.14;
      benchBack.castShadow = true;
      slots.terrace.add(benchFrame, benchSeat, benchBack);
    }
  }

  // ============== 8. PODŁOGA WNĘTRZA ==============
  function buildFloor(floorType) {
    clearGroup(slots.floor);
    const mat = floorMaterials[floorType] || floorMaterials.oak;
    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(W - 0.22, 0.06, D - 0.22), mat);
    floorMesh.position.set(0, BASE_Y + 0.03, 0);
    floorMesh.receiveShadow = true;
    slots.floor.add(floorMesh);
  }

  // ============== 6. UKŁAD ŚCIAN, DRZWI WEWNĘTRZNE I PEŁNE MEBLE (REALNY RZUT 10.6 × 6.6 m) ==============
  function buildLayout(layoutType, windowsType = 'standard') {
    clearGroup(slots.layout);
    const y0 = BASE_Y + 0.06;
    const wallH = 2.6;
    const wallY = y0 + wallH / 2;

    function addPartition(w, d, x, z, isGlass = false, customMat = null) {
      const mat = isGlass ? glassMat : customMat || innerWallMat;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), mat);
      m.position.set(x, wallY, z);
      m.castShadow = !isGlass;
      m.receiveShadow = true;
      slots.layout.add(m);

      // Wyraźna górna krawędź przekroju ścianki (świetna czytelność w rzucie z góry!)
      if (!isGlass) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, 0.03, d + 0.01), wallCapMat);
        cap.position.set(x, y0 + wallH + 0.015, z);
        slots.layout.add(cap);
      } else {
        const frameTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.08, d + 0.04), darkSteelMat);
        frameTop.position.set(x, y0 + wallH, z);
        const frameMid = new THREE.Mesh(new THREE.BoxGeometry(0.05, wallH, d + 0.04), darkSteelMat);
        frameMid.position.set(x, wallY, z);
        slots.layout.add(frameTop, frameMid);
      }
    }

    // Nowoczesne czarne matowe drzwi wewnętrzne z 6 poziomymi przeszkleniami (dokładnie ze zdjęcia!)
    function addInteriorDoor(x, z, rotY = 0, swingAngle = 0.55, innerRoomMat = null, innerFace = '-z') {
      const doorW = 0.84;
      const doorH = 2.08;
      const group = new THREE.Group();
      group.position.set(x, y0, z);
      group.rotation.y = rotY;

      // Czarna matowa ościeżnica opaskowa
      const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.075, doorH, 0.19), doorFrameBlackMat);
      jambL.position.set(-doorW / 2, doorH / 2, 0);
      const jambR = jambL.clone();
      jambR.position.x = doorW / 2;
      const header = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.15, 0.08, 0.19), doorFrameBlackMat);
      header.position.set(0, doorH, 0);
      // Nadproże ściany nad drzwiami (strona od pokoju/łazienki w kolorze danego pomieszczenia, strona korytarza w kolorze korytarza!)
      const lintelMats = innerRoomMat
        ? [
            innerWallMat,
            innerWallMat,
            wallCapMat,
            innerWallMat,
            innerFace === '+z' ? innerRoomMat : innerWallMat,
            innerFace === '-z' ? innerRoomMat : innerWallMat,
          ]
        : innerWallMat;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.08, wallH - doorH, 0.14), lintelMats);
      lintel.position.set(0, doorH + (wallH - doorH) / 2, 0);
      if (innerRoomMat) {
        const linerH = wallH - doorH - 0.06;
        const lintelLiner = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.08, linerH, 0.025), innerRoomMat);
        lintelLiner.position.set(0, doorH + 0.04 + linerH / 2, innerFace === '+z' ? 0.082 : -0.082);
        lintelLiner.receiveShadow = true;
        group.add(lintelLiner);
      }
      const lintelCap = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.09, 0.03, 0.15), wallCapMat);
      lintelCap.position.set(0, wallH + 0.015, 0);

      // Uchylone skrzydło drzwi na zawiasie (pokazuje kierunek otwierania)
      const pivot = new THREE.Group();
      pivot.position.set(-doorW / 2 + 0.035, 0, 0);
      pivot.rotation.y = swingAngle;

      const leafW = doorW - 0.07;
      const leafH = doorH - 0.03;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.044), doorLeafBlackMat);
      leaf.position.set(leafW / 2, leafH / 2, 0);
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      pivot.add(leaf);

      // 6 poziomych wąskich przeszkleń z satynowego szkła (widoczne z obu stron skrzydła!)
      const stripW = leafW - 0.22;
      [0.36, 0.65, 0.94, 1.23, 1.52, 1.81].forEach((sy) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(stripW, 0.03, 0.048), frostedStripMat);
        strip.position.set(leafW / 2, sy, 0);
        pivot.add(strip);
      });

      // 3 subtelne chromowane zawiasy po stronie zawiasowej
      const hingeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.25 });
      [0.32, 1.04, 1.76].forEach((hy) => {
        const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 8), hingeMat);
        hinge.position.set(0.004, hy, 0.026);
        pivot.add(hinge);
      });

      // Czarna matowa klamka na kwadratowej rozecie + dolny szyld zamka z obu stron
      const handleX = leafW - 0.08;
      [-0.03, 0.03].forEach((hz) => {
        const rosette = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.052, 0.012), darkSteelMat);
        rosette.position.set(handleX, 1.0, hz);
        const keyhole = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.048, 0.01), darkSteelMat);
        keyhole.position.set(handleX, 0.91, hz);
        const lever = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.018), darkSteelMat);
        lever.position.set(handleX - 0.048, 1.0, hz + (hz > 0 ? 0.025 : -0.025));
        const neck = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.03), darkSteelMat);
        neck.position.set(handleX, 1.0, hz + (hz > 0 ? 0.014 : -0.014));
        pivot.add(rosette, keyhole, lever, neck);
      });

      group.add(jambL, jambR, header, lintel, lintelCap, pivot);
      slots.layout.add(group);
    }

    // Realistyczna zabudowa stolarska na wymiar (cokół, pawlacze, fazowane fronty, długie uchwyty, lustro i wnęka z siedziskiem!)
    const wardrobeMirrorMat = new THREE.MeshPhysicalMaterial({
      map: createMirrorTexture(),
      roughness: 0.03,
      metalness: 0.86,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
    });

    function addWardrobe(w, d, x, z, frontAxis = '-z', style = 'master') {
      const g = new THREE.Group();
      g.position.set(x, y0, z);

      // Kanoniczna lokalna orientacja: szerokość = span (oś X), głębokość = dep (oś Z), front zawsze skierowany w +Z!
      const isXFront = frontAxis === 'x' || frontAxis === '-x';
      const span = isXFront ? d : w;
      const dep = isXFront ? w : d;
      if (frontAxis === '-z') g.rotation.y = Math.PI;
      else if (frontAxis === '-x') g.rotation.y = -Math.PI / 2;
      else if (frontAxis === 'x') g.rotation.y = Math.PI / 2;

      const totalH = 2.34;
      const plinthH = 0.09;
      const transomY = 1.88; // wysokość linii pawlacza górnego
      const doorThick = 0.026;
      const gap = 0.014;
      const bodyD = dep - doorThick;
      const bodyZ = -doorThick / 2;
      const frontZ = dep / 2 - doorThick / 2;

      // Cofnięty cokół dolny + ciemna linia cienia pod szafą + dębowy wieniec górny
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(span - 0.04, plinthH, dep - 0.08), cabCarcassMat);
      plinth.position.set(0, plinthH / 2, -0.02);
      const topCrown = new THREE.Mesh(new RoundedBoxGeometry(span + 0.015, 0.036, dep + 0.015, 2, 0.008), oakAccentMat);
      topCrown.position.set(0, totalH, 0);
      topCrown.castShadow = true;
      g.add(plinth, topCrown);

      // Pomocnik: długi mosiężny/złoty uchwyt pionowy z 2 wspornikami
      const addLongHandle = (hx, hy, hLen = 0.64) => {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.0115, hLen, 12), brassMat);
        bar.position.set(hx, hy, dep / 2 + 0.025);
        [-hLen * 0.36, hLen * 0.36].forEach((oy) => {
          const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.026, 8), brassMat);
          pin.rotation.x = Math.PI / 2;
          pin.position.set(hx, hy + oy, dep / 2 + 0.012);
          g.add(pin);
        });
        g.add(bar);
      };

      // Pomocnik: pojedyncze fazowane skrzydło drzwi + górny pawlacz + opcjonalne pełnowymiarowe lustro
      const addDoorBay = (cx, bw, handleSide = 1, withMirror = false) => {
        const lowerH = transomY - plinthH;
        const upperH = totalH - 0.018 - transomY;
        const lowerDoor = new THREE.Mesh(
          new RoundedBoxGeometry(bw - gap, lowerH - gap, doorThick, 2, 0.006),
          cabinetWarmMat
        );
        lowerDoor.position.set(cx, plinthH + lowerH / 2, frontZ);
        lowerDoor.castShadow = true;
        lowerDoor.receiveShadow = true;

        const upperDoor = new THREE.Mesh(
          new RoundedBoxGeometry(bw - gap, upperH - gap, doorThick, 2, 0.006),
          cabinetWarmMat
        );
        upperDoor.position.set(cx, transomY + upperH / 2, frontZ);
        upperDoor.castShadow = true;
        g.add(lowerDoor, upperDoor);

        if (withMirror) {
          const mFrame = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.08, lowerH - 0.14, 0.012), darkSteelMat);
          mFrame.position.set(cx, plinthH + lowerH / 2, dep / 2 + 0.004);
          const mGlass = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.11, lowerH - 0.17, 0.014), wardrobeMirrorMat);
          mGlass.position.set(cx, plinthH + lowerH / 2, dep / 2 + 0.005);
          g.add(mFrame, mGlass);
        }

        const hx = cx + handleSide * (bw / 2 - 0.065);
        addLongHandle(hx, 1.12, 0.62);
      };

      if (style === 'hallway') {
        // SZAFA W PRZEDPOKOJU: po jednej stronie 2 skrzydła szafy (jedno z dużym lustrem!), po drugiej tapicerowana wnęka z siedziskiem, lamelami i wieszakami!
        const nicheW = 0.68;
        const closedW = span - nicheW;
        const closedCenterX = -nicheW / 2;
        const nicheCenterX = closedW / 2;

        // Korpus części zamkniętej (ciemne wnętrze dla wyraźnych szczelin między drzwiami)
        const closedBody = new THREE.Mesh(new THREE.BoxGeometry(closedW - 0.01, totalH - plinthH - 0.01, bodyD), cabCarcassMat);
        closedBody.position.set(closedCenterX, plinthH + (totalH - plinthH) / 2, bodyZ);
        closedBody.castShadow = true;
        g.add(closedBody);

        const bayW = closedW / 2;
        addDoorBay(closedCenterX - bayW / 2, bayW, 1, false);
        addDoorBay(closedCenterX + bayW / 2, bayW, -1, true); // Pełnowymiarowe lustro wejściowe!

        // Wnęka wejściowa z dębowymi lamelami, siedziskiem tapicerowanym, szufladą na buty, wieszakami i pawlacza górnym!
        const nicheBack = new THREE.Mesh(new THREE.BoxGeometry(nicheW, totalH - plinthH, 0.04), oakAccentMat);
        nicheBack.position.set(nicheCenterX, plinthH + (totalH - plinthH) / 2, -dep / 2 + 0.02);
        const nicheSideR = new THREE.Mesh(new THREE.BoxGeometry(0.035, totalH - plinthH, dep), cabinetWarmMat);
        nicheSideR.position.set(span / 2 - 0.0175, plinthH + (totalH - plinthH) / 2, 0);
        // Dolna szafka/szuflada na buty pod siedziskiem (wys. 0.42 m)
        const shoeBox = new THREE.Mesh(new THREE.BoxGeometry(nicheW - 0.03, 0.34, bodyD), cabCarcassMat);
        shoeBox.position.set(nicheCenterX, plinthH + 0.17, bodyZ);
        const shoeFront = new THREE.Mesh(new RoundedBoxGeometry(nicheW - 0.04, 0.32, doorThick, 2, 0.006), cabinetWarmMat);
        shoeFront.position.set(nicheCenterX, plinthH + 0.17, frontZ);
        const shoePull = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.014, 0.022), brassMat);
        shoePull.position.set(nicheCenterX, plinthH + 0.27, dep / 2 + 0.011);
        // Miękka tapicerowana poducha siedziska + mała poduszka oparciowa
        const seatPad = new THREE.Mesh(new RoundedBoxGeometry(nicheW - 0.05, 0.085, dep - 0.05, 3, 0.03), sofaFabricMat);
        seatPad.position.set(nicheCenterX, plinthH + 0.38, 0.01);
        seatPad.castShadow = true;
        // Dębowe pionowe lamele w tle wnęki + 4 czarne wieszaki na kurtki
        for (let s = 0; s < 6; s++) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.38, 0.028), oakAccentMat);
          slat.position.set(nicheCenterX - nicheW / 2 + 0.08 + s * 0.1, 1.18, -dep / 2 + 0.055);
          g.add(slat);
        }
        for (let h = 0; h < 4; h++) {
          const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.045, 8), darkSteelMat);
          hook.rotation.x = Math.PI / 2;
          hook.position.set(nicheCenterX - 0.21 + h * 0.14, 1.56, -dep / 2 + 0.085);
          g.add(hook);
        }
        // Górny pawlacz nad wnęką + ciepły pasek LED oświetlający siedzisko!
        const nicheTopBox = new THREE.Mesh(new THREE.BoxGeometry(nicheW - 0.02, totalH - transomY - 0.01, bodyD), cabCarcassMat);
        nicheTopBox.position.set(nicheCenterX, transomY + (totalH - transomY) / 2, bodyZ);
        const nicheTopDoor = new THREE.Mesh(
          new RoundedBoxGeometry(nicheW - gap - 0.02, totalH - 0.018 - transomY - gap, doorThick, 2, 0.006),
          cabinetWarmMat
        );
        nicheTopDoor.position.set(nicheCenterX, transomY + (totalH - 0.018 - transomY) / 2, frontZ);
        const nicheLed = new THREE.Mesh(new THREE.BoxGeometry(nicheW - 0.08, 0.016, 0.03), lampGlowMat);
        nicheLed.position.set(nicheCenterX, transomY - 0.008, -0.05);

        g.add(nicheBack, nicheSideR, shoeBox, shoeFront, shoePull, seatPad, nicheTopBox, nicheTopDoor, nicheLed);
      } else {
        // SZAFA W SYPIALNI (Master / Pokój dziecka): 3 wyraźne moduły drzwi z pawlacami, lustrem na środku i długimi mosiężnymi uchwytami!
        const body = new THREE.Mesh(new THREE.BoxGeometry(span - 0.01, totalH - plinthH - 0.01, bodyD), cabCarcassMat);
        body.position.set(0, plinthH + (totalH - plinthH) / 2, bodyZ);
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);

        // Boczne pełne policzki szafy w kolorze zabudowy (ładne wykończenie boków!)
        [-span / 2 + 0.015, span / 2 - 0.015].forEach((sx) => {
          const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.03, totalH - plinthH, dep), cabinetWarmMat);
          sidePanel.position.set(sx, plinthH + (totalH - plinthH) / 2, 0);
          g.add(sidePanel);
        });

        const doorCount = 3;
        const bayW = (span - 0.04) / doorCount;
        for (let i = 0; i < doorCount; i++) {
          const cx = -(span - 0.04) / 2 + bayW * (i + 0.5);
          const handleSide = i === 0 ? 1 : i === 1 ? -1 : -1;
          const hasMirror = style === 'master' && i === 1; // Środkowe drzwi w Master Bedroom z lustrem!
          addDoorBay(cx, bayW, handleSide, hasMirror);
        }
      }

      slots.layout.add(g);
    }

    function addPlant(x, z, scale = 1) {
      const p = new THREE.Group();
      p.position.set(x, y0, z);

      // Profilowana donica ceramiczna (LatheGeometry — bez kanciastego walca!)
      const potPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.13, 0.0),
        new THREE.Vector2(0.165, 0.14),
        new THREE.Vector2(0.19, 0.28),
        new THREE.Vector2(0.185, 0.35),
        new THREE.Vector2(0.165, 0.35),
        new THREE.Vector2(0.16, 0.3),
      ];
      const pot = new THREE.Mesh(
        new THREE.LatheGeometry(potPts, 20),
        new THREE.MeshStandardMaterial({ color: '#ddd6cd', roughness: 0.68 })
      );
      pot.castShadow = true;
      pot.receiveShadow = true;
      p.add(pot);

      const soil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.02, 16),
        new THREE.MeshStandardMaterial({ color: '#3b2b1e', roughness: 0.98 })
      );
      soil.position.y = 0.3;
      p.add(soil);

      // Organiczne łodygi i rozłożyste liście fikusa / monstery w 2 odcieniach zieleni
      const leafMat2 = new THREE.MeshStandardMaterial({ color: '#4d8251', roughness: 0.48, metalness: 0.04 });
      const stemMat = new THREE.MeshStandardMaterial({ color: '#365536', roughness: 0.8 });
      const leafCount = 9;
      for (let i = 0; i < leafCount; i++) {
        const ang = (i / leafCount) * Math.PI * 2 + (i % 2) * 0.22;
        const height = 0.26 + (i % 3) * 0.14;
        const reach = 0.11 + (i % 3) * 0.065;

        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, height, 6), stemMat);
        stem.position.set(Math.cos(ang) * reach * 0.45, 0.3 + height * 0.48, Math.sin(ang) * reach * 0.45);
        stem.rotation.z = -Math.cos(ang) * 0.32;
        stem.rotation.x = Math.sin(ang) * 0.32;
        p.add(stem);

        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), i % 2 === 0 ? plantLeafMat : leafMat2);
        leaf.scale.set(1.25, 0.14, 0.78);
        leaf.position.set(Math.cos(ang) * reach, 0.3 + height * 0.94, Math.sin(ang) * reach);
        leaf.rotation.y = -ang;
        leaf.rotation.z = -0.35 - (i % 2) * 0.22;
        leaf.castShadow = true;
        p.add(leaf);
      }
      p.scale.setScalar(scale);
      slots.layout.add(p);
    }

    function addBed(x, z, rotY = 0, small = false) {
      const bed = new THREE.Group();
      bed.position.set(x, y0, z);
      bed.rotation.y = rotY;
      const bw = small ? 1.2 : 1.7;
      const bd = 2.04;

      // Miękki tkany dywan pod łóżkiem
      const bedRug = new THREE.Mesh(new RoundedBoxGeometry(bw + 0.75, 0.018, bd + 0.45, 2, 0.008), rugMat);
      bedRug.position.set(0, 0.009, 0.1);
      bedRug.receiveShadow = true;
      bed.add(bedRug);

      // Tapicerowany zagłówek z miękkimi pionowymi przeszyciami (panele bouclé)
      const panelCount = small ? 4 : 6;
      const panelW = (bw + 0.08) / panelCount;
      for (let i = 0; i < panelCount; i++) {
        const panel = new THREE.Mesh(new RoundedBoxGeometry(panelW - 0.014, 1.02, 0.11, 3, 0.04), sofaFabricMat);
        panel.position.set(-(bw + 0.08) / 2 + panelW * (i + 0.5), 0.56, -bd / 2 + 0.055);
        panel.castShadow = true;
        bed.add(panel);
      }

      // Zaokrąglona dębowa rama łóżka na nóżkach + puszysty materac + miękka kołdra z wywinięciem
      const base = new THREE.Mesh(new RoundedBoxGeometry(bw, 0.24, bd, 3, 0.03), oakAccentMat);
      base.position.y = 0.2;
      base.castShadow = true;
      base.receiveShadow = true;
      [
        [-bw / 2 + 0.08, -bd / 2 + 0.08],
        [bw / 2 - 0.08, -bd / 2 + 0.08],
        [-bw / 2 + 0.08, bd / 2 - 0.08],
        [bw / 2 - 0.08, bd / 2 - 0.08],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.09, 8), darkSteelMat);
        leg.position.set(lx, 0.045, lz);
        bed.add(leg);
      });

      const mattress = new THREE.Mesh(new RoundedBoxGeometry(bw - 0.06, 0.22, bd - 0.06, 4, 0.06), whiteMatteMat);
      mattress.position.y = 0.41;
      mattress.castShadow = true;
      const blanket = new THREE.Mesh(new RoundedBoxGeometry(bw + 0.02, 0.24, bd * 0.62, 4, 0.07), bedBlanketMat);
      blanket.position.set(0, 0.43, 0.34);
      blanket.castShadow = true;
      const duvetFold = new THREE.Mesh(new RoundedBoxGeometry(bw + 0.03, 0.08, 0.22, 4, 0.035), bedPillowMainMat);
      duvetFold.position.set(0, 0.535, -0.2);

      // Puszyste, organiczne poduszki dopasowane kolorystycznie do zabudowy / szafek!
      const addBedPillow = (px, py, pz, sx, sy, sz, mat, tilt = -0.18) => {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), mat);
        p.scale.set(sx, sy, sz);
        p.position.set(px, py, pz);
        p.rotation.x = tilt;
        p.castShadow = true;
        bed.add(p);
      };

      if (small) {
        addBedPillow(0, 0.58, -bd / 2 + 0.34, 1.45, 0.42, 0.85, bedPillowMainMat, -0.2);
        addBedPillow(0, 0.6, -bd / 2 + 0.56, 0.9, 0.36, 0.56, bedPillowAccentMat, -0.35);
      } else {
        addBedPillow(-0.38, 0.58, -bd / 2 + 0.34, 1.38, 0.42, 0.85, bedPillowMainMat, -0.2);
        addBedPillow(0.38, 0.58, -bd / 2 + 0.34, 1.38, 0.42, 0.85, bedPillowMainMat, -0.2);
        addBedPillow(0, 0.6, -bd / 2 + 0.58, 1.15, 0.36, 0.52, bedPillowAccentMat, -0.36);

        // 2 szafki nocne na nóżkach z mosiężnymi uchwytami i lampkami z abażurem
        [-bw / 2 - 0.29, bw / 2 + 0.29].forEach((nx) => {
          const ns = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.36, 0.38, 2, 0.015), oakAccentMat);
          ns.position.set(nx, 0.28, -bd / 2 + 0.24);
          ns.castShadow = true;
          const nsPull = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.014, 0.02), brassMat);
          nsPull.position.set(nx, 0.36, -bd / 2 + 0.44);
          const nsLeg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.11, 8), darkSteelMat);
          nsLeg1.position.set(nx - 0.16, 0.055, -bd / 2 + 0.38);
          const nsLeg2 = nsLeg1.clone();
          nsLeg2.position.x = nx + 0.16;
          const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.12, 12), brassMat);
          lampStem.position.set(nx, 0.52, -bd / 2 + 0.24);
          const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 0.16, 18), lampGlowMat);
          lampShade.position.set(nx, 0.64, -bd / 2 + 0.24);
          bed.add(ns, nsPull, nsLeg1, nsLeg2, lampStem, lampShade);
        });
      }

      bed.add(base, mattress, blanket, duvetFold);
      slots.layout.add(bed);
    }

    // ================= 1. ŚCIANKA TV (ODDZIALA SALON OD BIURA) + SZAFY W HOLU (NOWY SZKIC!) =================
    // Ścianka działowa między salonem a biurem (X = -0.35, Z = -3.38..+0.25)
    addPartition(0.14, 3.63, -0.35, -1.565);

    // Lamele dębowe + szafka RTV z podziałami i soundbarem + 85" TV po lewej stronie ścianki
    for (let s = 0; s < 14; s++) {
      const slat = new THREE.Mesh(new RoundedBoxGeometry(0.036, 2.48, 0.06, 2, 0.008), oakAccentMat);
      slat.position.set(-0.44, y0 + 1.24, -3.1 + s * 0.175);
      slat.castShadow = true;
      slots.layout.add(slat);
    }
    const tvConsole = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.32, 2.35, 2, 0.015), charcoalCabMat);
    tvConsole.position.set(-0.66, y0 + 0.28, -2.0);
    tvConsole.castShadow = true;
    tvConsole.receiveShadow = true;
    const tvTopTrim = new THREE.Mesh(new RoundedBoxGeometry(0.43, 0.025, 2.37, 2, 0.008), oakAccentMat);
    tvTopTrim.position.set(-0.66, y0 + 0.445, -2.0);
    // 4 nóżki + podziały frontów szafki RTV + soundbar
    [-3.05, -0.95].forEach((tz) => {
      [-0.82, -0.5].forEach((tx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.011, 0.13, 8), darkSteelMat);
        leg.position.set(tx, y0 + 0.065, tz);
        slots.layout.add(leg);
      });
    });
    [-2.58, -2.0, -1.42].forEach((dz) => {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.29, 0.012), darkSteelMat);
      seam.position.set(-0.87, y0 + 0.28, dz);
      const knob = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.11), brassMat);
      knob.position.set(-0.88, y0 + 0.38, dz + 0.29);
      slots.layout.add(seam, knob);
    });
    const soundbar = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.065, 1.12, 3, 0.02), darkSteelMat);
    soundbar.position.set(-0.65, y0 + 0.49, -2.0);
    const tvFrame = new THREE.Mesh(new RoundedBoxGeometry(0.045, 1.12, 1.96, 2, 0.012), darkSteelMat);
    tvFrame.position.set(-0.48, y0 + 1.24, -2.0);
    const tvScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 1.06, 1.9),
      new THREE.MeshPhysicalMaterial({ color: '#0c1220', roughness: 0.06, metalness: 0.45, clearcoat: 1.0 })
    );
    tvScreen.position.set(-0.505, y0 + 1.24, -2.0);
    slots.layout.add(tvConsole, tvTopTrim, soundbar, tvFrame, tvScreen);

    // Szafa wejściowa w holu (skierowana frontem -Z do wnętrza holu: lustro + wnęka z siedziskiem, lamelami i wieszakami!)
    addWardrobe(1.98, 0.62, 2.04, 3.04, '-z', 'hallway');

    // ================= 2. SALON — MIĘKKI MODUŁOWY NAROŻNIK BOUCLÉ + STOLIKI DESIGNERSKIE =================
    const sofa = new THREE.Group();
    sofa.position.set(-4.32, y0, -2.12);

    // Miękki tkany dywan z subtelną ramką
    const rug = new THREE.Mesh(new RoundedBoxGeometry(2.45, 0.022, 2.3, 2, 0.008), rugMat);
    rug.position.set(1.52, 0.011, -0.18);
    rug.receiveShadow = true;
    sofa.add(rug);

    // Zaokrąglona tapicerowana rama dolna na smukłych czarnych nóżkach z mosiężnymi końcówkami
    const frameL = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.16, 2.24, 3, 0.045), sofaBaseMat);
    frameL.position.set(0, 0.17, 0);
    frameL.castShadow = true;
    frameL.receiveShadow = true;
    const frameB = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.16, 0.92, 3, 0.045), sofaBaseMat);
    frameB.position.set(0.84, 0.17, 0.66);
    frameB.castShadow = true;
    frameB.receiveShadow = true;
    sofa.add(frameL, frameB);

    [
      [-0.36, -1.0],
      [0.36, -1.0],
      [-0.36, 1.0],
      [1.58, 1.0],
      [1.58, 0.3],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.013, 0.11, 10), darkSteelMat);
      leg.position.set(lx, 0.055, lz);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.025, 10), brassMat);
      foot.position.set(lx, 0.012, lz);
      sofa.add(leg, foot);
    });

    // Miękko zaokrąglony korpus oparcia i podłokietników (RoundedBoxGeometry z dużym promieniem!)
    const backL = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.62, 2.24, 4, 0.07), sofaBaseMat);
    backL.position.set(-0.36, 0.46, 0);
    backL.castShadow = true;
    const backB = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.62, 0.2, 4, 0.07), sofaBaseMat);
    backB.position.set(0.84, 0.46, 1.02);
    backB.castShadow = true;
    const armTop = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.44, 0.19, 4, 0.07), sofaBaseMat);
    armTop.position.set(0, 0.38, -1.025);
    armTop.castShadow = true;
    const armRight = new THREE.Mesh(new RoundedBoxGeometry(0.19, 0.44, 0.92, 4, 0.07), sofaBaseMat);
    armRight.position.set(1.625, 0.38, 0.66);
    armRight.castShadow = true;
    sofa.add(backL, backB, armTop, armRight);

    // 4 puszyste, zaokrąglone poduchy siedziskowe bouclé z naturalnymi szczelinami
    [
      [0.09, -0.58, 0.74, 0.71],
      [0.09, 0.15, 0.74, 0.71],
      [0.14, 0.65, 0.74, 0.7],
      [0.9, 0.65, 0.74, 0.7],
    ].forEach(([cx, cz, cw, cd]) => {
      const seat = new THREE.Mesh(new RoundedBoxGeometry(cw, 0.19, cd, 4, 0.07), sofaFabricMat);
      seat.position.set(cx, 0.34, cz);
      seat.castShadow = true;
      seat.receiveShadow = true;
      sofa.add(seat);
    });

    // Puszyste, miękko wyoblone poduchy oparciowe (odchylone dla komfortu)
    [
      [-0.18, -0.58, 0.21, 0.4, 0.67, 0, -0.16],
      [-0.18, 0.14, 0.21, 0.4, 0.67, 0, -0.16],
      [0.34, 0.84, 0.67, 0.4, 0.21, -0.16, 0],
      [1.06, 0.84, 0.67, 0.4, 0.21, -0.16, 0],
    ].forEach(([bx, bz, bw, bh, bd, rx, rz]) => {
      const bc = new THREE.Mesh(new RoundedBoxGeometry(bw, bh, bd, 4, 0.085), sofaFabricMat);
      bc.position.set(bx, 0.6, bz);
      bc.rotation.set(rx, 0, rz);
      bc.castShadow = true;
      bc.receiveShadow = true;
      sofa.add(bc);
    });

    // Organiczne, miękkie poduszki dekoracyjne (spłaszczone sfery — zero ostrych krawędzi!)
    const addPlumpPillow = (px, py, pz, ry, tiltAxis, tiltVal, mat) => {
      const pil = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), mat);
      pil.scale.set(0.38, 0.85, 1.0);
      pil.position.set(px, py, pz);
      pil.rotation.y = ry;
      if (tiltAxis === 'z') pil.rotation.z = tiltVal;
      else pil.rotation.x = tiltVal;
      pil.castShadow = true;
      sofa.add(pil);
    };
    addPlumpPillow(-0.04, 0.57, -0.76, 0.28, 'z', -0.24, pillowMat);
    addPlumpPillow(-0.04, 0.56, -0.14, -0.12, 'z', -0.22, sagePillowMat);
    addPlumpPillow(1.22, 0.57, 0.72, Math.PI / 2 - 0.22, 'x', -0.24, fabricMat);

    // Miękko przewieszony pled przez prawy podłokietnik (krzywa ExtrudeGeometry zamiast cegły!)
    const drapeShape = new THREE.Shape();
    drapeShape.moveTo(-0.14, 0.02);
    drapeShape.quadraticCurveTo(-0.14, 0.24, 0.0, 0.24);
    drapeShape.quadraticCurveTo(0.14, 0.24, 0.14, 0.0);
    drapeShape.lineTo(0.11, -0.02);
    drapeShape.quadraticCurveTo(0.11, 0.2, 0.0, 0.2);
    drapeShape.quadraticCurveTo(-0.11, 0.2, -0.11, 0.02);
    drapeShape.closePath();
    const throwBlanket = new THREE.Mesh(
      new THREE.ExtrudeGeometry(drapeShape, { depth: 0.46, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 3 }),
      pillowMat
    );
    throwBlanket.position.set(1.625, 0.39, 0.42);
    throwBlanket.castShadow = true;
    sofa.add(throwBlanket);

    // Designerski zestaw 2 okrągłych stolików kawowych z fazowanymi blatami i detalami
    const tableGroup = new THREE.Group();
    tableGroup.position.set(1.52, 0, -0.46);

    const bigTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.036, 36), oakAccentMat);
    bigTop.position.set(0, 0.39, 0);
    bigTop.castShadow = true;
    bigTop.receiveShadow = true;
    const bigRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.01, 10, 32), darkSteelMat);
    bigRim.rotation.x = Math.PI / 2;
    bigRim.position.set(0, 0.08, 0);
    tableGroup.add(bigTop, bigRim);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.3;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.01, 0.38, 10), darkSteelMat);
      leg.position.set(Math.cos(a) * 0.32, 0.19, Math.sin(a) * 0.32);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.01, 0.035, 10), brassMat);
      tip.position.set(Math.cos(a) * 0.32, 0.018, Math.sin(a) * 0.32);
      tableGroup.add(leg, tip);
    }

    const smallTop = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.245, 0.032, 32), charcoalCabMat);
    smallTop.position.set(0.48, 0.31, 0.16);
    smallTop.castShadow = true;
    smallTop.receiveShadow = true;
    tableGroup.add(smallTop);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.3, 10), darkSteelMat);
      leg.position.set(0.48 + Math.cos(a) * 0.19, 0.15, 0.16 + Math.sin(a) * 0.19);
      tableGroup.add(leg);
    }

    // Detale na stoliku: taca z rantem, 2 kubki z uszkami, albumy i świeczka w szkle
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.155, 0.016, 24), whiteMatteMat);
    tray.position.set(-0.1, 0.416, -0.06);
    const trayRim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 8, 24), brassMat);
    trayRim.rotation.x = Math.PI / 2;
    trayRim.position.set(-0.1, 0.425, -0.06);
    const addMug = (mx, mz, mat) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.026, 0.066, 16), mat);
      cup.position.set(mx, 0.456, mz);
      const ear = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0045, 8, 14, Math.PI), mat);
      ear.position.set(mx + 0.028, 0.456, mz);
      ear.rotation.z = -Math.PI / 2;
      tableGroup.add(cup, ear);
    };
    addMug(-0.15, -0.08, charcoalCabMat);
    addMug(-0.04, -0.03, sagePillowMat);
    const book1 = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.028, 0.18, 2, 0.005), sofaBaseMat);
    book1.position.set(0.14, 0.422, 0.12);
    book1.rotation.y = 0.28;
    const book2 = new THREE.Mesh(new RoundedBoxGeometry(0.21, 0.022, 0.15, 2, 0.004), whiteMatteMat);
    book2.position.set(0.14, 0.446, 0.12);
    book2.rotation.y = 0.15;
    const candleGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.035, 0.08, 16), glassMat);
    candleGlass.position.set(0.48, 0.366, 0.16);
    const candleWax = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.055, 14), lampGlowMat);
    candleWax.position.set(0.48, 0.356, 0.16);

    tableGroup.add(tray, trayRim, book1, book2, candleGlass, candleWax);
    sofa.add(tableGroup);

    slots.layout.add(sofa);

    // Roślina doniczkowa + designerska lampa stojąca z lnianym abażurem i żarówką przy ściance TV
    addPlant(-0.7, -0.5, 1.05);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.165, 0.032, 24), darkSteelMat);
    lampBase.position.set(-0.68, y0 + 0.016, -0.02);
    const lampCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.06, 14), brassMat);
    lampCollar.position.set(-0.68, y0 + 0.05, -0.02);
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1.48, 12), darkSteelMat);
    lampPole.position.set(-0.68, y0 + 0.8, -0.02);
    const shadeMat = new THREE.MeshStandardMaterial({
      color: '#f5efe4',
      emissive: '#f59e0b',
      emissiveIntensity: 0.25,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });
    const floorLampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.21, 0.28, 24, 1, true), shadeMat);
    floorLampShade.position.set(-0.68, y0 + 1.54, -0.02);
    floorLampShade.castShadow = true;
    const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), lampGlowMat);
    lampBulb.position.set(-0.68, y0 + 1.5, -0.02);
    slots.layout.add(lampBase, lampCollar, lampPole, floorLampShade, lampBulb);

    // ================= 3. UKŁAD STREFY NOCNEJ: BIURO + MASTER (1+1) LUB 2 PEŁNE SYPIALNIE (2+1) =================
    const isFamily = layoutType === 'family_2bed';
    // W układzie rodzinnym 2+1 przesuwamy ściankę na X = +2.12 (pokój dziecka ~8,9 m² + całe drzwi Master Bedroom przed ścianą łazienki!)
    const divX = isFamily ? 2.12 : 1.85;
    addPartition(0.14, 3.63, divX, -1.565);

    if (isFamily) {
      // Pozioma linia ścian na Z = +0.25 dla układu Rodzinnego 2+1 (wszystkie drzwi otwierane DO ŚRODKA -Z, w 100% poza ścianką łazienki X = 3.16!)
      addPartition(0.78, 0.14, 0.04, 0.25);
      addInteriorDoor(0.85, 0.25, 0, 0.58, officeAccentMat, '-z'); // Drzwi do większego pokoju dziecka
      addPartition(0.89, 0.14, 1.745, 0.25);
      addInteriorDoor(2.64, 0.25, 0, 0.58, bedroomAccentMat, '-z'); // Całe drzwi do Master Bedroom (X = 2.19..3.09 — pełny luz przed ścianą łazienki X = 3.16!)
      addPartition(1.79, 0.14, 3.985, 0.25);
    } else {
      // Pozioma linia ścian na Z = +0.25 dla układu 1+1 z Biurem (drzwi otwierane DO ŚRODKA -Z)
      addPartition(1.12, 0.14, 0.21, 0.25);
      addInteriorDoor(1.18, 0.25, 0, 0.58, officeAccentMat, '-z'); // Drzwi do Biura (Office)
      addPartition(0.34, 0.14, 1.8, 0.25);
      addInteriorDoor(2.42, 0.25, 0, 0.58, bedroomAccentMat, '-z'); // Całe drzwi do Master Bedroom (X = 1.97..2.87 — pełny luz przed ścianą łazienki X = 3.16!)
      addPartition(2.01, 0.14, 3.875, 0.25);
    }

    // Pionowa ściana Łazienki (minimalnie zwężona: X = +3.16, Z = +0.25..+3.38) — drzwi otwierane DO ŚRODKA łazienki (+X)
    addPartition(0.14, 1.18, 3.16, 0.84);
    addInteriorDoor(3.16, 1.85, Math.PI / 2, -0.58, bathTileMat, '+z'); // Drzwi do Łazienki (otwierane do wewnątrz +X)
    addPartition(0.14, 1.11, 3.16, 2.825);

    // Pomocnik do jednolitych okładzin ściennych (również wokół okien na zewnętrznej ścianie ogrodowej Z = -3.37)
    const addRoomLiner = (w, h, d, lx, ly, lz, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(lx, ly, lz);
      m.receiveShadow = true;
      slots.layout.add(m);
    };

    // --- A. MASTER BEDROOM (GÓRA-PRAWO) — WSZYSTKIE 4 ŚCIANY W JEDNOLITYM KOLORZE SYPIALNI ---
    addRoomLiner(0.025, wallH - 0.04, 3.56, divX + 0.082, wallY, -1.6, bedroomAccentMat);
    const masterLinerBotW = isFamily ? 1.79 : 2.01;
    const masterLinerBotX = isFamily ? 3.985 : 3.875;
    addRoomLiner(masterLinerBotW, wallH - 0.04, 0.025, masterLinerBotX, wallY, 0.168, bedroomAccentMat);
    if (!isFamily) {
      // Wąski odcinek ściany po lewej stronie drzwi Master Bedroom (X = 1.92..2.00)
      addRoomLiner(0.09, wallH - 0.04, 0.025, 1.965, wallY, 0.168, bedroomAccentMat);
    }
    // Ściana ogrodowa z oknem w Master Bedroom (Z = -3.37, wycięcie na okno X = 2.55..4.15)
    const bedWinBotH = windowsType === 'standard' ? 0.9 : 0.85;
    const bedWinTopH = windowsType === 'standard' ? 0.55 : 0.45;
    const bedLeftWinW = 2.55 - divX;
    addRoomLiner(bedLeftWinW, H - 0.04, 0.04, divX + bedLeftWinW / 2, BASE_Y + H / 2, -3.37, bedroomAccentMat);
    addRoomLiner(0.72, H - 0.04, 0.04, 4.51, BASE_Y + H / 2, -3.37, bedroomAccentMat);
    addRoomLiner(1.6, bedWinBotH - 0.02, 0.04, 3.35, BASE_Y + (bedWinBotH + 0.02) / 2, -3.37, bedroomAccentMat);
    addRoomLiner(1.6, bedWinTopH - 0.02, 0.04, 3.35, BASE_Y + H - (bedWinTopH + 0.02) / 2, -3.37, bedroomAccentMat);

    // Okładziny z płytek łazienkowych na górnej i lewej ściance działowej łazienki (żeby CAŁA łazienka była 100% jednolita!)
    addRoomLiner(1.64, wallH - 0.04, 0.025, 4.04, wallY, 0.332, bathTileMat);
    addRoomLiner(0.025, wallH - 0.04, 1.12, 3.242, wallY, 0.87, bathTileMat);
    addRoomLiner(0.025, wallH - 0.04, 1.11, 3.242, wallY, 2.825, bathTileMat);

    for (let s = 0; s < 10; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.45, 0.06), oakAccentMat);
      slat.position.set(4.84, y0 + 1.225, -2.85 + s * 0.2);
      slots.layout.add(slat);
    }
    addBed(3.78, -1.9, -Math.PI / 2, false);
    addWardrobe(isFamily ? 1.66 : 1.86, 0.58, isFamily ? 4.0 : 3.9, -0.1, '-z', 'master');
    if (!isFamily) addPlant(2.2, -3.05, 0.9);

    // --- B. ŚRODKOWY POKÓJ: BIURO (1+1) LUB WIĘKSZA SYPIALNIA DZIECKA (2+1) — WSZYSTKIE 4 ŚCIANY W JEDNOLITYM KOLORZE! ---
    addRoomLiner(0.025, wallH - 0.04, 3.56, -0.27, wallY, -1.6, officeAccentMat);
    addRoomLiner(0.025, wallH - 0.04, 3.56, divX - 0.082, wallY, -1.6, officeAccentMat);
    if (isFamily) {
      addRoomLiner(0.72, wallH - 0.04, 0.025, 0.08, wallY, 0.168, officeAccentMat);
      addRoomLiner(0.79, wallH - 0.04, 0.025, 1.655, wallY, 0.168, officeAccentMat);
    } else {
      addRoomLiner(1.05, wallH - 0.04, 0.025, 0.245, wallY, 0.168, officeAccentMat);
      addRoomLiner(0.19, wallH - 0.04, 0.025, 1.685, wallY, 0.168, officeAccentMat);
    }
    // Ściana ogrodowa z oknem w Biurze / Sypialni dziecka (Z = -3.37, wycięcie na okno X = 0.30..1.20)
    const officeRightWinW = divX - 1.2;
    addRoomLiner(0.58, H - 0.04, 0.04, 0.01, BASE_Y + H / 2, -3.37, officeAccentMat);
    addRoomLiner(officeRightWinW, H - 0.04, 0.04, 1.2 + officeRightWinW / 2, BASE_Y + H / 2, -3.37, officeAccentMat);
    addRoomLiner(0.9, 0.93, 0.04, 0.75, BASE_Y + 0.485, -3.37, officeAccentMat);
    addRoomLiner(0.9, 0.53, 0.04, 0.75, BASE_Y + H - 0.285, -3.37, officeAccentMat);

    if (isFamily) {
      // Wariant 2 (Rodzinny 2+1): Pełnowymiarowa sypialnia dziecka (X: -0.35..+2.25) z łóżkiem, szafą i biurkiem!
      // 1. Łóżko (120×200 cm) z zagłówkiem przy górnej/lewej ścianie + dywan + szafka nocna z lampką
      addBed(0.34, -2.22, 0, true);
      const kidsNs = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.46, 0.38), oakAccentMat);
      kidsNs.position.set(0.34, y0 + 0.23, -0.94);
      kidsNs.castShadow = true;
      const kidsLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.14, 10), lampGlowMat);
      kidsLamp.position.set(0.34, y0 + 0.55, -0.94);

      // 2. Biurko szkolne (104×56 cm) pod oknem ogrodowym + laptop + krzesło
      const kidsDesk = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.74, 0.56), oakAccentMat);
      kidsDesk.position.set(1.48, y0 + 0.37, -3.02);
      kidsDesk.castShadow = true;
      const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.25), darkSteelMat);
      laptopBase.position.set(1.48, y0 + 0.75, -3.0);
      const laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.02), darkSteelMat);
      laptopScreen.position.set(1.48, y0 + 0.86, -3.12);
      laptopScreen.rotation.x = -0.18;
      const kChairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.46), sagePillowMat);
      kChairSeat.position.set(1.48, y0 + 0.45, -2.42);
      const kChairBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.07), sagePillowMat);
      kChairBack.position.set(1.48, y0 + 0.72, -2.21);
      const kChairLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.18, 0.4, 8), darkSteelMat);
      kChairLeg.position.set(1.48, y0 + 0.2, -2.42);

      // 3. Pojemna szafa w zabudowie (144×52 cm) wzdłuż prawej ściany (X = +1.78, uchwyty do wnętrza pokoju -X)
      addWardrobe(0.52, 1.44, 1.78, -1.08, '-x', 'kids');
      addPlant(0.05, -0.22, 0.75);

      slots.layout.add(kidsNs, kidsLamp, kidsDesk, laptopBase, laptopScreen, kChairSeat, kChairBack, kChairLeg);
    } else {
      // Wariant 1 (DEFAULT — NOWY SZKIC): Przestronne Biuro (Office) z oknem na ogród!
      // Designerskie biurko 155×68 cm na czarnych metalowych płozach (nie pełny kloc!)
      const deskGroup = new THREE.Group();
      deskGroup.position.set(0.08, y0, -1.95);
      const deskTop = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.042, 1.55, 2, 0.01), oakAccentMat);
      deskTop.position.y = 0.74;
      deskTop.castShadow = true;
      deskTop.receiveShadow = true;
      [-0.68, 0.68].forEach((dz) => {
        const legV1 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.72, 0.035), darkSteelMat);
        legV1.position.set(-0.29, 0.36, dz);
        const legV2 = legV1.clone();
        legV2.position.x = 0.29;
        const legBot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.035), darkSteelMat);
        legBot.position.set(0, 0.015, dz);
        deskGroup.add(legV1, legV2, legBot);
      });
      // Podkładka na biurko + klawiatura + mysz + panoramiczny monitor z ekranem + lampka kreślarska
      const deskPad = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.008, 0.76, 2, 0.003), charcoalCabMat);
      deskPad.position.set(0.06, 0.764, 0);
      const keyboard = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.014, 0.34, 2, 0.004), whiteMatteMat);
      keyboard.position.set(0.05, 0.775, -0.04);
      const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), whiteMatteMat);
      mouse.scale.set(1.4, 0.55, 0.9);
      mouse.position.set(0.06, 0.775, 0.24);
      const monitorFrame = new THREE.Mesh(new RoundedBoxGeometry(0.032, 0.42, 0.82, 2, 0.01), darkSteelMat);
      monitorFrame.position.set(-0.2, 1.03, 0);
      const monitorScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.01, 0.38, 0.78),
        new THREE.MeshStandardMaterial({ color: '#1e293b', emissive: '#38bdf8', emissiveIntensity: 0.22, roughness: 0.15 })
      );
      monitorScreen.position.set(-0.182, 1.03, 0);
      const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.06), darkSteelMat);
      standNeck.position.set(-0.22, 0.85, 0);
      const standFoot = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.015, 0.26, 2, 0.005), darkSteelMat);
      standFoot.position.set(-0.2, 0.768, 0);
      const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.36, 8), brassMat);
      lampArm.position.set(-0.14, 0.92, -0.56);
      lampArm.rotation.z = -0.25;
      const deskLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.11, 16), darkSteelMat);
      deskLampShade.position.set(-0.07, 1.07, -0.56);
      deskLampShade.rotation.z = 0.45;
      const deskLampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), lampGlowMat);
      deskLampBulb.position.set(-0.06, 1.04, -0.56);
      deskGroup.add(deskTop, deskPad, keyboard, mouse, monitorFrame, monitorScreen, standNeck, standFoot, lampArm, deskLampShade, deskLampBulb);

      // Realistyczny fotel ergonomiczny z 5-ramiennym krzyżakiem, podłokietnikami i profilowanym oparciem
      const chairGroup = new THREE.Group();
      chairGroup.position.set(0.76, y0, -1.95);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.024, 0.032), darkSteelMat);
        spoke.position.set(Math.cos(a) * 0.13, 0.055, Math.sin(a) * 0.13);
        spoke.rotation.y = -a;
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 10), charcoalCabMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(Math.cos(a) * 0.25, 0.024, Math.sin(a) * 0.25);
        chairGroup.add(spoke, wheel);
      }
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.38, 12), darkSteelMat);
      piston.position.y = 0.24;
      const chairSeat = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.09, 0.5, 4, 0.035), charcoalCabMat);
      chairSeat.position.y = 0.45;
      chairSeat.castShadow = true;
      const chairBack = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.56, 0.46, 4, 0.035), charcoalCabMat);
      chairBack.position.set(0.23, 0.78, 0);
      chairBack.rotation.z = -0.1;
      chairBack.castShadow = true;
      [-0.25, 0.25].forEach((az) => {
        const armP = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), darkSteelMat);
        armP.position.set(0.02, 0.55, az);
        const armTop = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.028, 0.055, 2, 0.01), darkSteelMat);
        armTop.position.set(0.02, 0.64, az);
        chairGroup.add(armP, armTop);
      });
      chairGroup.add(piston, chairSeat, chairBack);

      // Ten sam otwarty nowoczesny regał loftowy z 5 dębowymi półkami, książkami i rośliną (przy prawej ścianie X = +1.62)
      const shelvesGroup = new THREE.Group();
      shelvesGroup.position.set(1.61, y0, -1.75);
      shelvesGroup.rotation.y = Math.PI / 2;
      const shelfW = 1.55;
      const shelfD = 0.3;
      const shelfH = 1.92;

      [
        [-shelfW / 2 + 0.02, -shelfD / 2 + 0.02],
        [shelfW / 2 - 0.02, -shelfD / 2 + 0.02],
        [-shelfW / 2 + 0.02, shelfD / 2 - 0.02],
        [shelfW / 2 - 0.02, shelfD / 2 - 0.02],
      ].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.03, shelfH, 0.03), darkSteelMat);
        post.position.set(px, shelfH / 2, pz);
        post.castShadow = true;
        shelvesGroup.add(post);
      });

      const shelfYs = [0.22, 0.62, 1.02, 1.42, 1.82];
      shelfYs.forEach((sy) => {
        const plank = new THREE.Mesh(new RoundedBoxGeometry(shelfW, 0.035, shelfD, 2, 0.006), oakAccentMat);
        plank.position.y = sy;
        plank.castShadow = true;
        plank.receiveShadow = true;
        shelvesGroup.add(plank);
      });

      const bookColors = ['#334155', '#d97706', '#6b8269', '#a8a29e', '#7c2d12', '#1e293b'];
      [
        [-0.56, 1.44, 0.24, 0.26, 0],
        [-0.26, 1.44, 0.18, 0.22, 1],
        [0.18, 1.44, 0.28, 0.25, 2],
        [-0.5, 1.04, 0.32, 0.28, 3],
        [0.05, 1.04, 0.22, 0.24, 4],
        [0.42, 1.04, 0.24, 0.26, 5],
        [-0.4, 0.64, 0.36, 0.24, 0],
        [0.3, 0.64, 0.34, 0.26, 3],
      ].forEach(([bx, by, bw, bh, ci]) => {
        const books = new THREE.Mesh(
          new RoundedBoxGeometry(bw, bh, 0.2, 2, 0.008),
          new THREE.MeshStandardMaterial({ color: bookColors[ci], roughness: 0.75 })
        );
        books.position.set(bx, by + bh / 2, 0);
        books.castShadow = true;
        shelvesGroup.add(books);
      });

      const miniPot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.062, 0.14, 16), whiteMatteMat);
      miniPot.position.set(0.5, 1.91, 0);
      const miniPlant = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 2), plantLeafMat);
      miniPlant.position.set(0.5, 2.04, 0);
      shelvesGroup.add(miniPot, miniPlant);

      // Tkany dywan pod biurkiem + roślina
      const officeRug = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.018, 2.1, 2, 0.006), rugMat);
      officeRug.position.set(0.68, 0.009, -1.9);
      officeRug.receiveShadow = true;

      slots.layout.add(deskGroup, chairGroup, shelvesGroup, officeRug);
      addPlant(0.05, -0.35, 0.8);
    }
  }

  // ============== 7. KUCHNIA U Z PÓŁWYSPEM I 3 HOKERAMI + LODÓWKA (LEWY-DOLNY RÓG ZE SZKICU) ==============
  function buildKitchen(kitchenType) {
    clearGroup(slots.kitchen);
    const y0 = BASE_Y + 0.06;

    if (kitchenType === 'none') {
      const stub1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.65, 10),
        new THREE.MeshStandardMaterial({ color: '#3b82f6' })
      );
      stub1.position.set(-4.6, y0 + 0.32, 2.1);
      const stub2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.65, 10),
        new THREE.MeshStandardMaterial({ color: '#ef4444' })
      );
      stub2.position.set(-4.6, y0 + 0.32, 1.9);
      slots.kitchen.add(stub1, stub2);
      return;
    }

    // ================= REALISTYCZNA MODUŁOWA ZABUDOWA KUCHENNA (COKOŁY, FRONTY, SZUFLADY, WITRYNKA I BACKSPLASH) =================
    const isPeninsula = kitchenType === 'island';
    const leftLen = isPeninsula ? 2.72 : 1.96;
    const leftZ = isPeninsula ? 1.95 : 2.34;
    const handleBarMat = brassMat;
    const inoxHandleMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.2, metalness: 0.9 });

    // Pomocnik: dodaje modułowy front drzwiczek lub szuflad z wyraźnymi szczelinami, fazą i uchwytem!
    // axis === 'z' -> front skierowany w -Z (lub +Z gdy dir = 1); axis === 'x' -> front skierowany w +X (lub -X)
    const addCabinetFront = (parent, axis, dir, posAlong, yCenter, wMod, hMod, faceCoord, mat, handlePos = 'top') => {
      const thick = 0.026;
      const gap = 0.014;
      const geo =
        axis === 'z'
          ? new RoundedBoxGeometry(wMod - gap, hMod - gap, thick, 2, 0.006)
          : new RoundedBoxGeometry(thick, hMod - gap, wMod - gap, 2, 0.006);
      const front = new THREE.Mesh(geo, mat);
      if (axis === 'z') front.position.set(posAlong, yCenter, faceCoord + dir * (thick / 2));
      else front.position.set(faceCoord + dir * (thick / 2), yCenter, posAlong);
      front.castShadow = true;
      front.receiveShadow = true;
      parent.add(front);

      // Wyraźny, realistyczny uchwyt krawędziowy (mosiądz/złoto)
      if (handlePos !== 'none') {
        const hLen = Math.min(0.24, wMod * 0.45);
        const hY =
          handlePos === 'top'
            ? yCenter + hMod / 2 - 0.055
            : handlePos === 'bottom'
              ? yCenter - hMod / 2 + 0.055
              : yCenter;
        const hGeo =
          axis === 'z'
            ? new THREE.BoxGeometry(hLen, 0.018, 0.028)
            : new THREE.BoxGeometry(0.028, 0.018, hLen);
        const hMesh = new THREE.Mesh(hGeo, handleBarMat);
        if (axis === 'z') hMesh.position.set(posAlong, hY, faceCoord + dir * (thick + 0.014));
        else hMesh.position.set(faceCoord + dir * (thick + 0.014), hY, posAlong);
        parent.add(hMesh);
      }
    };

    // 1. DOLNY CIĄG PRZY LEWEJ ŚCIANIE (cofnięty cokół 10 cm + korpus + modułowe szuflady + piekarnik pod indukcją!)
    const plinthLeft = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, leftLen - 0.06), cabCarcassMat);
    plinthLeft.position.set(-4.58, y0 + 0.05, leftZ);
    const carcassLeft = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.76, leftLen - 0.01), cabCarcassMat);
    carcassLeft.position.set(-4.56, y0 + 0.48, leftZ);
    carcassLeft.castShadow = true;
    slots.kitchen.add(plinthLeft, carcassLeft);

    // Fronty szafek lewego ciągu (twarz +X na X = -4.26):
    // A) Szafka z 3 szufladami na prawo od piekarnika (Z = 2.48, szer. 0.56)
    [0.24, 0.5, 0.75].forEach((dy, idx) => {
      const h = idx === 2 ? 0.18 : 0.27;
      addCabinetFront(slots.kitchen, 'x', 1, 2.46, y0 + dy, 0.56, h, -4.26, cabFrontLowerMat, 'top');
    });
    // B) Szuflada pod piekarnikiem (Z = 1.85, szer. 0.62)
    addCabinetFront(slots.kitchen, 'x', 1, 1.85, y0 + 0.18, 0.62, 0.15, -4.26, cabFrontLowerMat, 'mid');
    // C) Szafka na lewo od piekarnika (w układzie U szeroki cargo + 2 szuflady; w L węższe cargo)
    if (isPeninsula) {
      [0.28, 0.66].forEach((dy, idx) => {
        addCabinetFront(slots.kitchen, 'x', 1, 1.24, y0 + dy, 0.56, idx === 0 ? 0.36 : 0.37, -4.26, cabFrontLowerMat, 'top');
      });
    } else {
      addCabinetFront(slots.kitchen, 'x', 1, 1.45, y0 + 0.48, 0.18, 0.74, -4.26, cabFrontLowerMat, 'top');
    }

    const counterLeft = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.052, leftLen + 0.04, 2, 0.01), kitchenCounterMat);
    counterLeft.position.set(-4.54, y0 + 0.886, leftZ);
    counterLeft.castShadow = true;
    counterLeft.receiveShadow = true;
    slots.kitchen.add(counterLeft);

    // 2. DOLNY CIĄG PRZY DOLNEJ ŚCIANIE (Z = +3.04, X = -4.24..-2.52, twarz -Z na Z = +2.74)
    const plinthBottom = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.1, 0.54), cabCarcassMat);
    plinthBottom.position.set(-3.38, y0 + 0.05, 3.08);
    const carcassBottom = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.76, 0.58), cabCarcassMat);
    carcassBottom.position.set(-3.38, y0 + 0.48, 3.05);
    carcassBottom.castShadow = true;
    slots.kitchen.add(plinthBottom, carcassBottom);

    // 3 wyraźne moduły dolne przy dolnej ścianie:
    // Moduł 1 (X = -3.95, szer. 0.56): 2 głębokie szuflady
    addCabinetFront(slots.kitchen, 'z', -1, -3.95, y0 + 0.29, 0.56, 0.37, 2.75, cabFrontLowerMat, 'top');
    addCabinetFront(slots.kitchen, 'z', -1, -3.95, y0 + 0.67, 0.56, 0.37, 2.75, cabFrontLowerMat, 'top');
    // Moduł 2 (X = -3.38, pod zlewem): podwójne drzwiczki 2×28 cm
    addCabinetFront(slots.kitchen, 'z', -1, -3.52, y0 + 0.48, 0.28, 0.74, 2.75, cabFrontLowerMat, 'top');
    addCabinetFront(slots.kitchen, 'z', -1, -3.24, y0 + 0.48, 0.28, 0.74, 2.75, cabFrontLowerMat, 'top');
    // Moduł 3 (X = -2.81, szer. 0.56): 3 szuflady na sztućce i garnki
    addCabinetFront(slots.kitchen, 'z', -1, -2.81, y0 + 0.24, 0.56, 0.27, 2.75, cabFrontLowerMat, 'top');
    addCabinetFront(slots.kitchen, 'z', -1, -2.81, y0 + 0.51, 0.56, 0.26, 2.75, cabFrontLowerMat, 'top');
    addCabinetFront(slots.kitchen, 'z', -1, -2.81, y0 + 0.745, 0.56, 0.19, 2.75, cabFrontLowerMat, 'mid');

    const counterBottom = new THREE.Mesh(new RoundedBoxGeometry(1.76, 0.052, 0.66, 2, 0.01), kitchenCounterMat);
    counterBottom.position.set(-3.38, y0 + 0.886, 3.04);
    counterBottom.castShadow = true;
    counterBottom.receiveShadow = true;
    slots.kitchen.add(counterBottom);

    // 3. MARMUROWY BACKSPLASH (panel / płytki marmurowe między blatem a szafkami górnymi) + detale na blacie
    const splashBottom = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.62, 0.026), kitchenBacksplashMat);
    splashBottom.position.set(-3.68, y0 + 1.21, 3.368);
    splashBottom.receiveShadow = true;
    const splashLeft = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.62, leftLen), kitchenBacksplashMat);
    splashLeft.position.set(-4.868, y0 + 1.21, leftZ);
    splashLeft.receiveShadow = true;
    slots.kitchen.add(splashBottom, splashLeft);

    // Ekspres do kawy + dębowa deska do krojenia + 2 ceramiczne pojemniki na blacie
    const coffeeMaker = new THREE.Group();
    coffeeMaker.position.set(-2.72, y0 + 0.912, 3.12);
    const cmBody = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.3, 0.26, 2, 0.015), darkSteelMat);
    cmBody.position.y = 0.15;
    cmBody.castShadow = true;
    const cmFront = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.02), brassMat);
    cmFront.position.set(0, 0.22, -0.13);
    const cmTray = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.1), inoxHandleMat);
    cmTray.position.set(0, 0.014, -0.15);
    const cmCup = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.06, 12), whiteMatteMat);
    cmCup.position.set(0, 0.055, -0.15);
    coffeeMaker.add(cmBody, cmFront, cmTray, cmCup);

    const cutBoard = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.022, 0.36, 2, 0.006), oakAccentMat);
    cutBoard.position.set(-4.52, y0 + 0.922, 2.52);
    cutBoard.rotation.y = 0.08;
    const jar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.14, 14), whiteMatteMat);
    jar1.position.set(-4.68, y0 + 0.98, 2.95);
    const jarLid1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 14), oakAccentMat);
    jarLid1.position.set(-4.68, y0 + 1.06, 2.95);
    const jar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.11, 14), sagePillowMat);
    jar2.position.set(-4.56, y0 + 0.965, 3.06);
    const jarLid2 = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.02, 14), oakAccentMat);
    jarLid2.position.set(-4.56, y0 + 1.03, 3.06);
    slots.kitchen.add(coffeeMaker, cutBoard, jar1, jarLid1, jar2, jarLid2);

    // Wysoka lodówka z wyraźnym podziałem na chłodziarkę (góra) i zamrażarkę (dół) + 2 stalowe uchwyty
    const fridgeGroup = new THREE.Group();
    fridgeGroup.position.set(-2.12, y0, 3.02);

    // Korpus lodówki
    const fridgeBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.12, 0.62), fridgeBodyMat);
    fridgeBody.position.set(0, 1.06, 0.03);
    fridgeBody.castShadow = true;

    // Górne drzwi chłodziarki (wys. 1.28 m)
    const upperDoor = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.28, 0.06), fridgeDoorMat);
    upperDoor.position.set(0, 1.46, -0.31);
    upperDoor.castShadow = true;

    // Dolne drzwi zamrażarki (wys. 0.74 m) z wyraźną ciemną szczeliną podziału między nimi!
    const lowerDoor = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.74, 0.06), fridgeDoorMat);
    lowerDoor.position.set(0, 0.4, -0.31);
    lowerDoor.castShadow = true;

    const freezerGap = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.05), darkSteelMat);
    freezerGap.position.set(0, 0.8, -0.3);

    // 2 wyraźne stalowe uchwyty (górny na chłodziarce + dolny na zamrażarce) ze wspornikami
    const handleTop = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.78, 10), inoxHandleMat);
    handleTop.position.set(0.28, 1.38, -0.375);
    const handleBot = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 10), inoxHandleMat);
    handleBot.position.set(0.28, 0.45, -0.375);

    [1.72, 1.04, 0.63, 0.27].forEach((sy) => {
      const standOff = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.045), inoxHandleMat);
      standOff.position.set(0.28, sy, -0.355);
      fridgeGroup.add(standOff);
    });

    // Dyskretny wyświetlacz temperatury LED na górnych drzwiach
    const tempDisplay = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.06, 0.01),
      new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.45 })
    );
    tempDisplay.position.set(0, 1.88, -0.345);

    fridgeGroup.add(fridgeBody, upperDoor, lowerDoor, freezerGap, handleTop, handleBot, tempDisplay);
    slots.kitchen.add(fridgeGroup);

    // 4. SZAFKI GÓRNE MODUŁOWE W UKŁADZIE L (fronty z wyraźnymi podziałami + podświetlana witrynka + okap z filtrem!)
    // Korpus górny przy dolnej ścianie (X = -4.85..-2.51, Z = 3.18)
    const upperBotCarcass = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.72, 0.34), upperCarcassMat);
    upperBotCarcass.position.set(-3.68, y0 + 1.84, 3.18);
    upperBotCarcass.castShadow = true;
    slots.kitchen.add(upperBotCarcass);

    // 3 pełne fronty kaszmirowe + 1 przeszklona witrynka z ciepłym LED i półkami obok lodówki!
    [-4.56, -3.98, -3.4].forEach((ux) => {
      addCabinetFront(slots.kitchen, 'z', -1, ux, y0 + 1.84, 0.58, 0.72, 3.01, cabFrontUpperMat, 'bottom');
    });
    // Przeszklona witrynka (X = -2.81, szer. 0.58) z czarną ramką aluminiową, półkami i ceramiką wewnątrz
    const vitrineGroup = new THREE.Group();
    vitrineGroup.position.set(-2.81, y0 + 1.84, 3.14);
    const vitBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.68, 0.02), oakAccentMat);
    vitBack.position.z = 0.16;
    const vitShelf1 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.022, 0.28), oakAccentMat);
    vitShelf1.position.y = -0.11;
    const vitShelf2 = vitShelf1.clone();
    vitShelf2.position.y = 0.12;
    const vitLed = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.015, 0.03), lampGlowMat);
    vitLed.position.set(0, 0.32, 0.08);
    const vitGlass = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.015), glassMat);
    vitGlass.position.z = -0.14;
    const vfTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.028), darkSteelMat);
    vfTop.position.set(0, 0.34, -0.14);
    const vfBot = vfTop.clone();
    vfBot.position.y = -0.34;
    const vfL = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.7, 0.028), darkSteelMat);
    vfL.position.set(-0.27, 0, -0.14);
    const vfR = vfL.clone();
    vfR.position.x = 0.27;
    const vitBowl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.045, 0.06, 14), whiteMatteMat);
    vitBowl1.position.set(-0.1, -0.065, 0.02);
    const vitBowl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.09, 14), sagePillowMat);
    vitBowl2.position.set(0.11, 0.18, 0.02);
    vitrineGroup.add(vitBack, vitShelf1, vitShelf2, vitLed, vitGlass, vfTop, vfBot, vfL, vfR, vitBowl1, vitBowl2);
    slots.kitchen.add(vitrineGroup);

    const underCabLed = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.018, 0.035), lampGlowMat);
    underCabLed.position.set(-3.68, y0 + 1.472, 3.08);

    // Korpus górny przy lewej ścianie (nad płytą indukcyjną) z podziałem na indywidualne drzwiczki!
    const upperLeftLen = isPeninsula ? 2.38 : 1.62;
    const upperLeftZ = 2.98 - upperLeftLen / 2;
    const upperLeftCarcass = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.72, upperLeftLen), upperCarcassMat);
    upperLeftCarcass.position.set(-4.69, y0 + 1.84, upperLeftZ);
    upperLeftCarcass.castShadow = true;
    slots.kitchen.add(upperLeftCarcass);

    const leftDoorCount = isPeninsula ? 4 : 3;
    const leftDoorW = upperLeftLen / leftDoorCount;
    for (let i = 0; i < leftDoorCount; i++) {
      const dz = upperLeftZ - upperLeftLen / 2 + leftDoorW * (i + 0.5);
      addCabinetFront(slots.kitchen, 'x', 1, dz, y0 + 1.84, leftDoorW, 0.72, -4.52, cabFrontUpperMat, 'bottom');
    }

    const underCabLedLeft = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.018, upperLeftLen - 0.08), lampGlowMat);
    underCabLedLeft.position.set(-4.58, y0 + 1.472, upperLeftZ);

    // Realistyczny okap podszafkowy ze stalowym filtrem i 2 punktami LED nad płytą indukcyjną
    const rangeHood = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.048, 0.74), darkSteelMat);
    rangeHood.position.set(-4.66, y0 + 1.46, 1.85);
    const hoodFilter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.62), inoxHandleMat);
    hoodFilter.position.set(-4.66, y0 + 1.434, 1.85);
    [-0.22, 0.22].forEach((lz) => {
      const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.01, 10), lampGlowMat);
      spot.position.set(-4.54, y0 + 1.434, 1.85 + lz);
      slots.kitchen.add(spot);
    });

    slots.kitchen.add(underCabLed, underCabLedLeft, rangeHood, hoodFilter);

    // Płyta indukcyjna z 4 strefami grzewczymi (palnikami) i panelem dotykowym LED
    const hobGroup = new THREE.Group();
    hobGroup.position.set(-4.54, y0 + 0.915, 1.85);
    const hobGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.018, 0.72),
      new THREE.MeshPhysicalMaterial({ color: '#09090b', roughness: 0.08, metalness: 0.25, clearcoat: 1.0 })
    );
    hobGroup.add(hobGlass);

    const ringMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.4 });
    [
      [-0.1, -0.17, 0.105],
      [0.11, -0.17, 0.08],
      [-0.1, 0.16, 0.085],
      [0.11, 0.16, 0.11],
    ].forEach(([rx, rz, rad]) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(rad - 0.012, rad, 24), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(rx, 0.011, rz);
      const centerCross = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.002, 0.006), ringMat);
      centerCross.position.set(rx, 0.011, rz);
      const centerCross2 = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.002, 0.03), ringMat);
      centerCross2.position.set(rx, 0.011, rz);
      hobGroup.add(ring, centerCross, centerCross2);
    });

    // Subtelny czerwony panel dotykowy przy prawej krawędzi płyty (od strony stojącej osoby)
    const hobPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.004, 0.22),
      new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.65 })
    );
    hobPanel.position.set(0.21, 0.011, 0);
    hobGroup.add(hobPanel);

    const sinkRim = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.025, 0.46),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.75, roughness: 0.25 })
    );
    sinkRim.position.set(-3.35, y0 + 0.915, 3.04);
    const sinkBasin = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.03, 0.36),
      new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.35 })
    );
    sinkBasin.position.set(-3.35, y0 + 0.917, 3.04);

    // Czarna bateria kuchenna z wysoką wygiętą wylewką i dźwignią
    const faucetGroup = new THREE.Group();
    faucetGroup.position.set(-3.35, y0 + 0.92, 3.24);
    const faucetBase = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.26, 12), darkSteelMat);
    faucetBase.position.y = 0.13;
    const faucetArc = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 10, 18, Math.PI), darkSteelMat);
    faucetArc.rotation.y = Math.PI / 2;
    faucetArc.position.set(0, 0.26, -0.095);
    const faucetTip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.014, 0.06, 10), darkSteelMat);
    faucetTip.position.set(0, 0.23, -0.19);
    const faucetLever = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 8), darkSteelMat);
    faucetLever.rotation.z = Math.PI / 2;
    faucetLever.position.set(0.045, 0.09, 0);
    faucetGroup.add(faucetBase, faucetArc, faucetTip, faucetLever);

    slots.kitchen.add(hobGroup, sinkRim, sinkBasin, faucetGroup);

    // Piekarnik w zabudowie z czarną szybą i uchwytem inox dokładnie pod płytą indukcyjną!
    const ovenGroup = new THREE.Group();
    ovenGroup.position.set(-4.245, y0 + 0.56, 1.85);
    const ovenFrame = new THREE.Mesh(new RoundedBoxGeometry(0.032, 0.58, 0.6, 2, 0.008), darkSteelMat);
    const ovenGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.44, 0.52),
      new THREE.MeshPhysicalMaterial({ color: '#09090b', roughness: 0.06, metalness: 0.4, clearcoat: 1.0 })
    );
    ovenGlass.position.set(0.015, -0.04, 0);
    const ovenHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.48, 10), inoxHandleMat);
    ovenHandle.rotation.x = Math.PI / 2;
    ovenHandle.position.set(0.045, 0.14, 0);
    const ovenClock = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.032, 0.11),
      new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.6 })
    );
    ovenClock.position.set(0.018, 0.23, 0);
    [-0.18, 0.18].forEach((kz) => {
      const k = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.022, 12), inoxHandleMat);
      k.rotation.z = Math.PI / 2;
      k.position.set(0.026, 0.23, kz);
      ovenGroup.add(k);
    });
    ovenGroup.add(ovenFrame, ovenGlass, ovenHandle, ovenClock);
    slots.kitchen.add(ovenGroup);

    // Pomocnicze funkcje: designerski hoker z wyprofilowanym oparciem i lampa wisząca z mosiądzem
    const addDesignerStool = (parent, hx, hz) => {
      const st = new THREE.Group();
      st.position.set(hx, 0, hz);
      // 4 smukłe skośne nóżki + obręcz podnóżka
      [
        [-0.14, -0.14, -0.09, 0.09],
        [0.14, -0.14, -0.09, -0.09],
        [-0.14, 0.14, 0.09, 0.09],
        [0.14, 0.14, 0.09, -0.09],
      ].forEach(([lx, lz, rx, rz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.62, 8), darkSteelMat);
        leg.position.set(lx, 0.31, lz);
        leg.rotation.set(rx, 0, rz);
        st.add(leg);
      });
      const footrest = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.009, 8, 20), brassMat);
      footrest.rotation.x = Math.PI / 2;
      footrest.position.y = 0.22;
      // Miękkie zaokrąglone siedzisko tapicerowane + wygięte oparcie dębowe
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.175, 0.065, 22), sofaFabricMat);
      cushion.position.y = 0.635;
      cushion.castShadow = true;
      const backArc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.195, 0.195, 0.14, 18, 1, true, Math.PI * 0.68, Math.PI * 0.64),
        oakAccentMat
      );
      backArc.position.set(0, 0.76, 0.01);
      backArc.material = oakAccentMat.clone();
      backArc.material.side = THREE.DoubleSide;
      st.add(footrest, cushion, backArc);
      parent.add(st);
    };

    const addDesignerPendant = (parent, lx, lz) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 8), darkSteelMat);
      cord.position.set(lx, 2.15, lz);
      const brassCap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.06, 12), brassMat);
      brassCap.position.set(lx, 1.82, lz);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.155, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
        darkSteelMat
      );
      dome.position.set(lx, 1.72, lz);
      dome.castShadow = true;
      const opalBulb = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), lampGlowMat);
      opalBulb.position.set(lx, 1.71, lz);
      parent.add(cord, brassCap, dome, opalBulb);
    };

    if (kitchenType === 'island') {
      // PÓŁWYSEP (spójny ciąg U z cofniętym cokołem, modułowymi szafkami od kuchni i ryflowanymi lamelami od salonu!)
      const penGroup = new THREE.Group();
      penGroup.position.set(-3.53, y0, 0.52);

      const penPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.62), cabCarcassMat);
      penPlinth.position.y = 0.05;
      const penBody = new THREE.Mesh(new RoundedBoxGeometry(2.68, 0.76, 0.7, 2, 0.015), cabCarcassMat);
      penBody.position.y = 0.48;
      penBody.castShadow = true;
      penBody.receiveShadow = true;
      penGroup.add(penPlinth, penBody);

      // 3 wyraźne fronty szafek z uchwytami po stronie roboczej kuchni (+Z)
      [-0.58, 0.16, 0.9].forEach((px) => {
        addCabinetFront(penGroup, 'z', 1, px, 0.48, 0.72, 0.74, 0.35, cabFrontLowerMat, 'top');
      });

      // Dekoracyjne pionowe lamele dębowe na froncie półwyspu od strony salonu
      for (let i = 0; i < 22; i++) {
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.74, 0.022), oakAccentMat);
        l.position.set(-1.26 + i * 0.12, 0.48, -0.355);
        penGroup.add(l);
      }

      const penTop = new THREE.Mesh(new RoundedBoxGeometry(2.74, 0.055, 0.94, 2, 0.012), kitchenCounterMat);
      penTop.position.set(0.02, 0.887, -0.09);
      penTop.castShadow = true;
      penTop.receiveShadow = true;
      penGroup.add(penTop);

      [-0.55, 0.22, 0.98].forEach((hx) => addDesignerStool(penGroup, hx, -0.62));
      [-0.25, 0.65].forEach((lx) => addDesignerPendant(penGroup, lx, -0.05));

      slots.kitchen.add(penGroup);
    } else {
      // KUCHNIA w zabudowie L + WOLNOSTOJĄCA WYSPA (cofnięty cokół, modułowe szuflady od kuchni, ryflowanie od salonu + marmur Calacatta Gold!)
      const islandGroup = new THREE.Group();
      islandGroup.position.set(-2.78, y0, 0.72);

      const islPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.1, 0.64), cabCarcassMat);
      islPlinth.position.y = 0.05;
      const islandBody = new THREE.Mesh(new RoundedBoxGeometry(1.88, 0.76, 0.74, 2, 0.018), cabCarcassMat);
      islandBody.position.y = 0.48;
      islandBody.castShadow = true;
      islandBody.receiveShadow = true;
      islandGroup.add(islPlinth, islandBody);

      // 3 moduły szafek / szuflad na roboczej stronie wyspy (+Z)
      [-0.61, 0.0, 0.61].forEach((ix, idx) => {
        if (idx === 1) {
          addCabinetFront(islandGroup, 'z', 1, ix, 0.29, 0.6, 0.36, 0.37, cabFrontLowerMat, 'top');
          addCabinetFront(islandGroup, 'z', 1, ix, 0.67, 0.6, 0.36, 0.37, cabFrontLowerMat, 'top');
        } else {
          addCabinetFront(islandGroup, 'z', 1, ix, 0.48, 0.6, 0.74, 0.37, cabFrontLowerMat, 'top');
        }
      });

      // Pionowe dębowe ryflowanie na froncie wyspy od strony salonu
      for (let i = 0; i < 16; i++) {
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.74, 0.022), oakAccentMat);
        l.position.set(-0.88 + i * 0.117, 0.48, -0.375);
        islandGroup.add(l);
      }

      // Kamienny fazowany blat wyspy z polerowanego marmuru Calacatta Gold
      const islandTop = new THREE.Mesh(new RoundedBoxGeometry(1.96, 0.058, 0.94, 3, 0.012), marbleIslandMat);
      islandTop.position.set(0, 0.888, -0.07);
      islandTop.castShadow = true;
      islandTop.receiveShadow = true;
      islandGroup.add(islandTop);

      [-0.6, 0, 0.6].forEach((hx) => addDesignerStool(islandGroup, hx, -0.6));
      [-0.42, 0.42].forEach((lx) => addDesignerPendant(islandGroup, lx, -0.05));

      slots.kitchen.add(islandGroup);
    }
  }

  // ============== 9. ŁAZIENKA (DÓŁ-PRAWO: X = +3.23..+4.85, Z = +0.25..+3.38, ~5.0 m²) ==============
  function buildBathroom(bathroomType) {
    clearGroup(slots.bathroom);
    const y0 = BASE_Y + 0.06;

    // Płytki trawertynowe w strefie łazienki
    const bathFloor = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.025, 3.06), bathTileMat);
    bathFloor.position.set(4.04, y0 + 0.012, 1.82);
    bathFloor.receiveShadow = true;
    slots.bathroom.add(bathFloor);

    if (bathroomType === 'none') return;

    // Realistyczna pralka ładowana od frontu (chromowany pierścień drzwiczek, pokrętło, szuflada i ekran LED)
    const washerGroup = new THREE.Group();
    washerGroup.position.set(3.53, y0, 0.62);
    const washerBody = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.81, 0.56, 2, 0.018), whiteMatteMat);
    washerBody.position.y = 0.405;
    washerBody.castShadow = true;
    const washerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.165, 0.022, 12, 24),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.2, metalness: 0.88 })
    );
    washerRing.position.set(0, 0.41, 0.285);
    const washerGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.155, 0.025, 20),
      new THREE.MeshPhysicalMaterial({ color: '#1e293b', roughness: 0.08, metalness: 0.3, clearcoat: 1.0 })
    );
    washerGlass.rotation.x = Math.PI / 2;
    washerGlass.position.set(0, 0.41, 0.28);
    const washerDial = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.022, 14), darkSteelMat);
    washerDial.rotation.x = Math.PI / 2;
    washerDial.position.set(0, 0.73, 0.285);
    const washerLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.042, 0.012),
      new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.55 })
    );
    washerLed.position.set(0.14, 0.73, 0.282);
    const soapDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.07, 0.01), new THREE.MeshStandardMaterial({ color: '#e5e5e5', roughness: 0.4 }));
    soapDrawer.position.set(-0.16, 0.73, 0.28);
    washerGroup.add(washerBody, washerRing, washerGlass, washerDial, washerLed, soapDrawer);
    slots.bathroom.add(washerGroup);

    // Realistyczna ubikacja podtynkowa (na prawej ścianie X = +4.76, Z = +1.70, zwrócona w lewo -X)
    const wcGroup = new THREE.Group();
    wcGroup.position.set(4.76, y0, 1.7);
    wcGroup.rotation.y = Math.PI / 2;

    const wcBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.14, 0.22), bathTileMat);
    wcBox.position.set(0, 0.57, 0);
    const wcShelf = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.24), oakAccentMat);
    wcShelf.position.set(0, 1.155, 0);
    const flushPlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.02), darkSteelMat);
    flushPlate.position.set(0, 0.98, -0.115);
    const flushBtn1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.01), cabinetWarmMat);
    flushBtn1.position.set(-0.04, 0.98, -0.125);
    const flushBtn2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.07, 0.01), cabinetWarmMat);
    flushBtn2.position.set(0.045, 0.98, -0.125);

    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 0.85,
    });
    const bowlBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.24), ceramicMat);
    bowlBack.position.set(0, 0.28, -0.22);
    bowlBack.castShadow = true;
    const bowlFront = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.145, 0.34, 20), ceramicMat);
    bowlFront.scale.set(1, 1, 1.25);
    bowlFront.position.set(0, 0.28, -0.35);
    bowlFront.castShadow = true;
    const seatRing = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.028, 20), ceramicMat);
    seatRing.scale.set(1, 1, 1.32);
    seatRing.position.set(0, 0.465, -0.34);
    const seatLid = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.178, 0.024, 20), whiteMatteMat);
    seatLid.scale.set(1, 1, 1.28);
    seatLid.position.set(0, 0.492, -0.335);
    const tpHolder = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), darkSteelMat);
    tpHolder.position.set(-0.36, 0.62, -0.12);
    const tpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 14), whiteMatteMat);
    tpRoll.rotation.z = Math.PI / 2;
    tpRoll.position.set(-0.39, 0.62, -0.12);

    wcGroup.add(wcBox, wcShelf, flushPlate, flushBtn1, flushBtn2, bowlBack, bowlFront, seatRing, seatLid, tpHolder, tpRoll);

    // Czarny grzejnik drabinkowy z ręcznikiem na lewej ścianie (X = +3.26, Z = +2.89 — naprzeciwko deszczownicy i słuchawki!)
    const radiatorGroup = new THREE.Group();
    radiatorGroup.position.set(3.26, y0 + 0.72, 2.89);
    radiatorGroup.rotation.y = Math.PI / 2;
    const radW = 0.52;
    const radH = 1.18;
    [-radW / 2, radW / 2].forEach((rx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, radH, 10), darkSteelMat);
      col.position.set(rx, radH / 2, 0);
      col.castShadow = true;
      radiatorGroup.add(col);
    });
    for (let r = 0; r < 11; r++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(radW, 0.018, 0.032), darkSteelMat);
      bar.position.set(0, 0.09 + r * 0.1, 0.012);
      radiatorGroup.add(bar);
    }
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 10), darkSteelMat);
    valve.position.set(-radW / 2, -0.04, 0);
    const towel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.06), pillowMat);
    towel.position.set(0.04, 0.66, 0.025);
    towel.castShadow = true;
    radiatorGroup.add(valve, towel);

    slots.bathroom.add(wcGroup, radiatorGroup);

    // Wspólny dębowy blat z szafką (2 szuflady + czarne uchwyty) i rzeźbioną owalną umywalką nablatową z ceramiki
    const sharedTop = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.045, 0.58, 2, 0.01), oakAccentMat);
    sharedTop.position.set(4.04, y0 + 0.845, 0.62);
    sharedTop.castShadow = true;

    const vanity = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.72, 0.52, 2, 0.015), oakAccentMat);
    vanity.position.set(4.33, y0 + 0.46, 0.6);
    vanity.castShadow = true;
    // Podział 2 szuflad + czarne uchwyty na szafce podumywalkowej
    const drawerSeam = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.014, 0.012), darkSteelMat);
    drawerSeam.position.set(4.33, y0 + 0.46, 0.86);
    [0.64, 0.29].forEach((hy) => {
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.016, 0.022), darkSteelMat);
      pull.position.set(4.33, y0 + hy, 0.87);
      slots.bathroom.add(pull);
    });
    slots.bathroom.add(drawerSeam);

    // Rzeźbiona owalna umywalka ceramiczna (LatheGeometry — zero kwadratów!)
    const basinPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.14, 0.0),
      new THREE.Vector2(0.19, 0.055),
      new THREE.Vector2(0.205, 0.145),
      new THREE.Vector2(0.19, 0.155),
      new THREE.Vector2(0.175, 0.065),
      new THREE.Vector2(0.11, 0.022),
      new THREE.Vector2(0.0, 0.02),
    ];
    const basinMesh = new THREE.Mesh(new THREE.LatheGeometry(basinPts, 32), ceramicMat);
    basinMesh.scale.set(1.56, 1.0, 0.94); // owalna 64 × 38 cm!
    basinMesh.position.set(4.33, y0 + 0.865, 0.62);
    basinMesh.castShadow = true;
    const basinDrain = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.012, 14), darkSteelMat);
    basinDrain.position.set(4.33, y0 + 0.892, 0.62);
    // Dozownik mydła obok umywalki
    const soapBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.12, 14), charcoalCabMat);
    soapBottle.position.set(4.71, y0 + 0.925, 0.56);
    const soapPump = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.045, 10), brassMat);
    soapPump.position.set(4.71, y0 + 1.0, 0.56);

    const bathFaucet = new THREE.Group();
    bathFaucet.position.set(4.33, y0 + 0.865, 0.39);
    const bfStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.3, 14), darkSteelMat);
    bfStem.position.y = 0.15;
    const bfSpout = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 0.16), darkSteelMat);
    bfSpout.position.set(0, 0.28, 0.075);
    bfSpout.rotation.x = 0.12;
    const bfLever = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.02), darkSteelMat);
    bfLever.position.set(0.04, 0.295, 0);
    bathFaucet.add(bfStem, bfSpout, bfLever);

    const mirrorGroup = new THREE.Group();
    mirrorGroup.position.set(4.33, y0 + 1.62, 0.368);
    const mirrorHalo = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.9, 0.015, 2, 0.04), lampGlowMat);
    mirrorHalo.position.z = -0.01;
    const mirrorFrame = new THREE.Mesh(new RoundedBoxGeometry(0.94, 0.86, 0.03, 2, 0.035), darkSteelMat);
    const mirrorGlass = new THREE.Mesh(
      new RoundedBoxGeometry(0.88, 0.8, 0.035, 2, 0.03),
      new THREE.MeshPhysicalMaterial({
        map: createMirrorTexture(),
        roughness: 0.02,
        metalness: 0.88,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
      })
    );
    mirrorGlass.position.z = 0.004;
    mirrorGroup.add(mirrorHalo, mirrorFrame, mirrorGlass);

    slots.bathroom.add(sharedTop, vanity, basinMesh, basinDrain, soapBottle, soapPump, bathFaucet, mirrorGroup);

    if (bathroomType === 'walkin') {
      // Prysznic na CAŁEJ szerokości łazienki (X = 3.23..4.85, szer. 1.62 m), głębokość 0.94 m (Z = 2.42..3.36)
      const tray = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.045, 0.94), whiteMatteMat);
      tray.position.set(4.04, y0 + 0.035, 2.89);
      tray.receiveShadow = true;

      // Elegancki czarny odpływ liniowy przy prawej ścianie
      const linearDrain = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.008, 0.72), darkSteelMat);
      linearDrain.position.set(4.64, y0 + 0.06, 2.89);

      // Pełna zabudowa szklana (10 mm szkło hartowane) na CAŁEJ długości prysznica (X = 3.23..4.85, szer. 1.62 m)
      const glassFixed = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.02, 0.03), glassMat);
      glassFixed.position.set(4.41, y0 + 1.05, 2.43);
      const glassDoor = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.0, 0.03), glassMat);
      glassDoor.position.set(3.61, y0 + 1.04, 2.4);

      // Czarna prowadnica górna, listwa dolna i profile przyścienne na pełną szerokość 1.62 m
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(1.63, 0.045, 0.065), darkSteelMat);
      topRail.position.set(4.04, y0 + 2.06, 2.415);
      const bottomSeal = new THREE.Mesh(new THREE.BoxGeometry(1.63, 0.025, 0.05), darkSteelMat);
      bottomSeal.position.set(4.04, y0 + 0.055, 2.415);
      const wallProfL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.04, 0.055), darkSteelMat);
      wallProfL.position.set(3.245, y0 + 1.05, 2.415);
      const wallProfR = wallProfL.clone();
      wallProfR.position.x = 4.835;
      const centerSeam = new THREE.Mesh(new THREE.BoxGeometry(0.028, 2.02, 0.045), darkSteelMat);
      centerSeam.position.set(3.98, y0 + 1.05, 2.415);

      // Pionowy czarny uchwyt drzwi przesuwnych + 2 rolki na prowadnicy
      const doorHandleOut = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), darkSteelMat);
      doorHandleOut.position.set(3.88, y0 + 1.06, 2.355);
      const doorHandleIn = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), darkSteelMat);
      doorHandleIn.position.set(3.88, y0 + 1.06, 2.445);
      const roller1 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.025, 10), darkSteelMat);
      roller1.rotation.x = Math.PI / 2;
      roller1.position.set(3.39, y0 + 2.03, 2.4);
      const roller2 = roller1.clone();
      roller2.position.x = 3.81;

      // Kolumna prysznicowa z deszczownicą i słuchawką na PRAWEJ ścianie (X = +4.80, Z = +2.89, skierowana do wnętrza -X)
      const showerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.22, 10), darkSteelMat);
      showerPipe.position.set(4.8, y0 + 1.62, 2.89);
      const showerArm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 10), darkSteelMat);
      showerArm.rotation.z = Math.PI / 2;
      showerArm.position.set(4.59, y0 + 2.22, 2.89);
      const rainHead = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 20), darkSteelMat);
      rainHead.position.set(4.39, y0 + 2.19, 2.89);
      const rainNozzles = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.01, 20),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.7, roughness: 0.3 })
      );
      rainNozzles.position.set(4.39, y0 + 2.175, 2.89);
      const mixerBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.28), darkSteelMat);
      mixerBar.position.set(4.8, y0 + 1.08, 2.89);
      const handShower = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.22, 10), darkSteelMat);
      handShower.position.set(4.76, y0 + 1.38, 3.05);
      handShower.rotation.z = 0.25;

      slots.bathroom.add(
        tray,
        linearDrain,
        glassFixed,
        glassDoor,
        topRail,
        bottomSeal,
        wallProfL,
        wallProfR,
        centerSeam,
        doorHandleOut,
        doorHandleIn,
        roller1,
        roller2,
        showerPipe,
        showerArm,
        rainHead,
        rainNozzles,
        mixerBar,
        handShower
      );
    } else {
      // Wersja SPA: Elegancka, nowoczesna wanna z hydromasażem na całej szerokości (X = 4.04, Z = 2.90)
      const spaGroup = new THREE.Group();
      spaGroup.position.set(4.04, y0, 2.9);

      const acrylicMat = new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: 0.1,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });
      const acrylicInnerMat = new THREE.MeshPhysicalMaterial({
        color: '#f1f5f9',
        roughness: 0.15,
        clearcoat: 0.8,
      });
      const chromeJetMat = new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        roughness: 0.16,
        metalness: 0.92,
      });
      const waterMat = new THREE.MeshPhysicalMaterial({
        color: '#38bdf8',
        emissive: '#0284c7',
        emissiveIntensity: 0.28,
        roughness: 0.06,
        metalness: 0.08,
        transparent: true,
        opacity: 0.62,
        clearcoat: 1.0,
      });

      const tw = 1.58;
      const td = 0.88;
      const th = 0.56;

      // Cofnięty czarny cokół + ciepłe podświetlenie ambient LED u podstawy wanny
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(tw - 0.06, 0.08, td - 0.08), darkSteelMat);
      plinth.position.set(0, 0.04, 0.02);
      const underLed = new THREE.Mesh(new THREE.BoxGeometry(tw - 0.1, 0.024, 0.02), lampGlowMat);
      underLed.position.set(0, 0.035, -td / 2 + 0.025);
      spaGroup.add(plinth, underLed);

      // Obudowa zewnętrzna (4 ścianki tworzące głęboką nieckę kąpielową + wyprofilowany biały akryl)
      const rimT = 0.11;
      const wallFront = new THREE.Mesh(new THREE.BoxGeometry(tw, th - 0.08, rimT), acrylicMat);
      wallFront.position.set(0, 0.08 + (th - 0.08) / 2, -td / 2 + rimT / 2);
      wallFront.castShadow = true;
      const wallBack = wallFront.clone();
      wallBack.position.z = td / 2 - rimT / 2;

      const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(rimT, th - 0.08, td - rimT * 2), acrylicMat);
      wallLeft.position.set(-tw / 2 + rimT / 2, 0.08 + (th - 0.08) / 2, 0);
      wallLeft.castShadow = true;
      const wallRight = new THREE.Mesh(new THREE.BoxGeometry(rimT + 0.04, th - 0.08, td - rimT * 2), acrylicMat);
      wallRight.position.set(tw / 2 - (rimT + 0.04) / 2, 0.08 + (th - 0.08) / 2, 0);
      wallRight.castShadow = true;

      // Dno niecki + lekko skośne oparcie pleców po prawej stronie
      const tubFloor = new THREE.Mesh(new THREE.BoxGeometry(tw - rimT * 2, 0.06, td - rimT * 2), acrylicInnerMat);
      tubFloor.position.set(0, 0.11, 0);
      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, td - rimT * 2 - 0.02), acrylicInnerMat);
      backrest.position.set(tw / 2 - 0.24, 0.3, 0);
      backrest.rotation.z = 0.48;

      // Błyszcząca tafla podświetlanej wody SPA z delikatnymi kręgami bąbelków
      const waterSurface = new THREE.Mesh(new THREE.BoxGeometry(tw - rimT * 2 - 0.02, 0.03, td - rimT * 2 - 0.02), waterMat);
      waterSurface.position.set(-0.02, 0.46, 0);

      const bubbleMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.3,
        transparent: true,
        opacity: 0.55,
      });
      [
        [-0.36, -0.18, 0.09],
        [0.0, 0.16, 0.11],
        [0.28, -0.14, 0.08],
        [-0.18, 0.04, 0.07],
        [0.14, 0.08, 0.085],
      ].forEach(([bx, bz, br]) => {
        const ring = new THREE.Mesh(new THREE.RingGeometry(br * 0.55, br, 16), bubbleMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(bx, 0.478, bz);
        spaGroup.add(ring);
      });

      // Chromowane dysze hydromasażu: 6 dużych bocznych + 4 plecowe + 6 dennych dysz powietrznych!
      const jetGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.016, 14);
      const jetCoreGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10);
      [-0.38, -0.02, 0.32].forEach((jx) => {
        [-td / 2 + rimT + 0.004, td / 2 - rimT - 0.004].forEach((jz) => {
          const jet = new THREE.Mesh(jetGeo, chromeJetMat);
          jet.rotation.x = Math.PI / 2;
          jet.position.set(jx, 0.32, jz);
          const core = new THREE.Mesh(jetCoreGeo, darkSteelMat);
          core.rotation.x = Math.PI / 2;
          core.position.set(jx, 0.32, jz);
          spaGroup.add(jet, core);
        });
      });
      // Dysze powietrzne na dnie niecki
      [-0.4, -0.14, 0.12].forEach((fx) => {
        [-0.15, 0.15].forEach((fz) => {
          const floorJet = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 12), chromeJetMat);
          floorJet.position.set(fx, 0.145, fz);
          spaGroup.add(floorJet);
        });
      });
      // 4 dysze masażu pleców na oparciu
      [-0.12, 0.12].forEach((bz) => {
        [0.28, 0.39].forEach((by) => {
          const bJet = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.014, 12), chromeJetMat);
          bJet.rotation.z = Math.PI / 2 + 0.48;
          bJet.position.set(tw / 2 - 0.22 + (by - 0.28) * 0.45, by, bz);
          spaGroup.add(bJet);
        });
      });

      // Ergonomiczny antracytowy zagłówek SPA na prawym rancie
      const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.075, 0.38), charcoalCabMat);
      headrest.position.set(tw / 2 - 0.09, th + 0.028, 0);
      headrest.rotation.z = 0.18;
      headrest.castShadow = true;

      // Cyfrowy panel dotykowy sterowania hydromasażem i chromoterapią na przednim rancie (w zasięgu ręki!)
      const ctrlPanel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.016, 0.075), darkSteelMat);
      ctrlPanel.position.set(0.16, th + 0.006, -td / 2 + 0.055);
      const ctrlScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.018, 0.042),
        new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.75 })
      );
      ctrlScreen.position.set(0.16, th + 0.008, -td / 2 + 0.055);

      // Nawannowa armatura kaskadowa (wylewka wodospadowa + 2 pokrętła + wyciągana słuchawka) na tylnym rancie
      const cascadeBase = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.07), darkSteelMat);
      cascadeBase.position.set(-0.08, th + 0.05, td / 2 - 0.055);
      const cascadeSpout = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.15), darkSteelMat);
      cascadeSpout.position.set(-0.08, th + 0.09, td / 2 - 0.11);
      const knob1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.07, 12), darkSteelMat);
      knob1.position.set(-0.24, th + 0.035, td / 2 - 0.055);
      const knob2 = knob1.clone();
      knob2.position.x = 0.08;
      const spaHand = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.16, 10), darkSteelMat);
      spaHand.position.set(0.2, th + 0.08, td / 2 - 0.055);
      spaHand.rotation.x = -0.2;

      // Dębowa półka kąpielowa SPA w poprzek wanny ze świeczką i zwiniętym ręcznikiem
      const caddy = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, td - 0.04), oakAccentMat);
      caddy.position.set(-0.46, th + 0.014, 0);
      caddy.castShadow = true;
      const spaCandle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.08, 12), lampGlowMat);
      spaCandle.position.set(-0.46, th + 0.065, -0.14);
      const rolledTowel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 14), cabinetWarmMat);
      rolledTowel.rotation.z = Math.PI / 2;
      rolledTowel.position.set(-0.46, th + 0.08, 0.16);

      spaGroup.add(
        wallFront,
        wallBack,
        wallLeft,
        wallRight,
        tubFloor,
        backrest,
        waterSurface,
        headrest,
        ctrlPanel,
        ctrlScreen,
        cascadeBase,
        cascadeSpout,
        knob1,
        knob2,
        spaHand,
        caddy,
        spaCandle,
        rolledTowel
      );

      slots.bathroom.add(spaGroup);
    }
  }

  let lastConfig = null;

  function applyConfig(config, changedKey = null) {
    const prev = lastConfig;
    const isInit = !prev;

    if (isInit || prev.foundation !== config.foundation) {
      buildFoundation(config.foundation);
      if (!isInit && changedKey === 'foundation') dropIn.trigger(slots.foundation, 0, 0.7, 0.45);
    }
    if (isInit || prev.facade !== config.facade || prev.windows !== config.windows) {
      buildShell(config.facade, config.windows);
      if (!isInit && changedKey === 'facade') dropIn.trigger(slots.shell, 0, 0.55, 0.45);
    }
    if (isInit || prev.windows !== config.windows) {
      buildWindows(config.windows);
      if (!isInit && changedKey === 'windows') dropIn.trigger(slots.windows, 0, 0.9, 0.5);
    }
    if (isInit || prev.roof !== config.roof || prev.facade !== config.facade) {
      buildRoof(config.roof, config.facade);
      if (!isInit && changedKey === 'roof') dropIn.trigger(slots.roof, 0, 1.35, 0.55);
    }
    if (isInit || prev.terrace !== config.terrace) {
      buildTerrace(config.terrace);
      if (!isInit && changedKey === 'terrace') dropIn.trigger(slots.terrace, 0, 1.15, 0.52);
    }
    if (isInit || prev.floor !== config.floor) {
      buildFloor(config.floor);
      if (!isInit && changedKey === 'floor') dropIn.trigger(slots.floor, 0, 0.35, 0.4);
    }
    if (isInit || prev.layout !== config.layout || prev.windows !== config.windows) {
      buildLayout(config.layout, config.windows);
      if (!isInit && changedKey === 'layout') dropIn.trigger(slots.layout, 0, 1.25, 0.52);
    }
    if (isInit || prev.kitchen !== config.kitchen) {
      buildKitchen(config.kitchen);
      if (!isInit && changedKey === 'kitchen') dropIn.trigger(slots.kitchen, 0, 1.45, 0.58);
    }
    if (isInit || prev.walls !== config.walls) {
      applyWallPalette(config.walls);
    }
    if (isInit || prev.bathroom !== config.bathroom) {
      buildBathroom(config.bathroom);
      if (!isInit && changedKey === 'bathroom') dropIn.trigger(slots.bathroom, 0, 1.35, 0.54);
    }
    if (isInit) {
      // Zawsze standardowa instalacja grzewcza (rekuperacja + 3 piece kondensacyjne w cenie)
      buildEnergySystems('ir', config.roof);
    }

    lastConfig = { ...config };
  }

  return { houseRoot, slots, dropIn, applyConfig };
}

/**
 * Tworzy gotowe otoczenie frontowe działki (płyty podjazdu, ścieżka, rabata z roślinami i pickup).
 * Współdzielone między konfigurator OFERTA i finałowy etap na stronie START.
 */
export function createFinishedYardGroup(slabPBR = createConcreteSlabPBR(1, 1)) {
  const yardGroup = new THREE.Group();
  const slabMat = new THREE.MeshStandardMaterial({
    map: slabPBR.map,
    bumpMap: slabPBR.bumpMap,
    bumpScale: 0.02,
    roughness: 0.84,
  });
  const mulchMat = getMulchMaterial();
  const edgingMat = new THREE.MeshStandardMaterial({ color: '#272a30', roughness: 0.5, metalness: 0.45 });
  const bollardMat = new THREE.MeshStandardMaterial({ color: '#1f2329', roughness: 0.42, metalness: 0.55 });
  const bollardGlowMat = new THREE.MeshStandardMaterial({
    color: '#fef3c7',
    emissive: '#f59e0b',
    emissiveIntensity: 0.9,
  });

  const addBollard = (bx, bz) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.46, 12), bollardMat);
    post.position.set(bx, 0.24, bz);
    post.castShadow = true;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.07, 12), bollardGlowMat);
    cap.position.set(bx, 0.41, bz);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.02, 12), bollardMat);
    hat.position.set(bx, 0.455, bz);
    yardGroup.add(post, cap, hat);
  };

  let bedSeed = 1;
  const addMulchBed = (w, d, cx, cz) => {
    const bed = new THREE.Mesh(new RoundedBoxGeometry(w, 0.06, d, 2, 0.02), mulchMat);
    bed.position.set(cx, 0.032, cz);
    bed.receiveShadow = true;
    // Naturalna, ręcznie układana obwódka z kamieni polnych / otoczaków wokół grządki z kwiatami!
    const stoneRing = createStoneBorderRing(w, d, cx, cz, bedSeed++);
    yardGroup.add(bed, stoneRing);
  };

  const place = (obj, x, z, y = 0.05, rotY = 0) => {
    obj.position.set(x, y, z);
    obj.rotation.y = rotY;
    yardGroup.add(obj);
  };

  // 1. Płyty podjazdu i ścieżki do drzwi wejściowych
  const slabCount = 7;
  for (let i = 0; i < slabCount; i++) {
    const sz = 4.85 + i * 0.88;
    const driveSlab = new THREE.Mesh(new RoundedBoxGeometry(3.96, 0.06, 0.6, 2, 0.015), slabMat);
    driveSlab.position.set(-3.65, 0.042, sz);
    driveSlab.castShadow = true;
    driveSlab.receiveShadow = true;
    yardGroup.add(driveSlab);

    const walkSlab = new THREE.Mesh(new RoundedBoxGeometry(1.68, 0.06, 0.6, 2, 0.015), slabMat);
    walkSlab.position.set(0.05, 0.042, sz);
    walkSlab.castShadow = true;
    walkSlab.receiveShadow = true;
    yardGroup.add(walkSlab);
  }

  // 2. Frontowa rabata z korą sosnową, trawami ozdobnymi z kłosami, lawendą, bukszpanem i kamieniami
  addMulchBed(0.76, 5.6, -1.23, 7.55);
  const frontSpecs = [
    [-1.25, 5.05, 'evergreen', 1.05],
    [-1.2, 5.85, 'grass', 0.95],
    [-1.26, 6.65, 'lavender', 1.05],
    [-1.18, 7.45, 'hydrangea', 0.9],
    [-1.24, 8.3, 'grass', 1.05],
    [-1.2, 9.15, 'lavender', 1.0],
    [-1.24, 9.92, 'evergreen', 0.95],
  ];
  frontSpecs.forEach(([px, pz, type, sc], i) => {
    const mesh =
      type === 'grass' ? createOrnamentalGrass(sc, true) : createDetailedShrub(sc, type);
    place(mesh, px, pz, 0.055, i * 1.1);
  });
  place(createGardenRock(0.65), -1.05, 6.25, 0.05, 0.5);
  place(createGardenRock(0.55), -1.4, 8.72, 0.05, 1.9);
  [5.55, 7.25, 8.95].forEach((lz) => addBollard(-0.9, lz));

  // 3. Przedogródek po prawej stronie (rabata z hortensjami, trawami, lawendą i głazami)
  addMulchBed(4.4, 3.6, 7.35, 7.6);
  place(createDetailedShrub(1.35, 'evergreen'), 6.0, 8.5, 0.06, 0.4);
  place(createDetailedShrub(1.2, 'hydrangea'), 6.9, 6.7, 0.06, 1.2);
  place(createDetailedShrub(1.15, 'hydrangea'), 8.2, 6.5, 0.06, 2.3);
  place(createOrnamentalGrass(1.25, true), 5.8, 6.5, 0.06, 0.8);
  place(createOrnamentalGrass(1.15, true), 7.6, 8.7, 0.06, 2.1);
  place(createDetailedShrub(1.1, 'lavender'), 5.9, 7.4, 0.06, 0.2);
  place(createDetailedShrub(1.05, 'lavender'), 6.7, 7.9, 0.06, 1.7);
  place(createGardenRock(1.25), 7.45, 7.5, 0.05, 0.8);
  place(createGardenRock(0.85), 8.25, 7.95, 0.05, 2.4);
  addBollard(5.2, 6.2);

  // 4. Donice architektoniczne po bokach strefy tarasowej (Ogród / Taras)
  [
    [-5.45, -5.25],
    [3.75, -5.25],
  ].forEach(([dx, dz], idx) => {
    const pot = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.46, 0.76, 2, 0.03), edgingMat);
    pot.position.set(dx, 0.23, dz);
    pot.castShadow = true;
    pot.receiveShadow = true;
    const potMulch = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.68), mulchMat);
    potMulch.position.set(dx, 0.45, dz);
    yardGroup.add(pot, potMulch);
    place(createOrnamentalGrass(1.05, true), dx - 0.1, dz - 0.06, 0.46, idx * 1.4);
    place(createDetailedShrub(0.72, 'evergreen'), dx + 0.14, dz + 0.1, 0.46, idx * 0.9);
  });

  // 5. Tylny ogród — 2 bogate narożne rabaty za tarasem (hortensje, trawy ozdobne, lawenda, zimozielone, głazy)
  addMulchBed(4.8, 2.4, -7.4, -8.85);
  place(createDetailedShrub(1.3, 'evergreen'), -9.0, -8.2, 0.06, 0.6);
  place(createDetailedShrub(1.25, 'hydrangea'), -7.9, -8.0, 0.06, 1.5);
  place(createDetailedShrub(1.15, 'hydrangea'), -6.0, -8.1, 0.06, 2.7);
  place(createOrnamentalGrass(1.3, true), -5.6, -9.1, 0.06, 0.3);
  place(createOrnamentalGrass(1.2, true), -8.4, -9.4, 0.06, 1.8);
  place(createDetailedShrub(1.1, 'lavender'), -6.9, -7.95, 0.06, 0.9);
  place(createGardenRock(1.35), -7.1, -8.65, 0.05, 1.2);
  addBollard(-5.15, -7.65);

  addMulchBed(4.8, 2.5, 7.4, -8.8);
  place(createDetailedShrub(1.35, 'evergreen'), 9.0, -8.1, 0.06, 1.1);
  place(createDetailedShrub(1.25, 'hydrangea'), 7.6, -7.95, 0.06, 0.4);
  place(createDetailedShrub(1.2, 'hydrangea'), 5.8, -8.15, 0.06, 2.2);
  place(createOrnamentalGrass(1.3, true), 5.6, -9.2, 0.06, 1.5);
  place(createOrnamentalGrass(1.2, true), 8.2, -9.35, 0.06, 2.9);
  place(createDetailedShrub(1.1, 'lavender'), 6.7, -7.9, 0.06, 0.7);
  place(createGardenRock(1.2), 7.2, -8.85, 0.05, 0.5);
  place(createGardenRock(0.8), 6.2, -8.7, 0.05, 2.1);
  addBollard(4.9, -7.55);

  // 6. Zielona rabata wzdłuż lewej granicy działki (piękny widok z okna bocznego między salonem a kuchnią!)
  addMulchBed(1.25, 6.2, -9.25, 0.4);
  [
    [-9.25, -2.1, 'evergreen', 1.15],
    [-9.2, -0.95, 'grass', 1.15],
    [-9.28, 0.2, 'hydrangea', 1.1],
    [-9.22, 1.35, 'lavender', 1.1],
    [-9.26, 2.45, 'grass', 1.2],
  ].forEach(([px, pz, type, sc], i) => {
    const mesh =
      type === 'grass' ? createOrnamentalGrass(sc, true) : createDetailedShrub(sc, type);
    place(mesh, px, pz, 0.06, i * 1.3);
  });
  place(createGardenRock(0.95), -8.95, -0.35, 0.05, 0.6);

  // 7. Terenowy pickup Crew-Cab zaparkowany na podjeździe
  const pickup = createOffroadPickup();
  pickup.position.set(-3.55, 0.07, 7.25);
  pickup.rotation.y = 0.06;
  yardGroup.add(pickup);

  return yardGroup;
}

/**
 * Interaktywna scena 3D Konfiguratora 70 m² (zakładka OFERTA).
 */
export function mountHouseConfiguratorScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#eef1f5');
  scene.fog = new THREE.Fog('#eef1f5', 30, 68);

  const camera = new THREE.PerspectiveCamera(40, 16 / 10, 0.1, 130);
  camera.position.set(13.5, 8.2, 14.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.52;
  pmrem.dispose();

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.minDistance = 4.2;
  controls.maxDistance = 30;
  controls.target.set(0, 1.7, 0);

  let userControlling = false;
  controls.addEventListener('start', () => {
    userControlling = true;
  });

  const hemi = new THREE.HemisphereLight('#f8fafc', '#a8b2a5', 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff8eb', 1.65);
  sun.position.set(14, 21, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 55;
  const d = 15;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const fillLight = new THREE.DirectionalLight('#dbeafe', 0.42);
  fillLight.position.set(-14, 9, -12);
  scene.add(fillLight);

  const warmLivingLight = new THREE.PointLight('#ffebd2', 1.35, 11, 1.6);
  warmLivingLight.position.set(-2.4, 2.65, -0.4);
  const warmNightLight = new THREE.PointLight('#ffebd2', 1.05, 9, 1.6);
  warmNightLight.position.set(3.2, 2.65, 0.4);
  scene.add(warmLivingLight, warmNightLight);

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
  scene.add(createInstancedLawnTufts({ includeFrontDrive: true }));

  const gravelApron = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.05, 8.4),
    new THREE.MeshStandardMaterial({ map: gravelTex, bumpMap: gravelTex, bumpScale: 0.025, roughness: 0.94 })
  );
  gravelApron.position.y = 0.035;
  gravelApron.receiveShadow = true;
  scene.add(gravelApron);

  scene.add(createFinishedYardGroup(slabPBR));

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

  // Zróżnicowany, realistyczny drzewostan wokół działki (klony, białe brzozy wielopniowe i ozdobne sosny)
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

  const { houseRoot, slots, dropIn, applyConfig } = createHouseAssembly(slabPBR);
  scene.add(houseRoot);

  const CAMERA_PRESETS = {
    exterior: { pos: new THREE.Vector3(14.8, 9.2, 16.5), target: new THREE.Vector3(-0.4, 1.5, 1.4) },
    front: { pos: new THREE.Vector3(-3.8, 4.8, -14.0), target: new THREE.Vector3(-1.0, 1.7, -2.4) },
    terrace: { pos: new THREE.Vector3(-8.8, 6.2, -14.2), target: new THREE.Vector3(-0.8, 1.3, -4.4) },
    roof: { pos: new THREE.Vector3(13.6, 10.2, 13.0), target: new THREE.Vector3(0, 2.8, 0) },
    top: { pos: new THREE.Vector3(0.0, 15.8, 5.2), target: new THREE.Vector3(0, 0.6, 0) },
    interior: { pos: new THREE.Vector3(-2.5, 11.4, -9.5), target: new THREE.Vector3(0, 0.9, 0.2) },
    kitchen: { pos: new THREE.Vector3(-0.6, 6.6, -3.2), target: new THREE.Vector3(-3.2, 1.0, 1.5) },
    bathroom: { pos: new THREE.Vector3(2.2, 6.8, -1.5), target: new THREE.Vector3(3.8, 1.0, 1.9) },
  };

  let desiredPos = CAMERA_PRESETS.exterior.pos.clone();
  let desiredTarget = CAMERA_PRESETS.exterior.target.clone();
  let cameraMoving = false;
  let targetRoofOpen = false;

  function setRoofOpen(open) {
    targetRoofOpen = Boolean(open);
  }

  function focusCamera(presetKey) {
    const preset = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.exterior;
    desiredPos = preset.pos.clone();
    desiredTarget = preset.target.clone();
    userControlling = false;
    cameraMoving = true;
  }

  function handleResize() {
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;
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

    // Płynne podnoszenie / chowanie dachu przy konfiguracji wnętrza
    const targetY = targetRoofOpen ? 4.8 : 0;
    slots.roofPivot.position.y += (targetY - slots.roofPivot.position.y) * (1 - Math.exp(-6.5 * dt));
    slots.roofPivot.visible = slots.roofPivot.position.y < 4.25;

    if (cameraMoving && !userControlling) {
      camera.position.lerp(desiredPos, 1 - Math.exp(-4.0 * dt));
      controls.target.lerp(desiredTarget, 1 - Math.exp(-4.5 * dt));
      if (camera.position.distanceTo(desiredPos) < 0.04) {
        cameraMoving = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(animate);

  return {
    applyConfig,
    setRoofOpen,
    focusCamera,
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
