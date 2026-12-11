import { CONFIG, VOICE_PROFILES, VOICE_EMOTION_SHIFT } from './config.js';

let context = null;
let muted = false;
let voiceVolume = 0.35;
const nodes = new Set();

try {
  const saved = JSON.parse(localStorage.getItem(CONFIG.SETTINGS_KEY) || '{}');
  muted = Boolean(saved.muted);
  if (Number.isFinite(saved.voiceVolume)) voiceVolume = Math.max(0, Math.min(1, saved.voiceVolume));
} catch {}

function getContext() {
  if (typeof window === 'undefined') return null;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  context ??= new Context();
  return context;
}

function persistSettings() {
  try { localStorage.setItem(CONFIG.SETTINGS_KEY, JSON.stringify({ muted, voiceVolume })); } catch {}
}

export async function unlockAudio() {
  try {
    const audio = getContext();
    if (audio?.state === 'suspended') await audio.resume();
  } catch {}
}

export function getAudioSettings() {
  return { muted, voiceVolume };
}

export function setMuted(value) {
  muted = Boolean(value);
  persistSettings();
  if (muted) voice.stop();
}

export function setVoiceVolume(value) {
  voiceVolume = Math.max(0, Math.min(1, Number(value) || 0));
  persistSettings();
}

function stopNodes() {
  for (const node of nodes) {
    try { node.stop(); } catch {}
  }
  nodes.clear();
}

export const voice = {
  stop: stopNodes,
  blip({ speaker, char, emotion = 'normal', thought = false, character, punctuation = '' } = {}) {
    try {
      if (muted || voiceVolume <= 0 || document.hidden || window.__phipiwPaused) return false;
      const audio = getContext();
      if (!audio || audio.state !== 'running') return false;
      const profile = speaker === 'narrator' ? VOICE_PROFILES.narrator : VOICE_PROFILES[character];
      if (!profile) return false;
      const vowels = { a: 0.88, i: 1.18, u: 0.78, e: 1.04, o: 0.94 };
      const vowelShift = vowels[String(char || '').toLowerCase()] ?? (0.92 + Math.random() * 0.16);
      const jitter = 1 + (Math.random() * 2 - 1) * profile.jitter;
      const pitchEnd = punctuation === '?' ? 1.12 : 1;
      const gainEnd = punctuation === '!' ? 1.18 : 1;
      const shift = VOICE_EMOTION_SHIFT[emotion] ?? 1;
      const start = audio.currentTime;
      const duration = profile.blipMs / 1000;
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      oscillator.type = profile.wave;
      oscillator.frequency.setValueAtTime(profile.base * shift * vowelShift * jitter * (thought ? 0.92 : 1), start);
      if (punctuation === '?') oscillator.frequency.linearRampToValueAtTime(profile.base * shift * vowelShift * jitter * pitchEnd, start + duration);
      const level = voiceVolume * profile.gain * (thought ? 0.4 : 1) * gainEnd;
      envelope.gain.setValueAtTime(0.001, start);
      envelope.gain.linearRampToValueAtTime(level, start + 0.003);
      envelope.gain.exponentialRampToValueAtTime(0.001, start + duration);
      oscillator.connect(envelope);
      envelope.connect(audio.destination);
      nodes.add(oscillator);
      oscillator.onended = () => nodes.delete(oscillator);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.005);
      return true;
    } catch {
      return false;
    }
  },
};

export function playSfx(kind = 'click') {
  try {
    if (muted || document.hidden || window.__phipiwPaused) return;
    const audio = getContext();
    if (!audio || audio.state !== 'running') return;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    const now = audio.currentTime;
    const coin = kind === 'coin';
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(coin ? 880 : 520, now);
    if (coin) oscillator.frequency.setValueAtTime(1175, now + 0.04);
    envelope.gain.setValueAtTime(0.001, now);
    envelope.gain.linearRampToValueAtTime(0.035, now + 0.003);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + (coin ? 0.09 : 0.06));
    oscillator.connect(envelope);
    envelope.connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + (coin ? 0.1 : 0.07));
  } catch {}
}
