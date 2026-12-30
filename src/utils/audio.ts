import { SoundId, SoundOption } from '../types';

export const SOUND_OPTIONS: SoundOption[] = [
  {
    id: 'zen-bell',
    name: 'Tibetan Singing Bowl',
    description: 'Deep, resonant soothing tone with gentle harmonic decay',
    category: 'Calm',
  },
  {
    id: 'crystal-bowl',
    name: 'Crystal Chime',
    description: 'Pure, crystalline harmonic frequencies for mindfulness',
    category: 'Calm',
  },
  {
    id: 'harp-arpeggio',
    name: 'Serene Harp',
    description: 'Gentle ascending 4-note acoustic harp cascade',
    category: 'Calm',
  },
  {
    id: 'marimba-chime',
    name: 'Warm Marimba',
    description: 'Upbeat wooden percussive melody to lift energy',
    category: 'Energetic',
  },
  {
    id: 'vitality-pulse',
    name: 'Energy Tri-Tone',
    description: 'Clear, crisp 3-tone rhythmic chime',
    category: 'Energetic',
  },
  {
    id: 'clock-chime',
    name: 'Westminster Clock',
    description: 'Classic stately clock tower melody for hourly marks',
    category: 'Classic',
  },
  {
    id: 'digital-soft',
    name: 'Soft Ping',
    description: 'Modern, non-intrusive dual-frequency notification',
    category: 'Digital',
  },
  {
    id: 'nature-chirp',
    name: 'Morning Meadow',
    description: 'Bright organic chirp flutter inspired by morning songbirds',
    category: 'Classic',
  },
];

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playSound(soundId: SoundId, volumePercent: number = 80): void {
  if (volumePercent <= 0) return;
  try {
    const ctx = getAudioContext();
    const masterGain = ctx.createGain();
    const vol = Math.max(0.01, Math.min(1, volumePercent / 100)) * 0.35;
    masterGain.gain.setValueAtTime(vol, ctx.currentTime);
    masterGain.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (soundId) {
      case 'zen-bell': {
        // Deep bell with sub-harmonics and long decay
        const freqs = [216, 432, 648, 864, 1296];
        const gains = [0.6, 0.4, 0.25, 0.15, 0.08];
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          
          gain.gain.setValueAtTime(gains[idx], now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
          
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now);
          osc.stop(now + 3.2);
        });
        break;
      }

      case 'crystal-bowl': {
        // High ethereal pure sine blend
        const freqs = [528, 1056, 1584];
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          
          gain.gain.setValueAtTime(0.5 / (idx + 1), now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now);
          osc.stop(now + 2.8);
        });
        break;
      }

      case 'marimba-chime': {
        // Ascending wooden marimba notes: C5, E5, G5, C6
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          const startTime = now + i * 0.12;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);
          
          gain.gain.setValueAtTime(0.7, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.45);
          
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(startTime);
          osc.stop(startTime + 0.45);
        });
        break;
      }

      case 'harp-arpeggio': {
        // Romantic harp cascade: D4, F#4, A4, D5, F#5
        const notes = [293.66, 369.99, 440.0, 587.33, 739.99];
        notes.forEach((freq, i) => {
          const startTime = now + i * 0.1;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, startTime);

          gain.gain.setValueAtTime(0.5, startTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.2);

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(startTime);
          osc.stop(startTime + 1.2);
        });
        break;
      }

      case 'vitality-pulse': {
        // 3 crisp rising energetic pings
        const notes = [440, 554.37, 659.25];
        notes.forEach((freq, i) => {
          const startTime = now + i * 0.14;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);

          gain.gain.setValueAtTime(0.6, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(startTime);
          osc.stop(startTime + 0.35);
        });
        break;
      }

      case 'clock-chime': {
        // Westminster 4-bell fragment: E4, G#4, F#4, B3
        const notes = [329.63, 415.3, 369.99, 246.94];
        notes.forEach((freq, i) => {
          const startTime = now + i * 0.35;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);

          // Bell harmonic
          const osc2 = ctx.createOscillator();
          const gain2 = ctx.createGain();
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(freq * 2, startTime);

          gain.gain.setValueAtTime(0.5, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.0);

          gain2.gain.setValueAtTime(0.2, startTime);
          gain2.gain.exponentialRampToValueAtTime(0.001, startTime + 0.6);

          osc.connect(gain);
          osc2.connect(gain2);
          gain.connect(masterGain);
          gain2.connect(masterGain);

          osc.start(startTime);
          osc2.start(startTime);
          osc.stop(startTime + 1.0);
          osc2.stop(startTime + 0.6);
        });
        break;
      }

      case 'digital-soft': {
        // Two-tone soft digital chime
        const notes = [880, 1174.66];
        notes.forEach((freq, i) => {
          const startTime = now + i * 0.1;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);

          gain.gain.setValueAtTime(0.5, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.28);

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(startTime);
          osc.stop(startTime + 0.28);
        });
        break;
      }

      case 'nature-chirp': {
        // Quick frequency modulations mimicking a bird chirp
        [0, 0.16, 0.32].forEach((offset, idx) => {
          const startTime = now + offset;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          const baseFreq = idx === 1 ? 2400 : 2000;
          osc.frequency.setValueAtTime(baseFreq, startTime);
          osc.frequency.exponentialRampToValueAtTime(baseFreq + 600, startTime + 0.05);
          osc.frequency.exponentialRampToValueAtTime(baseFreq - 200, startTime + 0.11);

          gain.gain.setValueAtTime(0.4, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(startTime);
          osc.stop(startTime + 0.12);
        });
        break;
      }
    }
  } catch (err) {
    console.warn('Web Audio playback error or permission restriction:', err);
  }
}
