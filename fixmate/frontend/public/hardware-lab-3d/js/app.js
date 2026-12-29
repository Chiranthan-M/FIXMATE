import { FINISHES } from './core/materials.js';
import { Viewer } from './core/viewer.js';
import { PhoneAssembly } from './core/assembly.js';
import { DismantleWorkbench } from './core/dismantle.js';
import { ModuleWorkbench } from './core/subassembly.js';
import { RepairDemo, REPAIR_PLANS } from './core/repair-demo.js';
import { TOOL_META } from './core/tools.js';
import { thumbRenderer } from './core/thumbs.js';
import { DEVICE_LIST, DEVICES_BY_ID, CATEGORIES, BRANDS, getDevice, getDevicesByBrand } from './registry.js';

const stageEl = document.getElementById('stage');
const pinsEl = document.getElementById('pins');
const overlayPinsEl = document.getElementById('overlay-pins');
const tooltipEl = document.getElementById('tooltip');
const heroCardEl = document.querySelector('.hero-card');
const specsCardEl = document.querySelector('.specs-card');
const dockEl = document.querySelector('.dock');
const eyebrowEl = document.getElementById('device-eyebrow');
const deviceNameEl = document.getElementById('device-name');
const deviceTaglineEl = document.getElementById('device-tagline');
const specsEl = document.getElementById('specs-list');
const swatchesEl = document.getElementById('finish-swatches');
const finishNameEl = document.getElementById('finish-name');
const partsPanelEl = document.getElementById('parts-panel');
const partsCountEl = document.getElementById('parts-count');
const partsListEl = document.getElementById('parts-list');
const partDetailEl = document.getElementById('part-detail');
const btnClearSel = document.getElementById('btn-clear-sel');
const btnRotate = document.getElementById('btn-rotate');
const btnLabels = document.getElementById('btn-labels');
const btnXray = document.getElementById('btn-xray');
const btnHazards = document.getElementById('btn-hazards');
const btnScrews = document.getElementById('btn-screws');
const simModeEl = document.getElementById('sim-mode');
const btnDismantle = document.getElementById('btn-dismantle');
const btnAssemble = document.getElementById('btn-assemble');
const btnFixFloat = document.getElementById('btn-fix-float');
const explodeRange = document.getElementById('explode-range');
const explodePct = document.getElementById('explode-pct');

const btnCatalog = document.getElementById('btn-catalog');
const catalogCountEl = document.getElementById('catalog-count');
const catalogModalEl = document.getElementById('catalog-modal');
const btnCatalogClose = document.getElementById('btn-catalog-close');
const catalogBrandEl = document.getElementById('catalog-brand');
const catalogSearchEl = document.getElementById('catalog-search');
const catalogCatsEl = document.getElementById('catalog-cats');
const catalogGridEl = document.getElementById('catalog-grid');

const brandTotalEl = document.getElementById('brand-total');
const btnAllBrands = document.getElementById('btn-all-brands');
const brandPillsEl = document.getElementById('brand-pills');
const btnDockToggle = document.getElementById('btn-dock-toggle');
const brandPopoverEl = document.getElementById('brand-popover');
const brandPopCountEl = document.getElementById('brand-pop-count');
const brandPopSearchEl = document.getElementById('brand-pop-search');
const btnBrandPopClose = document.getElementById('btn-brand-pop-close');
const brandPopGridEl = document.getElementById('brand-pop-grid');
const modelDockEl = document.getElementById('model-dock');
const modelDockTrackEl = document.getElementById('model-dock-track');
const btnDockPrev = document.getElementById('btn-dock-prev');
const btnDockNext = document.getElementById('btn-dock-next');

const viewer = new Viewer(stageEl);
const assembly = new PhoneAssembly(viewer);
const dismantle = new DismantleWorkbench(viewer);
const moduleLab = new ModuleWorkbench(viewer);
const repairDemo = new RepairDemo(viewer);

const pinNodes = new Map();
const initialDevice = getDevice(new URLSearchParams(window.location.search).get('device'));
const state = {
  device: initialDevice,
  activeBrand: initialDevice.maker || BRANDS[0]?.name || 'Apple',
  finish: 'desert',
  labels: false,
  assembling: false,
  selectedId: null,
  explode: 0,
  catFilter: 'All',
  brandFilterModal: 'All',
  searchQuery: '',
  dockOpen: true,
  brandPopQuery: '',
};

catalogCountEl.textContent = String(DEVICE_LIST.length);
if (brandTotalEl) brandTotalEl.textContent = String(BRANDS.length);
if (brandPopCountEl) brandPopCountEl.textContent = String(BRANDS.length);

function activeFinishes() {
  return state.device.finishes || FINISHES;
}

function renderDeviceMeta() {
  const d = state.device;
  const projBadge = d.projected ? ' · PROJECTED' : '';
  eyebrowEl.textContent = `${(d.maker || 'DEVICE').toUpperCase()} · ${d.year} · ${d.category.toUpperCase()}${projBadge}`;
  deviceNameEl.textContent = d.name;
  deviceTaglineEl.textContent = d.tagline || '';
  document.title = `${d.name} — Hardware Lab 3D`;
  specsEl.innerHTML = (d.specs || [])
    .map(([k, v]) => `<div class="spec-row"><dt>${k}</dt><dd>${v}</dd></div>`)
    .join('');

  // Render finishes
  swatchesEl.innerHTML = '';
  const finMap = activeFinishes();
  if (!finMap[state.finish]) state.finish = d.defaultFinish || Object.keys(finMap)[0];
  for (const [key, info] of Object.entries(finMap)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `swatch${key === state.finish ? ' active' : ''}`;
    btn.style.background = info.swatch;
    btn.title = info.name;
    btn.setAttribute('aria-label', info.name);
    btn.addEventListener('click', () => setFinish(key));
    swatchesEl.appendChild(btn);
  }

  // Render parts list + projected pin DOM elements
  partsListEl.innerHTML = '';
  pinsEl.innerHTML = '';
  pinNodes.clear();
  partsCountEl.textContent = String(d.partOrder.length);

  d.partOrder.forEach((id, idx) => {
    const part = d.parts[id];
    if (!part) return;
    const li = document.createElement('li');
    li.className = 'part-item';
    li.dataset.id = id;
    li.innerHTML = `
      <span class="part-num">${idx + 1}</span>
      <span>${part.name}</span>
      <span class="part-tag">${part.side}</span>
    `;
    li.addEventListener('click', () => selectPart(id));
    partsListEl.appendChild(li);

    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'pin-dot';
    pin.textContent = String(idx + 1);
    pin.title = part.name;
    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      selectPart(id);
    });
    pinsEl.appendChild(pin);
    pinNodes.set(id, pin);
  });
}

function mountCurrentDevice() {
  const finMap = activeFinishes();
  const built = state.device.build({ finish: state.finish });
  built.setExplode(state.explode);
  viewer.mount(built);
  finishNameEl.textContent = (finMap[state.finish] || Object.values(finMap)[0])?.name || '';
  updateFrame();
  updatePins();
}

function notifyParent(type, payload) {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ source: 'hardware-lab-3d', type, payload }, window.location.origin);
  }
}

function getDeviceSnapshot(d = state.device) {
  return {
    deviceId: d.id,
    deviceName: d.name,
    maker: d.maker || '',
    category: d.category || '',
    parts: (d.partOrder || [])
      .map((pid) => {
        const p = d.parts?.[pid];
        return p ? { id: pid, name: p.name, side: p.side || 'internal', text: p.text || '' } : null;
      })
      .filter(Boolean),
  };
}

export function loadDevice(id, { silent = false } = {}) {
  const next = getDevice(id);
  repairDemo.stop(true);
  if (assembly.active) assembly.stop();
  if (dismantle.active) dismantle.stop();
  if (moduleLab.active) moduleLab.stop();

  state.device = next;
  state.activeBrand = next.maker || state.activeBrand;
  const finMap = activeFinishes();
  state.finish = next.defaultFinish || Object.keys(finMap)[0];
  state.selectedId = null;
  state.explode = 0;
  explodeRange.value = '0';
  explodePct.textContent = '0%';
  partDetailEl.classList.add('hidden');
  btnClearSel.classList.add('hidden');
  btnFixFloat.classList.add('hidden');
  partsPanelEl.classList.toggle('hidden', !state.labels);

  const url = new URL(window.location.href);
  url.searchParams.set('device', next.id);
  window.history.replaceState({}, '', url);

  renderDeviceMeta();
  syncBrandActive();
  renderModelDock({ scrollActive: true });
  mountCurrentDevice();
  viewer.setView('iso', false);
  document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === 'iso'));
  if (!silent) {
    notifyParent('hwlab:device-changed', getDeviceSnapshot(next));
  }
}

function setFinish(key) {
  if (state.finish === key) return;
  repairDemo.stop(true);
  state.finish = key;
  const keys = Object.keys(activeFinishes());
  [...swatchesEl.children].forEach((el, idx) => {
    el.classList.toggle('active', keys[idx] === key);
  });
  const savedExplode = state.explode;
  mountCurrentDevice();
  if (savedExplode) viewer.setExplode(savedExplode);
  if (state.selectedId) {
    viewer.highlight(state.selectedId);
    repairDemo.play(state.selectedId);
  }
}

function setExplode(val) {
  state.explode = Math.max(0, Math.min(1, val));
  explodeRange.value = String(Math.round(state.explode * 100));
  explodePct.textContent = `${Math.round(state.explode * 100)}%`;
  viewer.setExplode(state.explode);
  updatePins();
}

const WRENCH_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>';

function openModuleLab() {
  if (!state.selectedId) return;
  const part = state.device.parts[state.selectedId];
  if (!part) return;
  repairDemo.stop(true);
  if (assembly.active) assembly.stop();
  if (dismantle.active) dismantle.stop();
  moduleLab.start(state.selectedId, part, state.finish, state.device);
}

function updateRepairCard(ev) {
  if (!ev || ev.partId !== state.selectedId) return;
  const box = partDetailEl.querySelector('.repair-card');
  if (!box) return;
  const titleEl = box.querySelector('.repair-status-title');
  const descEl = box.querySelector('.repair-status-desc');
  const badges = box.querySelectorAll('.repair-tool-pill');

  if (ev.state === 'playing' && ev.step) {
    titleEl.textContent = `Step ${ev.stepIndex + 1}/${ev.totalSteps} · ${ev.step.title}`;
    descEl.textContent = ev.step.detail;
    badges.forEach((b) => b.classList.toggle('is-active', b.dataset.tool === ev.step.tool));
  } else if (ev.state === 'done') {
    titleEl.textContent = `Removed (${ev.totalSteps}/${ev.totalSteps} steps complete)`;
    descEl.textContent = 'Component freed using workbench tools. Replay removal or re-seat cleanly.';
    badges.forEach((b) => b.classList.remove('is-active'));
  } else if (ev.state === 'seated') {
    titleEl.textContent = 'Component seated in chassis';
    descEl.textContent = 'Click Show Removal Tool to watch the disassembly tool sequence again.';
    badges.forEach((b) => b.classList.remove('is-active'));
  }
}

repairDemo.on('state', updateRepairCard);

function selectPart(id, { silent = false } = {}) {
  repairDemo.stop(true);
  state.selectedId = id;
  const part = id ? state.device.parts[id] : null;

  if (part && part.side === 'internal' && state.explode < 0.75) {
    setExplode(0.85);
  }

  viewer.focus(id, true);
  btnClearSel.classList.toggle('hidden', !id);

  if (part) {
    const plan = repairDemo.getPlan(id, viewer.model) || REPAIR_PLANS[id];
    const pills = (plan?.tools || [])
      .map((k) => `<span class="repair-tool-pill" data-tool="${k}" style="--tool-c:${TOOL_META[k]?.color || '#ff6a2b'}">${TOOL_META[k]?.label || k}</span>`)
      .join('');
    partDetailEl.innerHTML = `
      <h3>${part.name}</h3>
      <p>${part.text}</p>
      ${plan ? `
        <div class="repair-card">
          <div class="repair-card-head">REPAIR TOOLS USED</div>
          <div class="repair-tools-row">${pills}</div>
          <div class="repair-status-title">Ready to preview tool action</div>
          <div class="repair-status-desc">Use "Dismantle it" for full interactive teardown, or preview this part here.</div>
          <div class="repair-btns">
            <button id="btn-repair-replay" type="button" class="repair-act-btn">▶ Show Removal Tool</button>
            <button id="btn-repair-reseat" type="button" class="repair-act-btn">↩ Re-seat</button>
          </div>
        </div>
      ` : ''}
      <div class="part-action-row">
        <button id="btn-fix-module" type="button" class="fix-module-btn">${WRENCH_SVG}<span>Fix &amp; Assemble Components</span></button>
        <button id="btn-ask-ai" type="button" class="ask-ai-part-btn" title="Ask Repair Copilot about this component">✦ Ask AI</button>
      </div>
    `;
    partDetailEl.querySelector('#btn-fix-module').addEventListener('click', openModuleLab);
    partDetailEl.querySelector('#btn-ask-ai')?.addEventListener('click', () => {
      notifyParent('hwlab:ask-ai', {
        deviceId: state.device.id,
        deviceName: state.device.name,
        partId: id,
        partName: part.name,
        query: `Explain how to replace the ${part.name} and list the tools and steps.`,
      });
    });
    partDetailEl.querySelector('#btn-repair-replay')?.addEventListener('click', () => repairDemo.play(id));
    partDetailEl.querySelector('#btn-repair-reseat')?.addEventListener('click', () => repairDemo.reseat());
    partDetailEl.classList.remove('hidden');
    btnFixFloat.classList.add('hidden');
  } else {
    partDetailEl.classList.add('hidden');
    btnFixFloat.classList.add('hidden');
  }

  partsPanelEl.classList.toggle('hidden', !state.labels && !id);
  [...partsListEl.children].forEach((el) => el.classList.toggle('active', el.dataset.id === id));
  for (const [pid, pin] of pinNodes) pin.classList.toggle('active', pid === id);
  updateFrame();

  if (!silent) {
    notifyParent('hwlab:part-selected', {
      deviceId: state.device.id,
      partId: id || null,
      part: part ? { id, name: part.name, side: part.side, text: part.text } : null,
    });
  }
}

function updateFrame() {
  if (state.assembling) return;
  const panelOpen = !partsPanelEl.classList.contains('hidden');
  const dockH = dockEl && !dockEl.classList.contains('hidden') ? dockEl.offsetHeight : 80;
  viewer.setFrame({
    left: panelOpen ? 320 : 0,
    right: window.innerWidth > 920 ? 280 : 0,
    top: 30,
    bottom: Math.min(220, Math.max(70, Math.round(dockH * 0.85))),
  });
}

function updatePins() {
  pinsEl.classList.toggle('hidden', !state.labels || state.assembling);
  if (state.labels && !state.assembling) {
    for (const [id, pin] of pinNodes) {
      const p = viewer.project(id);
      if (!p.visible) {
        pin.classList.add('hidden');
      } else {
        pin.classList.remove('hidden');
        pin.style.left = `${p.x}px`;
        pin.style.top = `${p.y}px`;
      }
    }
  }
  updateOverlayPins();
}

const overlayPinMap = new Map();
function updateOverlayPins() {
  if (!overlayPinsEl) return;
  const active = !state.assembling && (viewer.overlay.hazards || viewer.overlay.screws);
  overlayPinsEl.classList.toggle('hidden', !active);
  if (!active) return;

  const items = [];
  if (viewer.overlay.hazards) {
    for (const h of viewer.overlay.getProjectedHazards()) {
      items.push({
        key: `hz:${h.partId}`,
        cls: `hazard-pin${h.level === 'warn' ? ' is-warn' : ''}`,
        text: h.tag,
        title: h.note,
        x: h.x,
        y: h.y - 12,
      });
    }
  }
  if (viewer.overlay.screws) {
    for (const s of viewer.overlay.getProjectedScrewPins()) {
      items.push({
        key: `sc:${s.id}`,
        cls: `screw-pin${s.warn ? ' is-danger' : ''}`,
        text: s.label,
        title: s.note,
        x: s.x,
        y: s.y + 12,
      });
    }
  }

  const seen = new Set();
  for (const item of items) {
    seen.add(item.key);
    let el = overlayPinMap.get(item.key);
    if (!el) {
      el = document.createElement('div');
      overlayPinMap.set(item.key, el);
      overlayPinsEl.appendChild(el);
    }
    el.className = item.cls;
    el.textContent = item.text;
    el.title = item.title;
    el.style.left = `${item.x}px`;
    el.style.top = `${item.y}px`;
    el.classList.remove('hidden');
  }
  for (const [k, el] of overlayPinMap) {
    if (!seen.has(k)) {
      el.remove();
      overlayPinMap.delete(k);
    }
  }
}

function setAssembling(on, kind = 'assemble') {
  state.assembling = on;
  btnAssemble.classList.toggle('active', on && kind === 'assemble');
  btnAssemble.setAttribute('aria-pressed', String(on && kind === 'assemble'));
  btnDismantle.classList.toggle('active', on && kind === 'dismantle');
  btnDismantle.setAttribute('aria-pressed', String(on && kind === 'dismantle'));
  heroCardEl.classList.toggle('hidden', on);
  specsCardEl.classList.toggle('hidden', on);
  dockEl.classList.toggle('hidden', on);
  partsPanelEl.classList.toggle('hidden', on || (!state.labels && !state.selectedId));
  tooltipEl.classList.add('hidden');
  updatePins();
  if (!on) updateFrame();
}

assembly.on('start', () => setAssembling(true, 'assemble'));
assembly.on('stop', () => setAssembling(false));
dismantle.on('start', () => setAssembling(true, 'dismantle'));
dismantle.on('stop', () => setAssembling(false));
moduleLab.on('start', () => setAssembling(true, 'module'));
moduleLab.on('stop', () => {
  setAssembling(false);
  if (state.selectedId) viewer.focus(state.selectedId, true);
});

btnFixFloat.addEventListener('click', openModuleLab);

btnDismantle.addEventListener('click', () => {
  if (dismantle.active) dismantle.stop();
  else {
    if (assembly.active) assembly.stop();
    if (moduleLab.active) moduleLab.stop();
    selectPart(null);
    setExplode(0);
    dismantle.start(state.device);
  }
});

btnAssemble.addEventListener('click', () => {
  if (assembly.active) assembly.stop();
  else {
    if (dismantle.active) dismantle.stop();
    if (moduleLab.active) moduleLab.stop();
    selectPart(null);
    setExplode(0);
    assembly.start(state.device);
  }
});

viewer.on('frame', updatePins);
viewer.on('select', (hit) => selectPart(hit ? hit.id : null));
viewer.on('hover', (hit) => {
  if (!hit || !state.device.parts[hit.id]) {
    tooltipEl.classList.add('hidden');
    return;
  }
  tooltipEl.textContent = state.device.parts[hit.id].name;
  tooltipEl.style.left = `${hit.x}px`;
  tooltipEl.style.top = `${hit.y}px`;
  tooltipEl.classList.remove('hidden');
});

document.querySelectorAll('[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-view]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectPart(null);
    viewer.setView(btn.dataset.view, true);
  });
});

btnRotate.addEventListener('click', () => {
  viewer.autoRotate = !viewer.autoRotate;
  btnRotate.classList.toggle('active', viewer.autoRotate);
  btnRotate.setAttribute('aria-pressed', String(viewer.autoRotate));
});

btnLabels.addEventListener('click', () => {
  state.labels = !state.labels;
  btnLabels.classList.toggle('active', state.labels);
  btnLabels.setAttribute('aria-pressed', String(state.labels));
  partsPanelEl.classList.toggle('hidden', !state.labels && !state.selectedId);
  updateFrame();
  updatePins();
});

function setXrayMode(on) {
  viewer.overlay.setXray(on);
  btnXray?.classList.toggle('active', on);
  btnXray?.setAttribute('aria-pressed', String(on));
  updatePins();
}

function setHazardMode(on) {
  viewer.overlay.setHazards(on);
  btnHazards?.classList.toggle('active', on);
  btnHazards?.setAttribute('aria-pressed', String(on));
  updateOverlayPins();
}

function setScrewMode(on) {
  viewer.overlay.setScrewPins(on);
  btnScrews?.classList.toggle('active', on);
  btnScrews?.setAttribute('aria-pressed', String(on));
  updateOverlayPins();
}

function setFaultSimMode(mode) {
  const next = mode || 'off';
  viewer.overlay.setFaultSim(next);
  if (simModeEl) {
    simModeEl.value = next;
    simModeEl.classList.toggle('is-sim-active', next !== 'off');
  }
}

btnXray?.addEventListener('click', () => setXrayMode(!viewer.overlay.xray));
btnHazards?.addEventListener('click', () => setHazardMode(!viewer.overlay.hazards));
btnScrews?.addEventListener('click', () => setScrewMode(!viewer.overlay.screws));
simModeEl?.addEventListener('change', () => setFaultSimMode(simModeEl.value));

btnClearSel.addEventListener('click', () => {
  selectPart(null);
  setExplode(0);
  viewer.setView('iso', true);
  document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === 'iso'));
});

explodeRange.addEventListener('input', () => {
  repairDemo.stop(true);
  setExplode(Number(explodeRange.value) / 100);
});

// ── Brand Categorizer + Robotics Lab Bottom Model Dock ──
function enableHorizontalWheel(el) {
  if (!el) return;
  el.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.scrollWidth > el.clientWidth) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    }
  }, { passive: false });
}

function syncBrandActive() {
  if (!brandPillsEl) return;
  let activeBtn = null;
  for (const btn of brandPillsEl.children) {
    const on = btn.dataset.brand === state.activeBrand;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-selected', String(on));
    if (on) activeBtn = btn;
  }
  activeBtn?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  if (brandPopGridEl) {
    for (const btn of brandPopGridEl.children) {
      btn.classList.toggle('is-active', btn.dataset.brand === state.activeBrand);
    }
  }
}

function renderBrandBar() {
  if (!brandPillsEl) return;
  brandPillsEl.innerHTML = '';
  for (const b of BRANDS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `brand-pill${b.name === state.activeBrand ? ' is-active' : ''}`;
    btn.dataset.brand = b.name;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(b.name === state.activeBrand));
    btn.innerHTML = `<span>${b.name}</span><span class="brand-pill-cnt">${b.count}</span>`;
    btn.addEventListener('click', () => selectBrand(b.name));
    brandPillsEl.appendChild(btn);
  }
  syncBrandActive();
}

function renderBrandPopover() {
  if (!brandPopGridEl) return;
  const q = state.brandPopQuery.trim().toLowerCase();
  const list = BRANDS.filter((b) => !q || b.name.toLowerCase().includes(q) || b.categories.some((c) => c.toLowerCase().includes(q)));
  brandPopGridEl.innerHTML = '';
  for (const b of list) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `brand-pop-item${b.name === state.activeBrand ? ' is-active' : ''}`;
    btn.dataset.brand = b.name;
    btn.innerHTML = `<span>${b.name}</span><span class="brand-pop-item-cnt">${b.count}</span>`;
    btn.addEventListener('click', () => {
      closeBrandPopover();
      selectBrand(b.name);
    });
    brandPopGridEl.appendChild(btn);
  }
}

function closeBrandPopover() {
  brandPopoverEl?.classList.add('hidden');
  btnAllBrands?.classList.remove('is-open');
  btnAllBrands?.setAttribute('aria-expanded', 'false');
}

function syncDockNav() {
  if (!modelDockTrackEl || !btnDockPrev || !btnDockNext) return;
  const { scrollLeft, scrollWidth, clientWidth } = modelDockTrackEl;
  const canScroll = scrollWidth > clientWidth + 6;
  btnDockPrev.classList.toggle('hidden', !canScroll || scrollLeft <= 4);
  btnDockNext.classList.toggle('hidden', !canScroll || scrollLeft + clientWidth >= scrollWidth - 4);
}

function renderModelDock({ scrollActive = false } = {}) {
  if (!modelDockTrackEl) return;
  const models = getDevicesByBrand(state.activeBrand);
  modelDockTrackEl.innerHTML = '';
  modelDockEl?.setAttribute('aria-label', `${state.activeBrand} models (${models.length})`);

  const cardMap = new Map();
  let activeCard = null;
  for (const d of models) {
    const fin = Object.values(d.finishes || FINISHES)[0];
    const isActive = d.id === state.device.id;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `model-card${isActive ? ' is-active' : ''}`;
    card.dataset.id = d.id;
    card.title = `${d.name} (${d.year})`;

    const wrap = document.createElement('div');
    wrap.className = 'model-thumb-wrap';
    const ph = document.createElement('div');
    ph.className = 'model-thumb-placeholder';
    ph.style.background = fin?.swatch || '#94a3b8';
    wrap.appendChild(ph);

    const label = document.createElement('span');
    label.className = 'model-card-name';
    label.textContent = d.name;

    const bar = document.createElement('span');
    bar.className = 'model-card-bar';

    card.append(wrap, label, bar);
    card.addEventListener('click', () => loadDevice(d.id));
    modelDockTrackEl.appendChild(card);
    cardMap.set(d.id, wrap);
    if (isActive) activeCard = card;
  }

  thumbRenderer.prioritize(models);
  const brandSnapshot = state.activeBrand;
  for (const d of models) {
    thumbRenderer.request(d).then((url) => {
      if (!url || state.activeBrand !== brandSnapshot) return;
      const wrap = cardMap.get(d.id);
      if (!wrap || !wrap.isConnected) return;
      wrap.innerHTML = '';
      const img = document.createElement('img');
      img.className = 'model-thumb-img';
      img.src = url;
      img.alt = d.name;
      wrap.appendChild(img);
    });
  }

  requestAnimationFrame(() => {
    syncDockNav();
    if (activeCard) activeCard.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    else if (scrollActive) modelDockTrackEl.scrollLeft = 0;
  });
}

export function selectBrand(brand) {
  if (!brand) return;
  state.activeBrand = brand;
  if (!state.dockOpen) setDockOpen(true);
  syncBrandActive();
  renderModelDock({ scrollActive: true });
}

function setDockOpen(open) {
  state.dockOpen = open;
  modelDockEl?.classList.toggle('hidden', !open);
  btnDockToggle?.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('dock-collapsed', !open);
  updateFrame();
}

enableHorizontalWheel(brandPillsEl);
enableHorizontalWheel(modelDockTrackEl);
modelDockTrackEl?.addEventListener('scroll', syncDockNav);
btnDockPrev?.addEventListener('click', () => {
  modelDockTrackEl.scrollLeft -= Math.max(240, modelDockTrackEl.clientWidth * 0.65);
});
btnDockNext?.addEventListener('click', () => {
  modelDockTrackEl.scrollLeft += Math.max(240, modelDockTrackEl.clientWidth * 0.65);
});
btnDockToggle?.addEventListener('click', () => setDockOpen(!state.dockOpen));

btnAllBrands?.addEventListener('click', (e) => {
  e.stopPropagation();
  const willOpen = brandPopoverEl.classList.contains('hidden');
  if (willOpen) {
    renderBrandPopover();
    brandPopoverEl.classList.remove('hidden');
    btnAllBrands.classList.add('is-open');
    btnAllBrands.setAttribute('aria-expanded', 'true');
    brandPopSearchEl?.focus();
  } else {
    closeBrandPopover();
  }
});
btnBrandPopClose?.addEventListener('click', closeBrandPopover);
brandPopSearchEl?.addEventListener('input', () => {
  state.brandPopQuery = brandPopSearchEl.value;
  renderBrandPopover();
});
document.addEventListener('click', (e) => {
  if (brandPopoverEl && !brandPopoverEl.classList.contains('hidden')) {
    if (!brandPopoverEl.contains(e.target) && e.target !== btnAllBrands && !btnAllBrands?.contains(e.target)) {
      closeBrandPopover();
    }
  }
});

// ── Searchable Multi-Device Catalog Drawer ──
function renderCatalogBrandOptions() {
  if (!catalogBrandEl) return;
  const sortedAlpha = [...BRANDS].sort((a, b) => a.name.localeCompare(b.name));
  catalogBrandEl.innerHTML = `<option value="All">All Brands (${BRANDS.length})</option>`
    + sortedAlpha.map((b) => `<option value="${b.name}">${b.name} (${b.count})</option>`).join('');
  catalogBrandEl.value = state.brandFilterModal;
}

function renderCatalog() {
  catalogCatsEl.innerHTML = '';
  for (const cat of CATEGORIES) {
    const cnt = cat === 'All' ? DEVICE_LIST.length : DEVICE_LIST.filter((d) => d.category === cat).length;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `tool-btn cat-tab${state.catFilter === cat ? ' active' : ''}`;
    b.textContent = `${cat} (${cnt})`;
    b.addEventListener('click', () => {
      state.catFilter = cat;
      renderCatalog();
    });
    catalogCatsEl.appendChild(b);
  }

  const q = state.searchQuery.trim().toLowerCase();
  const filtered = DEVICE_LIST.filter((d) => {
    if (state.catFilter !== 'All' && d.category !== state.catFilter) return false;
    if (state.brandFilterModal !== 'All' && d.maker !== state.brandFilterModal) return false;
    if (!q) return true;
    return (`${d.maker} ${d.name} ${d.category} ${d.tagline}`).toLowerCase().includes(q);
  });

  catalogGridEl.innerHTML = '';
  for (const d of filtered) {
    const fin = Object.values(d.finishes || FINISHES)[0];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `catalog-card${d.id === state.device.id ? ' active' : ''}`;
    card.innerHTML = `
      <div class="catalog-card-top">
        <span class="catalog-swatch" style="background:${fin?.swatch || '#94a3b8'}"></span>
        <span class="catalog-meta">${d.maker} · ${d.year}${d.projected ? ' · Projected' : ''}</span>
      </div>
      <div class="catalog-card-name">${d.name}</div>
      <div class="catalog-card-sub">${d.specs?.[0]?.[1] || d.category}</div>
    `;
    card.addEventListener('click', () => {
      catalogModalEl.classList.add('hidden');
      loadDevice(d.id);
    });
    catalogGridEl.appendChild(card);
  }
}

btnCatalog.addEventListener('click', () => {
  catalogModalEl.classList.remove('hidden');
  renderCatalogBrandOptions();
  renderCatalog();
  catalogSearchEl.focus();
});
catalogBrandEl?.addEventListener('change', () => {
  state.brandFilterModal = catalogBrandEl.value;
  renderCatalog();
});
btnCatalogClose.addEventListener('click', () => catalogModalEl.classList.add('hidden'));
catalogModalEl.addEventListener('click', (e) => {
  if (e.target === catalogModalEl) catalogModalEl.classList.add('hidden');
});
catalogSearchEl.addEventListener('input', () => {
  state.searchQuery = catalogSearchEl.value;
  renderCatalog();
});

window.addEventListener('resize', () => {
  updateFrame();
  syncDockNav();
});

window.HardwareLab3D = {
  viewer,
  loadDevice,
  selectBrand,
  selectPart,
  setExplode,
  DEVICE_LIST,
  DEVICES_BY_ID,
  CATEGORIES,
  BRANDS,
  getDevicesByBrand,
};

function stopActiveWorkbenches() {
  repairDemo.stop(true);
  if (assembly.active) assembly.stop();
  if (dismantle.active) dismantle.stop();
  if (moduleLab.active) moduleLab.stop();
}

window.addEventListener('message', (event) => {
  if (event.origin !== window.location.origin) return;
  const msg = event.data;
  if (!msg || msg.source !== 'fixmate-studio') return;

  const { type, payload = {} } = msg;
  if (type === 'hwlab:load-device') {
    const target = getDevice(payload.deviceId);
    if (target.id !== state.device.id) {
      loadDevice(target.id, { silent: Boolean(payload.silent) });
    }
    if (typeof payload.explode === 'number') {
      setExplode(payload.explode);
    }
    if (payload.componentId && state.device.parts?.[payload.componentId]) {
      selectPart(payload.componentId, { silent: true });
    }
  } else if (type === 'hwlab:focus-part') {
    stopActiveWorkbenches();
    const pid = payload.partId;
    if (pid && state.device.parts?.[pid]) {
      if (typeof payload.explode === 'number') {
        setExplode(payload.explode);
      }
      selectPart(pid, { silent: Boolean(payload.silent) });
      if (payload.playDemo) {
        repairDemo.play(pid);
      }
    }
  } else if (type === 'hwlab:set-explode') {
    stopActiveWorkbenches();
    if (typeof payload.value === 'number') setExplode(payload.value);
  } else if (type === 'hwlab:set-view') {
    stopActiveWorkbenches();
    const view = payload.view || 'iso';
    document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    selectPart(null, { silent: true });
    viewer.setView(view, true);
  } else if (type === 'hwlab:set-rotate') {
    const next = typeof payload.enabled === 'boolean' ? payload.enabled : !viewer.autoRotate;
    viewer.autoRotate = next;
    btnRotate.classList.toggle('active', next);
    btnRotate.setAttribute('aria-pressed', String(next));
  } else if (type === 'hwlab:set-labels') {
    state.labels = typeof payload.enabled === 'boolean' ? payload.enabled : !state.labels;
    btnLabels.classList.toggle('active', state.labels);
    btnLabels.setAttribute('aria-pressed', String(state.labels));
    partsPanelEl.classList.toggle('hidden', !state.labels && !state.selectedId);
    updateFrame();
    updatePins();
  } else if (type === 'hwlab:set-xray') {
    setXrayMode(typeof payload.enabled === 'boolean' ? payload.enabled : !viewer.overlay.xray);
  } else if (type === 'hwlab:set-hazards') {
    setHazardMode(typeof payload.enabled === 'boolean' ? payload.enabled : !viewer.overlay.hazards);
  } else if (type === 'hwlab:set-screws') {
    setScrewMode(typeof payload.enabled === 'boolean' ? payload.enabled : !viewer.overlay.screws);
  } else if (type === 'hwlab:set-fault-sim') {
    setFaultSimMode(payload.mode || 'off');
  } else if (type === 'hwlab:dismantle') {
    if (assembly.active) assembly.stop();
    if (moduleLab.active) moduleLab.stop();
    selectPart(null, { silent: true });
    setExplode(0);
    dismantle.start(state.device);
  } else if (type === 'hwlab:assemble') {
    if (dismantle.active) dismantle.stop();
    if (moduleLab.active) moduleLab.stop();
    selectPart(null, { silent: true });
    setExplode(0);
    assembly.start(state.device);
  } else if (type === 'hwlab:reset') {
    stopActiveWorkbenches();
    selectPart(null, { silent: true });
    setExplode(0);
    setXrayMode(false);
    setHazardMode(false);
    setScrewMode(false);
    setFaultSimMode('off');
    viewer.setView('iso', true);
    document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === 'iso'));
  }
});

renderDeviceMeta();
renderBrandBar();
renderModelDock({ scrollActive: true });
mountCurrentDevice();
notifyParent('hwlab:ready', getDeviceSnapshot(state.device));
