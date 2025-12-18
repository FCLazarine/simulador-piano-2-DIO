// ====== CONFIGURAÇÃO DE AUDIO ======
const noteFrequencies = {
  C4: 261.63,
  'C#4': 277.18,
  D4: 293.66,
  'D#4': 311.13,
  E4: 329.63,
  F4: 349.23,
  'F#4': 369.99,
  G4: 392.0,
  'G#4': 415.3,
  A4: 440.0,
  'A#4': 466.16,
  B4: 493.88
};

let audioCtx = null;
let masterGain = null;
let masterVolume = 0.6; // 0.0 a 1.0
let currentWaveform = 'sine'; // 'sine' | 'triangle' | 'square' | 'sawtooth'

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();

    // Nó de volume global
    masterGain = audioCtx.createGain();
    masterGain.gain.value = masterVolume;
    masterGain.connect(audioCtx.destination);
  }
}

function playNote(note) {
  const freq = noteFrequencies[note];
  if (!freq) return;

  initAudio();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = currentWaveform;
  osc.frequency.value = freq;

  // Encadeia: Osc -> Gain da nota -> Gain global -> Saída
  osc.connect(gain);
  gain.connect(masterGain);

  const now = audioCtx.currentTime;

  // Envelope simples (ataque e decay suave)
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(1.0, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

  osc.start(now);
  osc.stop(now + 0.8);
}

// ====== INTERAÇÃO COM AS TECLAS ======
const keys = document.querySelectorAll('.key');

function activateKeyElement(keyEl) {
  if (!keyEl) return;
  keyEl.classList.add('active');
  setTimeout(() => {
    keyEl.classList.remove('active');
  }, 120);
}

// Clique com o mouse
keys.forEach((key) => {
  key.addEventListener('click', () => {
    const note = key.dataset.note;
    playNote(note);
    activateKeyElement(key);
  });
});

// ====== TECLADO DO COMPUTADOR ======
const keyboardToKeyElement = {};

// Monta o mapa: tecla do PC -> elemento da tecla de piano
keys.forEach((key) => {
  const pcKey = key.dataset.keyboard;
  if (!pcKey) return;
  keyboardToKeyElement[pcKey.toLowerCase()] = key;
});

window.addEventListener('keydown', (event) => {
  const pressed = event.key.toLowerCase();
  const keyEl = keyboardToKeyElement[pressed];
  if (!keyEl) return;

  // evita flood se segurar a tecla
  if (keyEl.classList.contains('active')) return;

  const note = keyEl.dataset.note;
  playNote(note);
  activateKeyElement(keyEl);
});

// ====== CONTROLE DO TIPO DE ONDA (SOM) ======
const waveButtons = document.querySelectorAll('.wave-btn');

waveButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const wave = btn.dataset.wave;
    currentWaveform = wave;

    waveButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ====== CONTROLE DE VOLUME GLOBAL ======
const volumeSlider = document.getElementById('volume');
const volumeValue = document.getElementById('volume-value');

// Estado inicial
if (volumeSlider && volumeValue) {
  const initial = Number(volumeSlider.value) || 60;
  masterVolume = initial / 100;
  volumeValue.textContent = `${initial}%`;
}

volumeSlider?.addEventListener('input', () => {
  const value = Number(volumeSlider.value) || 0;
  masterVolume = value / 100;
  volumeValue.textContent = `${value}%`;

  if (audioCtx && masterGain) {
    // Suaviza a mudança de volume
    masterGain.gain.setTargetAtTime(masterVolume, audioCtx.currentTime, 0.01);
  }
});
