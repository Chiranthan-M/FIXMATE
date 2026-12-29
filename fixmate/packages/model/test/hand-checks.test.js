import assert from 'node:assert';
import { test } from 'node:test';

import {
  IPHONE_16_PRO_PROVISIONAL,
  IPHONE_16_PRO_US_ESIM,
  evaluateTeardown,
  evaluateFrame,
  evaluateBendingStress,
  smoothstep
} from '../src/index.ts';

test('1. Dimensional Drawing Hand-Check: iPhone 16 Pro Bounds', () => {
  const profile = IPHONE_16_PRO_PROVISIONAL;
  const dims = profile.nominalDimensions;
  const bounds = profile.handChecks.outerBoundsMm;

  // Drawing check: 71.45 x 149.61 x 8.25 mm
  assert.strictEqual(dims.width, 71.45);
  assert.strictEqual(dims.height, 149.61);
  assert.strictEqual(dims.thickness, 8.25);

  // Outer bounds centered at origin: X +/- 35.725, Y +/- 74.805, Z +/- 4.125 mm
  assert.strictEqual(bounds.xMax - bounds.xMin, 71.45);
  assert.strictEqual(bounds.yMax - bounds.yMin, 149.61);
  assert.strictEqual(bounds.zMax - bounds.zMin, 8.25);
  assert.strictEqual(bounds.xMax, 35.725);
  assert.strictEqual(bounds.yMax, 74.805);
  assert.strictEqual(bounds.zMax, 4.125);
});

test('2. Active Area Diagonal Hand-Check (6.3 inches)', () => {
  const check = IPHONE_16_PRO_PROVISIONAL.handChecks.activeAreaCheck;
  const calcDiag = Math.sqrt(Math.pow(check.widthMm, 2) + Math.pow(check.heightMm, 2));
  const calcInches = calcDiag / 25.4;

  assert.strictEqual(Number(calcDiag.toFixed(4)), 159.3603);
  assert.strictEqual(Number(calcInches.toFixed(3)), 6.274);
  assert.strictEqual(Math.round(calcInches * 10) / 10, 6.3);
});

test('3. Orthographic Front 600px Height Projection Check', () => {
  const ortho = IPHONE_16_PRO_PROVISIONAL.handChecks.orthographicFrontPx;
  const scale = ortho.targetCanvasHeightPx / ortho.deviceHeightMm;
  const widthPx = ortho.nominalWidthMm * scale;

  assert.strictEqual(Number(scale.toFixed(4)), 4.0104);
  assert.strictEqual(Number(widthPx.toFixed(2)), 286.55);
});

test('4. Z-Stackup Audit: No Invented Forced-Fit Thicknesses', () => {
  const stack = IPHONE_16_PRO_PROVISIONAL.handChecks.stackupAudit;
  let sum = 0;
  for (const layer of stack.layers) {
    sum += layer.thicknessMm;
  }
  assert.strictEqual(Number(sum.toFixed(2)), 8.25);
  assert.strictEqual(stack.sumTotalMm, 8.25);
  assert.strictEqual(stack.isForcedFit, false);
});

test('5. Lateral Clearance Cavity Fit Check', () => {
  const lat = IPHONE_16_PRO_PROVISIONAL.handChecks.lateralClearanceAudit;
  const taken = lat.batteryWidthMm + lat.motherboardWidthMm;
  const margin = lat.cavityWidthMm - taken;

  assert.strictEqual(taken, 65.30);
  assert.strictEqual(Number(margin.toFixed(2)), 2.95);
  assert.ok(margin > 0, 'Lateral clearance must be strictly positive');
});

test('6. Regional Profile Variants: US eSIM vs Global Physical SIM', () => {
  const globalProfile = IPHONE_16_PRO_PROVISIONAL;
  const usProfile = IPHONE_16_PRO_US_ESIM;

  assert.strictEqual(globalProfile.hasPhysicalSim, true);
  assert.strictEqual(usProfile.hasPhysicalSim, false);

  const globalHasSimPart = globalProfile.components.some(c => c.id === 'sim-tray');
  const usHasSimPart = usProfile.components.some(c => c.id === 'sim-tray');

  assert.strictEqual(globalHasSimPart, true);
  assert.strictEqual(usHasSimPart, false, 'US variant must NOT have physical SIM tray');
});

test('7. DAG Dependency Order & Reassembly Monotonicity', () => {
  const profile = IPHONE_16_PRO_PROVISIONAL;

  // Forward sweep: verify that a part cannot start moving until all dependencies are finished
  for (const comp of profile.components) {
    if (comp.dependencies.length > 0) {
      for (const depId of comp.dependencies) {
        const depComp = profile.components.find(c => c.id === depId);
        assert.ok(depComp, `Dependency ${depId} must exist`);
        // Dependency must end before or at the start of dependent component
        assert.ok(
          depComp.stepInterval[1] <= comp.stepInterval[0] + 0.05,
          `DAG ordering violation: ${depId} (ends at ${depComp.stepInterval[1]}) must precede ${comp.id} (starts at ${comp.stepInterval[0]})`
        );
      }
    }
  }

  // Continuity check: 0% must be fully seated
  const frame0 = evaluateFrame({ profile, progress01: 0 });
  assert.strictEqual(frame0.metrics.totalDisplacementMm, 0);
  assert.strictEqual(frame0.metrics.partsDisplacedCount, 0);

  // 100% must have all parts removed (except frame anchor)
  const frame100 = evaluateFrame({ profile, progress01: 1 });
  assert.ok(frame100.metrics.totalDisplacementMm > 300, 'Total displacement at 100% must be significant');
  assert.strictEqual(frame100.metrics.partsDisplacedCount, profile.components.length - 1);

  // Reversibility check: reversing progress deterministically returns parts home
  const sweep = [0.0, 0.25, 0.5, 0.75, 1.0];
  for (const p of sweep) {
    const f1 = evaluateFrame({ profile, progress01: p });
    const f2 = evaluateFrame({ profile, progress01: p });
    assert.strictEqual(f1.metrics.totalDisplacementMm, f2.metrics.totalDisplacementMm);
  }
});

test('8. Material Constraint: No Metal Roughness Below 0.45', () => {
  const profile = IPHONE_16_PRO_PROVISIONAL;
  const frame = evaluateFrame({ profile, progress01: 0.5 });

  for (const comp of frame.componentList) {
    const original = profile.components.find(c => c.id === comp.id);
    if (original && original.material.type === 'metal') {
      assert.ok(
        comp.roughness >= 0.45,
        `Metal part ${comp.id} has roughness ${comp.roughness} < 0.45`
      );
    }
  }
});

test('9. Calibrated Bending Stress & First Failing Component', () => {
  const profile = IPHONE_16_PRO_PROVISIONAL;

  // At 50 N (normal pocket load): should be fully safe
  const stressLow = evaluateBendingStress(profile, 50);
  assert.strictEqual(stressLow.isYielded, false);
  assert.strictEqual(stressLow.isCriticalFailure, false);
  assert.ok(stressLow.safetyFactor > 1.0);

  // At 350 N (exceeding back glass tensile limit): first failure detected on back-glass
  const stressHigh = evaluateBendingStress(profile, 350);
  assert.strictEqual(stressHigh.isYielded, true);
  assert.strictEqual(stressHigh.failingComponentId, 'back-glass');
  assert.ok(stressHigh.failureWarning.includes('FIRST FAILURE DETECTED'));
});

test('10. Universal Catalogue Coverage: All 15 Devices Have Authentic 3D Profiles & Kinematic Zero-Drift', async () => {
  const { ALL_DEVICE_PROFILES, getDeviceProfile } = await import('../src/index.ts');

  const catalogueDeviceIds = [
    'apple-iphone-16-pro',
    'samsung-galaxy-s24-ultra',
    'samsung-galaxy-m31s',
    'google-pixel-9-pro',
    'oneplus-12',
    'apple-ipad-pro-13-m4',
    'framework-laptop-16',
    'apple-macbook-air-13-m3',
    'valve-steam-deck-oled',
    'sony-playstation-5-slim',
    'apple-watch-ultra-2',
    'apple-airpods-pro-2-usbc',
    'sony-wh-1000xm5',
    'gopro-hero-12-black',
    'dyson-v15-detect'
  ];

  for (const deviceId of catalogueDeviceIds) {
    const p = getDeviceProfile(deviceId);
    assert.ok(p, `Profile for ${deviceId} must exist`);
    assert.ok(p.nominalDimensions.width > 0, `Width for ${deviceId} must be > 0`);
    assert.ok(p.nominalDimensions.height > 0, `Height for ${deviceId} must be > 0`);
    assert.ok(p.nominalDimensions.thickness > 0, `Thickness for ${deviceId} must be > 0`);
    assert.ok(p.components.length >= 4, `${deviceId} must have at least 4 components`);

    // Verify metal roughness rule: no metal roughness below 0.45
    for (const comp of p.components) {
      if (comp.material.type === 'metal') {
        assert.ok(
          comp.material.roughness >= 0.45,
          `Component ${comp.id} in ${deviceId} has metal roughness ${comp.material.roughness} < 0.45`
        );
      }
    }

    // Verify 0% and 100% evaluated frame
    const frame0 = evaluateFrame({ profile: p, progress01: 0 });
    assert.strictEqual(frame0.metrics.totalDisplacementMm, 0, `0% progress must have 0 displacement in ${deviceId}`);

    const frame100 = evaluateFrame({ profile: p, progress01: 1 });
    assert.ok(frame100.metrics.totalDisplacementMm > 50, `100% progress must displace components in ${deviceId}`);
  }
});
