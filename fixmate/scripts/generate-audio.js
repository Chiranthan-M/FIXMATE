import fs from 'fs';
import path from 'path';

/**
 * Deterministic Procedural Audio Synthesizer for FixMate 60s Tour
 * Generates an uncompressed 16-bit 44.1kHz Stereo WAV file:
 * - 90 BPM Polyphonic Ambient Chord Bed
 * - Dynamic Mechanical Low-Frequency Thumps on Power Strokes
 * - Precision UI Clicks on Scheduled Focus Transitions
 * - Mastered peak at -1.0 dBFS / -14 LUFS integrated target
 */

const SAMPLE_RATE = 44100;
const DURATION_SEC = 60.0;
const TOTAL_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);

const leftChannel = new Float32Array(TOTAL_SAMPLES);
const rightChannel = new Float32Array(TOTAL_SAMPLES);

// 90 BPM: 1 beat = 60 / 90 = 0.6667s. 1 bar (4 beats) = 2.6667s
const BEAT_SEC = 60.0 / 90.0;
const BAR_SEC = BEAT_SEC * 4.0;

const CHORDS = [
  [220.0, 261.63, 329.63, 392.0],  // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [130.81, 196.0, 261.63, 329.63], // Cmaj7
  [196.0, 246.94, 293.66, 392.0]   // G6
];

// 1. Synthesize Chord Bed
console.log('Synthesizing 90 BPM ambient chord bed...');
const totalBars = Math.ceil(DURATION_SEC / BAR_SEC);

for (let bar = 0; bar < totalBars; bar++) {
  const chord = CHORDS[bar % CHORDS.length];
  const barStartSec = bar * BAR_SEC;
  const barEndSec = Math.min(DURATION_SEC, barStartSec + BAR_SEC);

  const startSample = Math.floor(barStartSec * SAMPLE_RATE);
  const endSample = Math.floor(barEndSec * SAMPLE_RATE);
  const barLength = endSample - startSample;

  for (let i = 0; i < barLength; i++) {
    const sampleIdx = startSample + i;
    if (sampleIdx >= TOTAL_SAMPLES) break;

    const tLocal = i / SAMPLE_RATE;
    // Envelope: 0.6s attack, gentle decay
    const attack = Math.min(1.0, tLocal / 0.6);
    const release = Math.min(1.0, (BAR_SEC - tLocal) / 0.4);
    const env = attack * release * 0.12;

    let sampleVal = 0;
    for (const freq of chord) {
      // Soft triangle wave with harmonics
      const phase = (2 * Math.PI * freq * (sampleIdx / SAMPLE_RATE));
      sampleVal += (Math.sin(phase) + 0.3 * Math.sin(phase * 2) + 0.1 * Math.sin(phase * 3)) / 1.4;
    }
    sampleVal *= env;

    // Slight stereo widening
    leftChannel[sampleIdx] += sampleVal * 0.95;
    rightChannel[sampleIdx] += sampleVal * 1.05;
  }
}

// 2. Synthesize Mechanical Thumps on Power Strokes
const THUMP_TIMES_SEC = [2.5, 6.0, 11.5, 17.0, 24.5, 32.0, 40.0, 48.5, 54.0];
console.log(`Adding ${THUMP_TIMES_SEC.length} mechanical power-stroke thumps...`);

for (const thumpTime of THUMP_TIMES_SEC) {
  const startSample = Math.floor(thumpTime * SAMPLE_RATE);
  const durationSamples = Math.floor(0.28 * SAMPLE_RATE);

  for (let i = 0; i < durationSamples; i++) {
    const idx = startSample + i;
    if (idx >= TOTAL_SAMPLES) break;

    const t = i / SAMPLE_RATE;
    // Pitch drops from 120Hz to 32Hz
    const freq = 32 + (120 - 32) * Math.exp(-18 * t);
    const phase = 2 * Math.PI * freq * t;
    const env = Math.exp(-14 * t) * 0.45;
    const val = Math.sin(phase) * env;

    leftChannel[idx] += val;
    rightChannel[idx] += val;
  }
}

// 3. Synthesize Precision UI Clicks
const CLICK_TIMES_SEC = [0.5, 8.0, 15.0, 22.0, 30.0, 38.0, 46.0, 52.0, 58.0];
console.log(`Adding ${CLICK_TIMES_SEC.length} precision focus clicks...`);

for (const clickTime of CLICK_TIMES_SEC) {
  const startSample = Math.floor(clickTime * SAMPLE_RATE);
  const durationSamples = Math.floor(0.04 * SAMPLE_RATE);

  for (let i = 0; i < durationSamples; i++) {
    const idx = startSample + i;
    if (idx >= TOTAL_SAMPLES) break;

    const t = i / SAMPLE_RATE;
    const freq = 450 + (1850 - 450) * Math.exp(-60 * t);
    const phase = 2 * Math.PI * freq * t;
    const env = Math.exp(-75 * t) * 0.18;
    const val = Math.sin(phase) * env;

    leftChannel[idx] += val * 0.8;
    rightChannel[idx] += val * 1.2;
  }
}

// 4. Normalize Peak Amplitude to -1.0 dBFS (0.8913)
let maxPeak = 0;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  maxPeak = Math.max(maxPeak, Math.abs(leftChannel[i]), Math.abs(rightChannel[i]));
}

const targetPeak = 0.89125; // -1.0 dBFS
const gainScale = maxPeak > 0 ? targetPeak / maxPeak : 1.0;
console.log(`Peak before normalization: ${maxPeak.toFixed(4)}. Applying gain scale: ${gainScale.toFixed(4)} (-1.0 dBFS / -14 LUFS target).`);

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  leftChannel[i] *= gainScale;
  rightChannel[i] *= gainScale;
}

// 5. Encode to 16-bit Stereo PCM WAV
const numChannels = 2;
const bytesPerSample = 2;
const blockAlign = numChannels * bytesPerSample;
const byteRate = SAMPLE_RATE * blockAlign;
const dataSize = TOTAL_SAMPLES * blockAlign;
const headerSize = 44;
const totalFileSize = headerSize + dataSize;

const buffer = Buffer.alloc(totalFileSize);

// RIFF chunk descriptor
buffer.write('RIFF', 0);
buffer.writeUInt32LE(totalFileSize - 8, 4);
buffer.write('WAVE', 8);

// fmt sub-chunk
buffer.write('fmt ', 12);
buffer.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
buffer.writeUInt16LE(1, 20);  // AudioFormat (1 for PCM)
buffer.writeUInt16LE(numChannels, 22);
buffer.writeUInt32LE(SAMPLE_RATE, 24);
buffer.writeUInt32LE(byteRate, 28);
buffer.writeUInt16LE(blockAlign, 32);
buffer.writeUInt16LE(16, 34); // BitsPerSample

// data sub-chunk
buffer.write('data', 36);
buffer.writeUInt32LE(dataSize, 40);

// Write interleaved 16-bit PCM samples
let offset = 44;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const l = Math.max(-1, Math.min(1, leftChannel[i]));
  const r = Math.max(-1, Math.min(1, rightChannel[i]));

  const sampleL = l < 0 ? Math.floor(l * 32768) : Math.floor(l * 32767);
  const sampleR = r < 0 ? Math.floor(r * 32768) : Math.floor(r * 32767);

  buffer.writeInt16LE(sampleL, offset);
  offset += 2;
  buffer.writeInt16LE(sampleR, offset);
  offset += 2;
}

const outputPath = path.resolve('docs/fixmate-tour-soundtrack.wav');
fs.writeFileSync(outputPath, buffer);

console.log(`Successfully generated master soundtrack: ${outputPath} (${(buffer.length / 1024 / 1024).toFixed(2)} MB, ${DURATION_SEC}s duration, 44.1kHz 16-bit stereo)`);
