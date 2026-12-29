/**
 * FixMate Teardown Simulator UI Controller & Application Loop
 * Pure reactive binding: All UI gauges, labels, and 3D scenes
 * update strictly from `evaluateDeviceTeardown(deviceId, progress)`.
 */

import { DEVICE_CATALOG } from './devices.js';
import { evaluateDeviceTeardown, REPAIR_STEPS } from './kinematics.js';
import { TeardownRenderer3D } from './renderer3d.js';

class FixMateApp {
  constructor() {
    this.currentDeviceId = 'iphone-16-pro';
    this.progress = 0; // 0% to 100%
    this.isPlaying = false;
    this.playbackDirection = 1; // 1 for forward, -1 for reverse
    this.playbackSpeed = 1.0;
    this.selectedComponentId = null;

    this.initDOM();
    this.init3D();
    this.bindEvents();
    this.render();
  }

  initDOM() {
    // Top Controls
    this.deviceSelect = document.getElementById('device-select');
    this.xrayBtn = document.getElementById('btn-xray');
    this.resetCamBtn = document.getElementById('btn-reset-cam');

    // Scrubber & Transport
    this.scrubber = document.getElementById('progress-scrubber');
    this.scrubberVal = document.getElementById('scrubber-value');
    this.playBtn = document.getElementById('btn-play');
    this.prevStepBtn = document.getElementById('btn-prev-step');
    this.nextStepBtn = document.getElementById('btn-next-step');
    this.reassembleBtn = document.getElementById('btn-reassemble');
    this.explodeBtn = document.getElementById('btn-explode');
    this.speedSelect = document.getElementById('playback-speed');

    // Telemetry Gauges
    this.torqueGaugeVal = document.getElementById('gauge-torque-val');
    this.torqueGaugeBar = document.getElementById('gauge-torque-bar');
    this.adhesiveGaugeVal = document.getElementById('gauge-adhesive-val');
    this.adhesiveGaugeBar = document.getElementById('gauge-adhesive-bar');
    this.connectorGaugeVal = document.getElementById('gauge-connector-val');
    this.connectorGaugeBar = document.getElementById('gauge-connector-bar');

    this.partsCountVal = document.getElementById('gauge-parts-val');
    this.safetyBadge = document.getElementById('safety-badge');
    this.stackupBadge = document.getElementById('stackup-badge');

    // Step Header & Instructions
    this.stepNumberPill = document.getElementById('step-number-pill');
    this.stepTitle = document.getElementById('step-title');
    this.stepInstruction = document.getElementById('step-instruction');
    this.stepHazard = document.getElementById('step-hazard');
    this.stepTools = document.getElementById('step-tools');

    // Inspector Drawer
    this.inspectorCard = document.getElementById('inspector-card');
    this.inspectorEmpty = document.getElementById('inspector-empty');
    this.inspName = document.getElementById('insp-name');
    this.inspCategory = document.getElementById('insp-category');
    this.inspDimensions = document.getElementById('insp-dimensions');
    this.inspClearance = document.getElementById('insp-clearance');
    this.inspMaterial = document.getElementById('insp-material');
    this.inspProvenance = document.getElementById('insp-provenance');
    this.inspDifficulty = document.getElementById('insp-difficulty');
    this.btnFocusPart = document.getElementById('btn-focus-part');

    // Component Explorer List
    this.componentListContainer = document.getElementById('component-list-container');
    this.componentSearchInput = document.getElementById('component-search');
  }

  init3D() {
    const container = document.getElementById('viewport-container');
    this.renderer3d = new TeardownRenderer3D(container);
    this.loadCurrentDevice();

    // Hook up 3D click/hover callbacks
    window.onComponentSelect = (compId) => {
      this.selectedComponentId = compId;
      this.updateInspectorUI();
      this.highlightComponentListItem(compId);
      this.updateState();
    };

    window.onComponentHover = (compId) => {
      this.updateState();
    };
  }

  loadCurrentDevice() {
    const device = DEVICE_CATALOG[this.currentDeviceId];
    this.renderer3d.buildDeviceModel(device);
    this.populateComponentList(device);
    this.updateState();
  }

  bindEvents() {
    // Device switch
    this.deviceSelect.addEventListener('change', (e) => {
      this.currentDeviceId = e.target.value;
      this.selectedComponentId = null;
      this.loadCurrentDevice();
    });

    // Scrubber drag / input
    this.scrubber.addEventListener('input', (e) => {
      this.progress = parseFloat(e.target.value);
      this.isPlaying = false;
      this.updatePlayButtonUI();
      this.updateState();
    });

    // Play / Pause transport
    this.playBtn.addEventListener('click', () => {
      this.isPlaying = !this.isPlaying;
      this.playbackDirection = 1;
      this.updatePlayButtonUI();
    });

    // Speed change
    this.speedSelect.addEventListener('change', (e) => {
      this.playbackSpeed = parseFloat(e.target.value);
    });

    // Reassemble / Explode shortcuts
    this.reassembleBtn.addEventListener('click', () => {
      this.isPlaying = true;
      this.playbackDirection = -1;
      this.updatePlayButtonUI();
    });

    this.explodeBtn.addEventListener('click', () => {
      this.progress = 100;
      this.isPlaying = false;
      this.updatePlayButtonUI();
      this.updateState();
    });

    // Step-by-Step Navigation
    this.prevStepBtn.addEventListener('click', () => this.navigateStep(-1));
    this.nextStepBtn.addEventListener('click', () => this.navigateStep(1));

    // X-Ray Mode
    this.xrayBtn.addEventListener('click', () => {
      this.renderer3d.xRayMode = !this.renderer3d.xRayMode;
      this.xrayBtn.classList.toggle('active', this.renderer3d.xRayMode);
      this.updateState();
    });

    // Reset Camera
    this.resetCamBtn.addEventListener('click', () => {
      this.renderer3d.resetCamera();
    });

    // Focus Camera on Selected Part
    this.btnFocusPart.addEventListener('click', () => {
      if (this.selectedComponentId) {
        this.renderer3d.focusOnComponent(this.selectedComponentId);
      }
    });

    // Component search filter
    this.componentSearchInput.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase();
      const items = this.componentListContainer.querySelectorAll('.component-item');
      items.forEach(item => {
        const text = item.innerText.toLowerCase();
        item.style.display = text.includes(term) ? 'flex' : 'none';
      });
    });
  }

  navigateStep(delta) {
    const currentState = evaluateDeviceTeardown(this.currentDeviceId, this.progress);
    let nextIndex = currentState.activeStep.index + delta;
    if (nextIndex < 1) nextIndex = 1;
    if (nextIndex > REPAIR_STEPS.length) nextIndex = REPAIR_STEPS.length;

    const targetStep = REPAIR_STEPS[nextIndex - 1];
    // Jump to the midpoint of the target step
    const targetP = ((targetStep.range[0] + targetStep.range[1]) / 2) * 100;
    this.progress = targetP;
    this.isPlaying = false;
    this.updatePlayButtonUI();
    this.updateState();

    if (targetStep.focusId) {
      this.selectedComponentId = targetStep.focusId;
      this.renderer3d.selectedComponentId = targetStep.focusId;
      this.updateInspectorUI();
      this.renderer3d.focusOnComponent(targetStep.focusId);
    }
  }

  updatePlayButtonUI() {
    this.playBtn.innerHTML = this.isPlaying
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> Pause`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg> Play`;
  }

  /**
   * The Master Reactive Loop:
   * Pure evaluation f(progress, deviceId) drives 100% of the UI & 3D world.
   */
  updateState() {
    this.scrubber.value = this.progress;
    this.scrubberVal.textContent = `${this.progress.toFixed(1)}%`;

    // 1. Evaluate pure function
    const teardownState = evaluateDeviceTeardown(this.currentDeviceId, this.progress);

    // 2. Render 3D state
    this.renderer3d.renderState(teardownState);

    // 3. Update Step Instructions
    this.stepNumberPill.textContent = `STEP ${teardownState.activeStep.index} OF ${REPAIR_STEPS.length}`;
    this.stepTitle.textContent = teardownState.activeStep.title;
    this.stepInstruction.textContent = teardownState.activeStep.instruction;
    this.stepHazard.textContent = teardownState.activeStep.hazards;
    this.stepTools.textContent = teardownState.activeStep.tools.join(' • ');

    // 4. Update Gauges
    const g = teardownState.gauges;
    this.torqueGaugeVal.textContent = `${g.activeTorqueCnm.toFixed(1)} cN·m`;
    const torquePercent = Math.min(100, (g.activeTorqueCnm / 12.0) * 100);
    this.torqueGaugeBar.style.width = `${torquePercent}%`;

    this.adhesiveGaugeVal.textContent = `${g.activeAdhesiveN.toFixed(1)} N`;
    const adhPercent = Math.min(100, (g.activeAdhesiveN / 25.0) * 100);
    this.adhesiveGaugeBar.style.width = `${adhPercent}%`;

    this.connectorGaugeVal.textContent = `${g.activeConnectorForceN.toFixed(1)} N`;
    const connPercent = Math.min(100, (g.activeConnectorForceN / 10.0) * 100);
    this.connectorGaugeBar.style.width = `${connPercent}%`;

    this.partsCountVal.textContent = `${g.partsRemoved} / ${g.totalParts} (${g.removalPercentage}%)`;

    // 5. Update Safety Badge
    if (teardownState.safetyLock.batteryDisconnected) {
      this.safetyBadge.className = 'badge badge-success';
      this.safetyBadge.textContent = 'SAFETY: BATTERY ISOLATED';
    } else {
      this.safetyBadge.className = 'badge badge-hazard';
      this.safetyBadge.textContent = 'SAFETY LOCKOUT: BATTERY LIVE';
    }

    // 6. Update Stackup Badge
    if (teardownState.stackupValidation.isCompliant) {
      this.stackupBadge.className = 'badge badge-info';
      this.stackupBadge.textContent = `STACK: ${teardownState.stackupValidation.totalCalculated}mm (0.00mm Δ)`;
    } else {
      this.stackupBadge.className = 'badge badge-hazard';
      this.stackupBadge.textContent = `STACK WARN: ${teardownState.stackupValidation.delta}mm Δ`;
    }

    // 7. Update Inspector Card if active
    this.updateInspectorUI(teardownState);
  }

  updateInspectorUI(teardownState) {
    if (!teardownState) {
      teardownState = evaluateDeviceTeardown(this.currentDeviceId, this.progress);
    }

    if (!this.selectedComponentId || !teardownState.components[this.selectedComponentId]) {
      this.inspectorCard.style.display = 'none';
      this.inspectorEmpty.style.display = 'block';
      return;
    }

    this.inspectorCard.style.display = 'block';
    this.inspectorEmpty.style.display = 'none';

    const comp = teardownState.components[this.selectedComponentId];
    this.inspName.textContent = comp.name;
    this.inspCategory.textContent = comp.category.toUpperCase();
    this.inspDimensions.textContent = `${comp.dimensions.w} × ${comp.dimensions.h} × ${comp.dimensions.d} mm`;
    this.inspClearance.textContent = `${comp.clearanceMm} mm (${comp.status})`;
    this.inspMaterial.textContent = comp.material;
    this.inspDifficulty.textContent = comp.repairDifficulty;

    if (comp.isEstimated) {
      this.inspProvenance.innerHTML = `<span class="badge badge-warning">ESTIMATE</span> ${comp.provenance}`;
    } else {
      this.inspProvenance.innerHTML = `<span class="badge badge-verified">VERIFIED SPEC</span> ${comp.provenance}`;
    }
  }

  populateComponentList(device) {
    this.componentListContainer.innerHTML = '';
    device.components.forEach(comp => {
      const item = document.createElement('div');
      item.className = 'component-item';
      item.dataset.id = comp.id;
      item.innerHTML = `
        <div class="comp-header">
          <span class="comp-title">${comp.name}</span>
          <span class="comp-cat">${comp.category}</span>
        </div>
        <div class="comp-meta">
          <span>${comp.dimensions.w}×${comp.dimensions.h}×${comp.dimensions.d}mm</span>
          <span>${comp.isEstimated ? 'Est.' : 'Spec'}</span>
        </div>
      `;

      item.addEventListener('click', () => {
        this.selectedComponentId = comp.id;
        this.renderer3d.selectedComponentId = comp.id;
        this.highlightComponentListItem(comp.id);
        this.updateInspectorUI();
        this.renderer3d.focusOnComponent(comp.id);
        this.updateState();
      });

      this.componentListContainer.appendChild(item);
    });
  }

  highlightComponentListItem(compId) {
    const items = this.componentListContainer.querySelectorAll('.component-item');
    items.forEach(item => {
      if (item.dataset.id === compId) {
        item.classList.add('active');
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        item.classList.remove('active');
      }
    });
  }

  render() {
    requestAnimationFrame(() => this.render());

    // Continuous playback integration
    if (this.isPlaying) {
      const delta = 0.25 * this.playbackSpeed * this.playbackDirection;
      this.progress += delta;

      if (this.progress >= 100) {
        this.progress = 100;
        this.isPlaying = false;
        this.updatePlayButtonUI();
      } else if (this.progress <= 0) {
        this.progress = 0;
        this.isPlaying = false;
        this.updatePlayButtonUI();
      }

      this.updateState();
    }

    // Three.js internal render
    this.renderer3d.render();
  }
}

// Instantiate on window load
window.addEventListener('DOMContentLoaded', () => {
  new FixMateApp();
});

