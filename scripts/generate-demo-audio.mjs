import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_AUDIO_DIR = path.join(ROOT, 'public', 'demo-audio');
const PUBLIC_COVERS_DIR = path.join(ROOT, 'public', 'demo-covers');
const PRIVATE_DEMO_DIR = path.join(ROOT, 'uploads', 'demo');

const SAMPLE_RATE = 22050;

const BEATS = [
  {
    slug: 'zona-sul-404',
    title: 'ZONA SUL 404',
    genre: 'TRAP',
    bpm: 142,
    key: 'Cm',
    notes: [130.81, 155.56, 174.61, 196.0],
    colorA: '#dc2626',
    colorB: '#18181b',
    style: 'trap',
  },
  {
    slug: 'madrugada-poa',
    title: 'MADRUGADA POA',
    genre: 'DRILL',
    bpm: 144,
    key: 'F#m',
    notes: [92.5, 110.0, 138.59, 123.47],
    colorA: '#e11d48',
    colorB: '#09090b',
    style: 'drill',
  },
  {
    slug: 'grime-do-beco',
    title: 'GRIME DO BECO',
    genre: 'GRIME',
    bpm: 140,
    key: 'Em',
    notes: [82.41, 98.0, 123.47, 110.0],
    colorA: '#f59e0b',
    colorB: '#111827',
    style: 'grime',
  },
  {
    slug: 'mandela-subgrave',
    title: 'MANDELA SUBGRAVE',
    genre: 'FUNK',
    bpm: 130,
    key: 'Gm',
    notes: [98.0, 98.0, 116.54, 130.81],
    colorA: '#ef4444',
    colorB: '#171717',
    style: 'funk',
  },
  {
    slug: 'cimento-frio',
    title: 'CIMENTO FRIO',
    genre: 'RAP / BOOMBAP',
    bpm: 92,
    key: 'Am',
    notes: [110.0, 130.81, 164.81, 146.83],
    colorA: '#a1a1aa',
    colorB: '#09090b',
    style: 'rap',
  },
  {
    slug: 'fita-preta',
    title: 'FITA PRETA',
    genre: 'DARK TRAP',
    bpm: 136,
    key: 'Dm',
    notes: [146.83, 174.61, 220.0, 196.0],
    colorA: '#b91c1c',
    colorB: '#0a0a0c',
    style: 'trap',
  },
];

function createWavBuffer(samples) {
  const numSamples = samples.length;
  const dataByteLength = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataByteLength);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataByteLength, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataByteLength, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  return buffer;
}

function synthesizeBeatWav(beat) {
  const beatDuration = 60 / beat.bpm;
  const bars = 4;
  const totalSeconds = Math.min(12, beatDuration * 4 * bars);
  const totalSamples = Math.floor(totalSeconds * SAMPLE_RATE);
  const samples = new Float32Array(totalSamples);

  const stepDuration = beatDuration / 4; // 16th note
  let seed = beat.bpm * 1337;
  const nextNoise = () => {
    seed = (seed * 16807) % 2147483647;
    return ((seed - 1) / 2147483646) * 2 - 1;
  };

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const stepFloat = t / stepDuration;
    const stepIdx = Math.floor(stepFloat);
    const stepPhase = (stepFloat - stepIdx) * stepDuration;
    const stepInBar = stepIdx % 16;
    const barIdx = Math.floor(stepIdx / 16);

    let mix = 0;

    // Kick & 808 pattern
    const hasKick =
      beat.style === 'funk'
        ? stepInBar === 0 || stepInBar === 3 || stepInBar === 6 || stepInBar === 10 || stepInBar === 12
        : beat.style === 'drill'
          ? stepInBar === 0 || stepInBar === 6 || stepInBar === 11
          : stepInBar === 0 || stepInBar === 7 || stepInBar === 10;

    if (hasKick && stepPhase < 0.16) {
      const freq = 135 * Math.exp(-stepPhase * 28) + 42;
      const env = Math.exp(-stepPhase * 16);
      mix += Math.sin(2 * Math.PI * freq * stepPhase) * env * 0.65;
    }

    // Snare / Clap on 4 & 12 (or 8 for drill)
    const hasSnare =
      beat.style === 'drill' ? stepInBar === 8 || stepInBar === 14 : stepInBar === 4 || stepInBar === 12;
    if (hasSnare && stepPhase < 0.12) {
      const env = Math.exp(-stepPhase * 28);
      mix += nextNoise() * env * 0.35;
      mix += Math.sin(2 * Math.PI * 190 * stepPhase) * env * 0.2;
    }

    // Hi-hats
    const hasHat = beat.style === 'rap' ? stepInBar % 2 === 0 : stepInBar % 2 === 0 || stepInBar === 15;
    if (hasHat && stepPhase < 0.045) {
      const env = Math.exp(-stepPhase * 65);
      mix += nextNoise() * env * 0.12;
    }

    // Sub-bass & dark melodic motif
    const noteFreq = beat.notes[barIdx % beat.notes.length];
    const barPos = (t % (beatDuration * 4)) / (beatDuration * 4);
    const subFreq = noteFreq / 2;
    const subEnv = Math.min(1, barPos * 20) * Math.exp(-barPos * 1.4);
    mix += Math.sin(2 * Math.PI * subFreq * t) * subEnv * 0.32;

    const leadStep = stepInBar % 4 === 0;
    if (leadStep && stepPhase < 0.25) {
      const leadEnv = Math.exp(-stepPhase * 9);
      const leadFreq = noteFreq * (stepInBar === 8 ? 1.5 : 1);
      const tri = 2 * Math.abs(2 * ((leadFreq * t) % 1) - 1) - 1;
      mix += tri * leadEnv * 0.14;
    }

    // Gentle fade-in and fade-out for clean looping
    const edgeFade = Math.min(1, t / 0.05, (totalSeconds - t) / 0.08);
    samples[i] = Math.tanh(mix * 1.15) * edgeFade * 0.85;
  }

  return createWavBuffer(samples);
}

function buildCoverSvg(beat) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <defs>
    <radialGradient id="g" cx="30%" cy="25%" r="85%">
      <stop offset="0%" stop-color="${beat.colorA}" stop-opacity="0.55"/>
      <stop offset="55%" stop-color="${beat.colorB}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#050507" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="#050507"/>
  <rect width="600" height="600" fill="url(#g)"/>
  <g stroke="rgba(255,255,255,0.06)" stroke-width="1">
    <line x1="0" y1="150" x2="600" y2="150"/>
    <line x1="0" y1="300" x2="600" y2="300"/>
    <line x1="0" y1="450" x2="600" y2="450"/>
    <line x1="150" y1="0" x2="150" y2="600"/>
    <line x1="300" y1="0" x2="300" y2="600"/>
    <line x1="450" y1="0" x2="450" y2="600"/>
  </g>
  <circle cx="300" cy="270" r="115" fill="none" stroke="${beat.colorA}" stroke-width="3" stroke-opacity="0.7"/>
  <circle cx="300" cy="270" r="65" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
  <circle cx="300" cy="270" r="14" fill="${beat.colorA}"/>
  <text x="44" y="68" fill="rgba(255,255,255,0.75)" font-family="Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="4">MUHIITZ PROD.</text>
  <text x="556" y="68" text-anchor="end" fill="${beat.colorA}" font-family="Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="2">${beat.bpm} BPM • ${beat.key}</text>
  <text x="44" y="512" fill="#ffffff" font-family="Arial, sans-serif" font-size="40" font-weight="900" letter-spacing="1">${beat.title}</text>
  <text x="44" y="548" fill="rgba(255,255,255,0.65)" font-family="Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="4">${beat.genre}</text>
</svg>`;
}

function buildHeroSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" width="1600" height="700">
  <defs>
    <radialGradient id="heroGlow" cx="72%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#dc2626" stop-opacity="0.38"/>
      <stop offset="50%" stop-color="#18181b" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#070709" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="700" fill="#070709"/>
  <rect width="1600" height="700" fill="url(#heroGlow)"/>
  <g stroke="rgba(255,255,255,0.04)" stroke-width="1">
    <line x1="0" y1="175" x2="1600" y2="175"/>
    <line x1="0" y1="350" x2="1600" y2="350"/>
    <line x1="0" y1="525" x2="1600" y2="525"/>
    <line x1="400" y1="0" x2="400" y2="700"/>
    <line x1="800" y1="0" x2="800" y2="700"/>
    <line x1="1200" y1="0" x2="1200" y2="700"/>
  </g>
</svg>`;
}

// Minimal valid empty/single-entry ZIP archive containing a README.txt for stems demo
function createDemoZip(beatTitle) {
  const filename = Buffer.from('README-STEMS.txt', 'utf8');
  const content = Buffer.from(
    `Muhiitz Beats - Demo Stems Pack\nBeat: ${beatTitle}\nSubstitua este arquivo pelo ZIP real de stems no Painel ADM.\n`,
    'utf8'
  );
  const crc = 0; // simplified placeholder CRC not required for basic container size demo, let's compute CRC32 properly
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i];
      for (let k = 0; k < 8; k++) {
        c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
      }
    }
    return (c ^ 0xffffffff) >>> 0;
  };
  const sum = crc32(content);
  void crc;

  const localHeader = Buffer.alloc(30 + filename.length);
  localHeader.writeUInt32LE(0x04034b50, 0);
  localHeader.writeUInt16LE(20, 4);
  localHeader.writeUInt16LE(0, 6);
  localHeader.writeUInt16LE(0, 8);
  localHeader.writeUInt16LE(0, 10);
  localHeader.writeUInt16LE(0, 12);
  localHeader.writeUInt32LE(sum, 14);
  localHeader.writeUInt32LE(content.length, 18);
  localHeader.writeUInt32LE(content.length, 22);
  localHeader.writeUInt16LE(filename.length, 26);
  localHeader.writeUInt16LE(0, 28);
  filename.copy(localHeader, 30);

  const centralHeader = Buffer.alloc(46 + filename.length);
  centralHeader.writeUInt32LE(0x02014b50, 0);
  centralHeader.writeUInt16LE(20, 4);
  centralHeader.writeUInt16LE(20, 6);
  centralHeader.writeUInt16LE(0, 8);
  centralHeader.writeUInt16LE(0, 10);
  centralHeader.writeUInt16LE(0, 12);
  centralHeader.writeUInt16LE(0, 14);
  centralHeader.writeUInt32LE(sum, 16);
  centralHeader.writeUInt32LE(content.length, 20);
  centralHeader.writeUInt32LE(content.length, 24);
  centralHeader.writeUInt16LE(filename.length, 28);
  centralHeader.writeUInt16LE(0, 30);
  centralHeader.writeUInt16LE(0, 32);
  centralHeader.writeUInt16LE(0, 34);
  centralHeader.writeUInt16LE(0, 36);
  centralHeader.writeUInt32LE(0, 38);
  centralHeader.writeUInt32LE(0, 42);
  filename.copy(centralHeader, 46);

  const offset = localHeader.length + content.length;
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);
  endRecord.writeUInt16LE(0, 4);
  endRecord.writeUInt16LE(0, 6);
  endRecord.writeUInt16LE(1, 8);
  endRecord.writeUInt16LE(1, 10);
  endRecord.writeUInt32LE(centralHeader.length, 12);
  endRecord.writeUInt32LE(offset, 16);
  endRecord.writeUInt16LE(0, 20);

  return Buffer.concat([localHeader, content, centralHeader, endRecord]);
}

async function main() {
  await fs.mkdir(PUBLIC_AUDIO_DIR, { recursive: true });
  await fs.mkdir(PUBLIC_COVERS_DIR, { recursive: true });
  await fs.mkdir(PRIVATE_DEMO_DIR, { recursive: true });

  await fs.writeFile(path.join(PUBLIC_COVERS_DIR, 'hero-bg.svg'), buildHeroSvg(), 'utf8');

  for (const beat of BEATS) {
    const wavBuffer = synthesizeBeatWav(beat);
    await fs.writeFile(path.join(PUBLIC_AUDIO_DIR, `${beat.slug}.wav`), wavBuffer);
    await fs.writeFile(path.join(PUBLIC_COVERS_DIR, `${beat.slug}.svg`), buildCoverSvg(beat), 'utf8');

    // Private deliverables for demo downloads
    await fs.writeFile(path.join(PRIVATE_DEMO_DIR, `${beat.slug}.wav`), wavBuffer);
    await fs.writeFile(path.join(PRIVATE_DEMO_DIR, `${beat.slug}.mp3`), wavBuffer);
    await fs.writeFile(path.join(PRIVATE_DEMO_DIR, `${beat.slug}-stems.zip`), createDemoZip(beat.title));
  }

  console.log(`Generated ${BEATS.length} demo beats (audio, covers, and private deliverables).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
