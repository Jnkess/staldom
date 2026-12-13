import { CONFIG_STEPS, formatPLN, GROUND_PREP_STAGES } from './configData.js';
import {
  getConfigSummaryText,
  getPricingSummary,
  getState,
  resetConfig,
  selectOption,
  setActiveStep,
  setActiveTab,
  setCameraPreset,
  setGroundStage,
  setRoofOpen,
  setSummaryDrawerOpen,
  subscribe,
  toggleGroundAutoPlay,
} from './state.js';
import { mountGroundPrepScene } from './groundPrepScene.js';
import { mountHouseConfiguratorScene } from './houseConfiguratorScene.js';

// Elementy DOM
const navTabs = document.querySelectorAll('.nav-tab');
const viewStart = document.getElementById('view-start');
const viewPrzygotowanie = document.getElementById('view-przygotowanie');
const viewOferta = document.getElementById('view-oferta');
const viewKontakt = document.getElementById('view-kontakt');

// Inicjalizacja scen 3D (leniwa dla Oferty, aby oszczędzać zasoby mobilne do czasu przejścia na zakładkę)
let groundScene = null;
let houseScene = null;
let autoPlayTimer = null;

function ensureGroundScene() {
  if (!groundScene) {
    const host = document.getElementById('ground-canvas-host');
    groundScene = mountGroundPrepScene(host);
    groundScene.setStage(getState().groundStage);
  }
}

function ensureHouseScene() {
  if (!houseScene) {
    const host = document.getElementById('house-canvas-host');
    houseScene = mountHouseConfiguratorScene(host);
    const st = getState();
    houseScene.applyConfig(st.config, null);
    houseScene.setRoofOpen(st.roofOpen);
    houseScene.focusCamera(st.cameraPreset);
  }
}

// =================== RENDEROWANIE NAWIGACJI ===================
function renderTabs(state) {
  navTabs.forEach((btn) => {
    const isActive = btn.dataset.tab === state.activeTab;
    btn.className = `nav-tab whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-all sm:px-4 sm:text-sm ${
      isActive ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-600 hover:text-stone-900'
    }`;
  });

  viewStart.classList.toggle('hidden', state.activeTab !== 'start');
  viewPrzygotowanie.classList.toggle('hidden', state.activeTab !== 'przygotowanie');
  viewOferta.classList.toggle('hidden', state.activeTab !== 'oferta');
  viewKontakt.classList.toggle('hidden', state.activeTab !== 'kontakt');

  if (state.activeTab === 'przygotowanie') {
    ensureGroundScene();
    groundScene?.setActive(true);
    houseScene?.setActive(false);
  } else if (state.activeTab === 'oferta') {
    ensureHouseScene();
    houseScene?.setActive(true);
    groundScene?.setActive(false);
  } else {
    groundScene?.setActive(false);
    houseScene?.setActive(false);
  }
}

// =================== RENDEROWANIE START (PRZYGOTOWANIE GRUNTU) ===================
function renderGroundPrep(state) {
  const stage = GROUND_PREP_STAGES[state.groundStage];
  document.getElementById('ground-stage-pill').textContent = `ETAP ${stage.id + 1} / ${GROUND_PREP_STAGES.length}`;
  document.getElementById('ground-stage-duration').textContent = stage.duration;
  const costBadge = document.getElementById('ground-stage-cost-badge');
  costBadge.innerHTML =
    stage.costLabel === 'W cenie'
      ? `Koszt etapu: <span class="text-emerald-600">✓</span> <span class="text-emerald-700">W cenie</span>`
      : `Koszt etapu: ${stage.costLabel}`;
  const playBtn = document.getElementById('ground-play-btn');
  const iconPause = document.getElementById('ground-icon-pause');
  const iconPlay = document.getElementById('ground-icon-play');
  if (iconPause && iconPlay) {
    iconPause.classList.toggle('hidden', !state.groundAutoPlay);
    iconPlay.classList.toggle('hidden', state.groundAutoPlay);
  }
  if (playBtn) {
    const label = state.groundAutoPlay ? 'Pauza' : 'Odtwórz';
    playBtn.setAttribute('aria-label', label);
    playBtn.setAttribute('title', label);
  }

  const listHost = document.getElementById('ground-stage-list');
  listHost.innerHTML = GROUND_PREP_STAGES.map((item) => {
    const active = item.id === state.groundStage;
    const passed = item.id < state.groundStage;
    return `
      <button
        data-ground-stage="${item.id}"
        class="flex w-full flex-col justify-between gap-1 rounded-xl border px-2.5 py-1.5 text-left transition lg:flex-row lg:items-center lg:px-3 lg:py-2 ${
          active
            ? 'border-amber-500 bg-amber-50/70 shadow-xs'
            : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50'
        }"
      >
        <div class="flex items-center gap-2 lg:gap-2.5">
          <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold lg:h-6 lg:w-6 lg:text-xs ${
            active
              ? 'bg-stone-900 text-amber-400'
              : passed
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-stone-100 text-stone-500'
          }">
            ${passed ? '✓' : item.id + 1}
          </span>
          <div class="min-w-0">
            <div class="text-[10.5px] font-bold leading-tight lg:text-xs ${active ? 'text-stone-900' : 'text-stone-700'}">${item.shortTitle}</div>
            <div class="text-[10px] text-stone-500 lg:text-[11px]">${item.duration}</div>
          </div>
        </div>
        <span class="inline-flex items-center gap-1 pl-7 text-[10px] font-semibold lg:pl-0 lg:text-[11px] ${
          item.costValue > 0 ? (active ? 'text-amber-800' : 'text-stone-500') : 'text-emerald-700'
        }">${
          item.costValue > 0
            ? '~' + formatPLN(item.costValue)
            : '<span class="font-extrabold text-emerald-600">✓</span> W cenie'
        }</span>
      </button>
    `;
  }).join('');

  listHost.querySelectorAll('[data-ground-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setGroundStage(Number(btn.dataset.groundStage), true);
    });
  });

  if (groundScene) {
    groundScene.setStage(state.groundStage);
  }
}

function syncGroundAutoPlay(state) {
  if (autoPlayTimer) {
    clearTimeout(autoPlayTimer);
    autoPlayTimer = null;
  }
  if (state.groundAutoPlay && state.activeTab === 'przygotowanie') {
    const delayMs = state.groundStage === GROUND_PREP_STAGES.length - 1 ? 4200 : 3400;
    autoPlayTimer = setTimeout(() => {
      const cur = getState();
      if (!cur.groundAutoPlay || cur.activeTab !== 'przygotowanie') return;
      const next = (cur.groundStage + 1) % GROUND_PREP_STAGES.length;
      setGroundStage(next, false);
    }, delayMs);
  }
}

// =================== RENDEROWANIE OFERTA (KONFIGURATOR 10 OPCJI) ===================
let toastTimeout = null;
function showDropInToast(text) {
  const toast = document.getElementById('dropin-toast');
  if (!toast) return;
  toast.textContent = text;
  toast.classList.remove('hidden', 'toast-pop');
  void toast.offsetWidth; // reset animation
  toast.classList.add('toast-pop');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2200);
}

function renderConfigurator(state, reason) {
  const step = CONFIG_STEPS[state.activeStepIndex];
  const selectedOptionId = state.config[step.key];

  // Nagłówek kroku
  document.getElementById('step-group-badge').textContent = `${step.group.toUpperCase()} • KROK ${step.number} Z ${
    CONFIG_STEPS.length
  }`;
  document.getElementById('step-title').textContent = `${step.number}. ${step.title}`;

  // Pasek 10 pigułek kroków
  const pillsBar = document.getElementById('step-pills-bar');
  pillsBar.innerHTML = CONFIG_STEPS.map((s, idx) => {
    const isActive = idx === state.activeStepIndex;
    const isInterior = s.group === 'Wnętrze';
    return `
      <button
        data-step-idx="${idx}"
        class="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
          isActive
            ? 'bg-stone-900 text-amber-400 shadow-xs'
            : isInterior
              ? 'bg-amber-50/80 text-stone-700 hover:bg-amber-100'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
        }"
        title="${s.number}. ${s.title}"
      >
        ${s.number}
      </button>
    `;
  }).join('');

  pillsBar.querySelectorAll('[data-step-idx]').forEach((btn) => {
    btn.addEventListener('click', () => setActiveStep(Number(btn.dataset.stepIdx)));
  });

  // Przewiń aktywny numerek w zasięg wzroku na telefonie
  const activePill = pillsBar.querySelector(`[data-step-idx="${state.activeStepIndex}"]`);
  if (activePill) {
    activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  // Karty 3 wariantów dla aktywnego kroku
  const optionsContainer = document.getElementById('step-options-container');
  optionsContainer.innerHTML = step.options
    .map((opt) => {
      const selected = opt.id === selectedOptionId;
      const priceHtml =
        opt.price === 0
          ? `<span class="text-emerald-500">✓</span> W cenie`
          : opt.price > 0
            ? `+ ${formatPLN(opt.price)}`
            : `- ${formatPLN(Math.abs(opt.price))}`;
      return `
        <button
          data-opt-id="${opt.id}"
          class="group flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
            selected
              ? 'border-stone-900 bg-stone-900/[0.03] ring-1 ring-stone-900 shadow-xs'
              : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50/60'
          }"
        >
          <span
            class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/10 shadow-inner"
            style="background-color: ${opt.swatch}"
          >
            ${
              selected
                ? `<span class="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-stone-900 shadow">✓</span>`
                : ''
            }
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center justify-between gap-1.5">
              <span class="font-display text-sm font-bold text-stone-900">${opt.name}</span>
              <span class="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold ${
                selected ? 'bg-stone-900 text-amber-400' : opt.price === 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-800'
              }">
                ${priceHtml}
              </span>
            </div>
            <p class="mt-1 text-xs leading-relaxed text-stone-600">${opt.description}</p>
            ${
              opt.badge
                ? opt.badge === 'W cenie'
                  ? `<span class="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800"><span class="font-extrabold text-emerald-600">✓</span> W cenie</span>`
                  : `<span class="mt-2 inline-block rounded-full bg-amber-100/75 px-2 py-0.5 text-[10px] font-semibold text-amber-900">${opt.badge}</span>`
                : ''
            }
          </div>
        </button>
      `;
    })
    .join('');

  optionsContainer.querySelectorAll('[data-opt-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const optId = btn.dataset.optId;
      const chosen = step.options.find((o) => o.id === optId);
      selectOption(step.key, optId);
      if (chosen) {
        showDropInToast(`✓ Dodano do modelu 3D: ${chosen.name}`);
      }
    });
  });

  // Przyciski Poprzedni / Następny
  const prevBtn = document.getElementById('prev-step-btn');
  const nextBtn = document.getElementById('next-step-btn');
  prevBtn.disabled = state.activeStepIndex === 0;
  if (state.activeStepIndex === CONFIG_STEPS.length - 1) {
    nextBtn.textContent = 'Gotowe — przejdź do kontaktu →';
  } else {
    nextBtn.textContent = `Następny (${state.activeStepIndex + 2}/${CONFIG_STEPS.length}) →`;
  }

  // Przycisk dachu i aktywny preset kamery
  const roofBtn = document.getElementById('toggle-roof-btn');
  roofBtn.textContent = 'Dach';
  roofBtn.className = `whitespace-nowrap rounded-xl border px-3 py-1.5 text-[11px] font-semibold shadow-sm backdrop-blur-md transition sm:text-xs ${
    state.roofOpen
      ? 'border-stone-300 bg-white/90 text-stone-500 line-through decoration-2 hover:bg-white'
      : 'border-white/70 bg-stone-900/90 text-white hover:bg-stone-800'
  }`;

  document.querySelectorAll('.cam-btn').forEach((btn) => {
    const active = btn.dataset.cam === state.cameraPreset;
    btn.className = `cam-btn whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold transition sm:text-xs ${
      active ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-100'
    }`;
  });

  // Cena na żywo
  const pricing = getPricingSummary();
  document.getElementById('live-total-price').textContent = formatPLN(pricing.totalPrice);
  document.getElementById('live-sqm-price').textContent = `(${formatPLN(pricing.pricePerSqm)}/m²)`;

  // Aktualizacja sceny 3D domu
  if (houseScene) {
    houseScene.applyConfig(state.config, reason === 'option' ? state.lastChangedKey : null);
    houseScene.setRoofOpen(state.roofOpen);
    if (reason === 'step' || reason === 'camera' || reason === 'option') {
      houseScene.focusCamera(state.cameraPreset);
    }
  }

  // Modal podsumowania
  const modal = document.getElementById('summary-modal');
  modal.classList.toggle('hidden', !state.summaryDrawerOpen);
  modal.classList.toggle('flex', state.summaryDrawerOpen);
  if (state.summaryDrawerOpen) {
    const modalList = document.getElementById('summary-modal-list');
    modalList.innerHTML = `
      <div class="flex items-center justify-between rounded-xl bg-stone-100 px-3.5 py-2.5">
        <div>
          <div class="text-xs font-bold text-stone-900">Baza: STALDOM — Stan „Wnoszę meble i mieszkam”</div>
          <div class="text-[11px] text-stone-500">Stal 3 mm • wełna 15/30/15 cm • rekuperacja • 3 piece • łazienka • podłogi</div>
        </div>
        <span class="font-bold text-stone-900">${formatPLN(pricing.basePrice)}</span>
      </div>
      ${pricing.items
        .map(
          (item) => `
          <div class="flex items-center justify-between border-b border-stone-100 py-2">
            <div class="pr-3">
              <div class="text-[11px] font-semibold text-stone-500">${item.stepNumber}. ${item.stepTitle}</div>
              <div class="text-xs font-bold text-stone-900">${item.optionName}</div>
            </div>
            <span class="shrink-0 text-xs font-bold ${item.price > 0 ? 'text-stone-900' : 'text-emerald-700'}">
              ${item.price === 0 ? '<span class="text-emerald-600">✓</span> W cenie' : item.price > 0 ? '+ ' + formatPLN(item.price) : '- ' + formatPLN(Math.abs(item.price))}
            </span>
          </div>
        `
        )
        .join('')}
    `;
    document.getElementById('summary-modal-total').textContent = formatPLN(pricing.totalPrice);
  }
}

// =================== RENDEROWANIE KONTAKT ===================
function renderContactSummary() {
  const pricing = getPricingSummary();
  const listHost = document.getElementById('contact-config-list');
  listHost.innerHTML = `
    <div class="flex items-center justify-between rounded-lg bg-stone-100 px-2.5 py-1.5">
      <span class="font-semibold text-stone-800">Baza 70 m² („Wnoszę meble i mieszkam”)</span>
      <span class="font-bold text-stone-900">${formatPLN(pricing.basePrice)}</span>
    </div>
    ${pricing.items
      .map(
        (item) => `
      <div class="flex items-center justify-between gap-2 border-b border-stone-100 py-1.5">
        <span class="text-stone-600"><strong class="text-stone-800">${item.stepNumber}.</strong> ${item.optionName}</span>
        <span class="shrink-0 font-semibold ${item.price > 0 ? 'text-stone-900' : 'text-emerald-700'}">
          ${item.price === 0 ? '<span class="text-emerald-600">✓</span> W cenie' : item.price > 0 ? '+' + formatPLN(item.price) : '-' + formatPLN(Math.abs(item.price))}
        </span>
      </div>
    `
      )
      .join('')}
  `;
  document.getElementById('contact-total-price').textContent = formatPLN(pricing.totalPrice);
}

// =================== PODPIĘCIE ZDARZEŃ ===================
navTabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    setActiveTab(btn.dataset.tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

document.getElementById('brand-home-btn').addEventListener('click', () => {
  setActiveTab('start');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('hero-go-offer-btn').addEventListener('click', () => {
  setActiveTab('oferta');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('intro-go-offer-btn')?.addEventListener('click', () => {
  setActiveTab('oferta');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('intro-scroll-process-btn')?.addEventListener('click', () => {
  setActiveTab('przygotowanie');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('ground-cta-offer-btn').addEventListener('click', () => {
  setActiveTab('oferta');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('ground-play-btn').addEventListener('click', () => {
  toggleGroundAutoPlay();
});

document.getElementById('prev-step-btn').addEventListener('click', () => {
  setActiveStep(getState().activeStepIndex - 1);
});

document.getElementById('next-step-btn').addEventListener('click', () => {
  const st = getState();
  if (st.activeStepIndex === CONFIG_STEPS.length - 1) {
    setActiveTab('kontakt');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    setActiveStep(st.activeStepIndex + 1);
  }
});

document.getElementById('reset-config-btn').addEventListener('click', () => {
  resetConfig();
  showDropInToast('Przywrócono domyślną konfigurację');
});

document.getElementById('toggle-roof-btn').addEventListener('click', () => {
  setRoofOpen(!getState().roofOpen);
});

document.querySelectorAll('.cam-btn').forEach((btn) => {
  btn.addEventListener('click', () => setCameraPreset(btn.dataset.cam));
});

document.getElementById('open-summary-btn').addEventListener('click', () => setSummaryDrawerOpen(true));
document.getElementById('close-summary-btn').addEventListener('click', () => setSummaryDrawerOpen(false));
document.getElementById('summary-modal').addEventListener('click', (e) => {
  if (e.target.id === 'summary-modal') setSummaryDrawerOpen(false);
});

document.getElementById('offer-to-contact-btn').addEventListener('click', () => {
  setActiveTab('kontakt');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('summary-go-contact-btn').addEventListener('click', () => {
  setSummaryDrawerOpen(false);
  setActiveTab('kontakt');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('contact-edit-config-btn').addEventListener('click', () => {
  setActiveTab('oferta');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('copy-config-btn').addEventListener('click', async () => {
  const text = getConfigSummaryText();
  const label = document.getElementById('copy-config-label');
  try {
    await navigator.clipboard.writeText(text);
    label.textContent = '✓ Skopiowano specyfikację!';
  } catch {
    label.textContent = 'Gotowe do wklejenia (zobacz podsumowanie)';
  }
  setTimeout(() => {
    label.textContent = 'Kopiuj specyfikację do schowka';
  }, 2200);
});

document.getElementById('contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  document.getElementById('contact-success-box').classList.remove('hidden');
});

// Subskrypcja stanu i pierwsze renderowanie
function renderAll(state, reason = 'init') {
  renderTabs(state);
  renderGroundPrep(state);
  syncGroundAutoPlay(state);
  renderConfigurator(state, reason);
  renderContactSummary();
}

// Suwak trybu jasnego (Granat i Miedź) / ciemnego (Obsydian i Złoto)
function syncThemeButtons() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.querySelectorAll('.theme-switch').forEach((btn) => {
    btn.setAttribute('aria-checked', String(isDark));
  });
}

document.querySelectorAll('.theme-switch').forEach((btn) => {
  btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('staldom_color_mode', next);
    } catch {}
    syncThemeButtons();
  });
});

subscribe(renderAll);
syncThemeButtons();
renderAll(getState(), 'init');
