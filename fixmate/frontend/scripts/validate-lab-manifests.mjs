#!/usr/bin/env node
/**
 * Validates every authored Hardware Lab manifest against the FixMate device
 * profiles and the catalogue. TypeScript modules are bundled with esbuild
 * because Node cannot import .ts files directly.
 *
 *   npm run lab:validate          fail on errors, print warnings
 *   npm run lab:validate:strict   fail on errors and warnings
 */

import { build } from 'esbuild';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.resolve(SCRIPT_DIR, '..');
const STRICT = process.argv.includes('--strict');

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Usage: node scripts/validate-lab-manifests.mjs [--strict]');
  console.log('  --strict  Treat warnings as failures (incomplete authored content).');
  process.exit(0);
}

async function main() {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'fixmate-lab-validate-'));
  const outfile = path.join(tempDir, 'validate-manifests.mjs');

  try {
    await build({
      entryPoints: [path.join(FRONTEND_DIR, 'src', 'data', 'lab', 'validateManifest.ts')],
      outfile,
      bundle: true,
      platform: 'node',
      format: 'esm',
      target: 'node20',
      logLevel: 'silent',
      absWorkingDir: FRONTEND_DIR,
      tsconfig: path.join(FRONTEND_DIR, 'tsconfig.json'),
      banner: {
        js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);"
      }
    });

    const mod = await import(pathToFileURL(outfile).href);
    const report = mod.validateAllLabManifests();
    console.log(mod.formatLabValidationReport(report));

    if (report.ok && STRICT && !report.strictOk) {
      console.log('FAIL: --strict treats warnings as errors.');
      process.exitCode = 1;
      return;
    }
    if (!report.ok) {
      process.exitCode = 1;
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error('Lab manifest validation could not run:', error.message);
  process.exitCode = 1;
});
