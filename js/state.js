import { BASE_HOUSE_PRICE, CONFIG_STEPS, DEFAULT_CONFIG, formatPLN, GROUND_PREP_STAGES } from './configData.js';

const listeners = new Set();

function loadSavedUiState() {
  try {
    const raw = sessionStorage.getItem('staldom_ui_state_v3') || sessionStorage.getItem('staldom_ui_state_v2');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!sessionStorage.getItem('staldom_ui_state_v3') && parsed.config) {
      parsed.config.layout = 'custom_office';
    }
    if (parsed.config && !['custom_office', 'family_2bed'].includes(parsed.config.layout)) {
      parsed.config.layout = 'custom_office';
    }
    if (parsed.config && !['warm_sand', 'dark_espresso', 'bold_cobalt'].includes(parsed.config.walls)) {
      parsed.config.walls = 'warm_sand';
    }
    if (parsed.config && 'energy' in parsed.config) {
      delete parsed.config.energy;
    }
    return parsed;
  } catch {
    return null;
  }
}

const savedUi = loadSavedUiState();

const state = {
  activeTab: ['start', 'przygotowanie', 'oferta', 'kontakt'].includes(savedUi?.activeTab) ? savedUi.activeTab : 'start', // 'start' | 'przygotowanie' | 'oferta' | 'kontakt'
  groundStage:
    typeof savedUi?.groundStage === 'number'
      ? Math.max(0, Math.min(GROUND_PREP_STAGES.length - 1, savedUi.groundStage))
      : 0, // 0..4
  groundAutoPlay: true,
  activeStepIndex:
    typeof savedUi?.activeStepIndex === 'number'
      ? Math.max(0, Math.min(CONFIG_STEPS.length - 1, savedUi.activeStepIndex))
      : 0, // 0..8
  roofOpen: Boolean(savedUi?.roofOpen),
  cameraPreset: savedUi?.cameraPreset || 'exterior', // 'exterior' | 'front' | 'terrace' | 'roof' | 'top' | 'interior' | 'kitchen' | 'bathroom'
  cameraSeq: 0,
  config: savedUi?.config ? { ...DEFAULT_CONFIG, ...savedUi.config } : { ...DEFAULT_CONFIG },
  lastChangedKey: null,
  changeSeq: 0,
  summaryDrawerOpen: false,
};

function persistUiState() {
  try {
    sessionStorage.setItem(
      'staldom_ui_state_v3',
      JSON.stringify({
        activeTab: state.activeTab,
        groundStage: state.groundStage,
        activeStepIndex: state.activeStepIndex,
        roofOpen: state.roofOpen,
        cameraPreset: state.cameraPreset,
        config: state.config,
      })
    );
  } catch {
    // Ignore storage quota / privacy restrictions
  }
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify(reason = 'update') {
  persistUiState();
  for (const fn of listeners) {
    fn(state, reason);
  }
}

export function setActiveTab(tab) {
  if (state.activeTab === tab) return;
  state.activeTab = tab;
  notify('tab');
}

export function setGroundStage(stageIndex, stopAutoPlay = false) {
  state.groundStage = Math.max(0, Math.min(GROUND_PREP_STAGES.length - 1, stageIndex));
  if (stopAutoPlay) state.groundAutoPlay = false;
  notify('groundStage');
}

export function toggleGroundAutoPlay(forceValue) {
  state.groundAutoPlay = typeof forceValue === 'boolean' ? forceValue : !state.groundAutoPlay;
  notify('groundAutoPlay');
}

export function setActiveStep(index) {
  const clamped = Math.max(0, Math.min(CONFIG_STEPS.length - 1, index));
  state.activeStepIndex = clamped;
  const step = CONFIG_STEPS[clamped];
  state.roofOpen = Boolean(step.openRoof);
  state.cameraPreset = step.cameraPreset;
  state.cameraSeq += 1;
  notify('step');
}

export function selectOption(stepKey, optionId) {
  if (state.config[stepKey] === optionId) {
    // Re-trigger gentle drop animation if clicked again
    state.lastChangedKey = stepKey;
    state.changeSeq += 1;
    notify('option');
    return;
  }
  state.config = { ...state.config, [stepKey]: optionId };
  state.lastChangedKey = stepKey;
  state.changeSeq += 1;
  notify('option');
}

export function setRoofOpen(open) {
  state.roofOpen = Boolean(open);
  notify('roof');
}

export function setCameraPreset(preset) {
  state.cameraPreset = preset;
  state.cameraSeq += 1;
  if (preset === 'top' || preset === 'interior' || preset === 'kitchen' || preset === 'bathroom') {
    state.roofOpen = true;
  } else if (preset === 'exterior' || preset === 'roof' || preset === 'front' || preset === 'terrace') {
    state.roofOpen = false;
  }
  notify('camera');
}

export function setSummaryDrawerOpen(open) {
  state.summaryDrawerOpen = Boolean(open);
  notify('drawer');
}

export function resetConfig() {
  state.config = { ...DEFAULT_CONFIG };
  state.lastChangedKey = 'all';
  state.changeSeq += 1;
  notify('option');
}

export function getPricingSummary() {
  const items = [];
  let foundationPrice = 0;
  let extrasPrice = 0;

  for (const step of CONFIG_STEPS) {
    const selectedId = state.config[step.key];
    const opt = step.options.find((o) => o.id === selectedId) || step.options[0];
    if (step.key === 'foundation') {
      foundationPrice = opt.price;
    } else {
      extrasPrice += opt.price;
    }
    items.push({
      stepNumber: step.number,
      key: step.key,
      group: step.group,
      stepTitle: step.title,
      optionName: opt.name,
      price: opt.price,
    });
  }

  const totalPrice = BASE_HOUSE_PRICE + foundationPrice + extrasPrice;
  const pricePerSqm = Math.round(totalPrice / 70);

  return {
    basePrice: BASE_HOUSE_PRICE,
    foundationPrice,
    extrasPrice,
    totalPrice,
    pricePerSqm,
    items,
  };
}

export function getConfigSummaryText() {
  const pricing = getPricingSummary();
  const lines = [
    'KONFIGURACJA DOMU STALOWEGO 70 m² (STALDOM)',
    '================================================',
    `Baza („Wnoszę meble i mieszkam” — stal 3 mm, wełna 15/30/15 cm, rekuperacja, 3 piece, łazienka, podłogi): ${formatPLN(pricing.basePrice)}`,
    '',
    'Wybrane opcje (10/10):',
    ...pricing.items.map(
      (item) =>
        `${item.stepNumber}. ${item.stepTitle}: ${item.optionName} (${
          item.price === 0 ? 'w cenie' : item.price > 0 ? '+' + formatPLN(item.price) : '-' + formatPLN(Math.abs(item.price))
        })`
    ),
    '',
    `RAZEM (szacunkowo brutto 8% VAT): ${formatPLN(pricing.totalPrice)} (ok. ${formatPLN(pricing.pricePerSqm)}/m²)`,
  ];
  return lines.join('\n');
}
