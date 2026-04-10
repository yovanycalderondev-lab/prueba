/* ═══════════════════════════════════════════════════════════════
   audio.js — Módulo de sonidos ambientales
   Genera sonidos mediante Web Audio API (sin archivos externos)
   Incluye: lluvia, ruido blanco, bosque, lo-fi
═══════════════════════════════════════════════════════════════ */

const Audio = (() => {
  let audioCtx = null;           // AudioContext principal
  let masterGain = null;         // Control de volumen global
  let currentSource = null;      // Fuente de sonido activa
  let currentSound = null;       // ID del sonido actual ('rain', 'white', etc.)
  let isPlaying = false;
  let timerTimeout = null;       // ID del setTimeout del temporizador
  let timerInterval = null;      // ID del setInterval para mostrar countdown

  // ── Inicializar o retomar el AudioContext ──
  // Los navegadores requieren que el AudioContext se cree tras interacción del usuario
  function getCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = audioCtx.createGain();
      masterGain.connect(audioCtx.destination);
      masterGain.gain.value = 0.5;
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  // ── Detener sonido actual ──
  function stopCurrent() {
    if (currentSource) {
      try { currentSource.stop(); } catch (_) {}
      currentSource.disconnect();
      currentSource = null;
    }
    isPlaying = false;
    currentSound = null;
  }

  // ════════════════════════════════════════════
  // GENERADORES DE SONIDO (Web Audio API pura)
  // ════════════════════════════════════════════

  // Lluvia: ruido blanco filtrado con graves y modulación suave
  function createRain(ctx) {
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < bufferSize; i++) {
        // Ruido de color marrón (más grave que blanco) — ideal para lluvia
        data[i] = (Math.random() * 2 - 1) * 0.8;
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Filtro paso-bajo para atenuar los agudos y dar sensación de lluvia
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 600;
    lowpass.Q.value = 0.5;

    // Un poco de reverb simulado con segundo filtro
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 300;
    bandpass.Q.value = 0.3;

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0.7;

    source.connect(lowpass);
    lowpass.connect(gainNode);
    gainNode.connect(masterGain);

    return source;
  }

  // Ruido blanco puro
  function createWhiteNoise(ctx) {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 0.5;

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0.4;

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(masterGain);

    return source;
  }

  // Sonido de bosque: capas de ruido suave con modulación (pájaros, viento)
  function createForest(ctx) {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Ruido rosa (1/f) — más natural para ambiente exterior
        lastOut = (lastOut + (0.02 * white)) / 1.02;
        data[i] = lastOut * 14;
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const treble = ctx.createBiquadFilter();
    treble.type = 'highshelf';
    treble.frequency.value = 2000;
    treble.gain.value = 3;

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0.6;

    // LFO suave para simular viento
    const lfoNode = ctx.createOscillator();
    lfoNode.type = 'sine';
    lfoNode.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.08;
    lfoNode.connect(lfoGain);
    lfoGain.connect(gainNode.gain);
    lfoNode.start();

    source.connect(treble);
    treble.connect(gainNode);
    gainNode.connect(masterGain);

    return source;
  }

  // Lo-fi: tono cálido con graves suaves y un sutil "vinilo"
  function createLofi(ctx) {
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      // Crackle de vinilo: ruido esporádico y graves suaves
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        // Mezcla de varias frecuencias cálidas
        let sample = Math.sin(2 * Math.PI * 55 * t) * 0.12;   // sub-bass
        sample += Math.sin(2 * Math.PI * 110 * t) * 0.08;     // bass
        sample += Math.sin(2 * Math.PI * 220 * t) * 0.04;     // mid
        // Ruido de vinilo ocasional
        if (Math.random() < 0.0003) sample += (Math.random() - 0.5) * 0.3;
        data[i] = sample;
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 3000;

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0.9;

    source.connect(warmth);
    warmth.connect(gainNode);
    gainNode.connect(masterGain);

    return source;
  }

  // ════════════════════════════════════════════
  // CONTROL DE REPRODUCCIÓN
  // ════════════════════════════════════════════

  const SOUND_CREATORS = {
    rain: createRain,
    white: createWhiteNoise,
    forest: createForest,
    lofi: createLofi
  };

  function play(soundId) {
    const ctx = getCtx();

    // Si ya está sonando este mismo, solo hacer play/pause
    if (currentSound === soundId && isPlaying) {
      pause();
      return;
    }

    // Detener lo que había
    stopCurrent();

    const creator = SOUND_CREATORS[soundId];
    if (!creator) return;

    currentSource = creator(ctx);
    currentSource.start(0);
    currentSound = soundId;
    isPlaying = true;

    updateUI();
  }

  function pause() {
    if (audioCtx) audioCtx.suspend();
    isPlaying = false;
    updateUI();
  }

  function resume() {
    if (audioCtx) audioCtx.resume();
    isPlaying = true;
    updateUI();
  }

  function togglePlayPause() {
    if (isPlaying) pause();
    else resume();
  }

  function setVolume(value) {
    if (masterGain) masterGain.gain.value = value / 100;
  }

  // ── Temporizador de apagado automático ──
  function setTimer(minutes) {
    // Limpiar timers previos
    clearTimeout(timerTimeout);
    clearInterval(timerInterval);

    const displayEl = document.getElementById('timer-display');

    if (!minutes) {
      displayEl.classList.add('hidden');
      return;
    }

    let remaining = minutes * 60;
    displayEl.classList.remove('hidden');

    const updateDisplay = () => {
      const m = Math.floor(remaining / 60).toString().padStart(2, '0');
      const s = (remaining % 60).toString().padStart(2, '0');
      displayEl.textContent = `${m}:${s}`;
    };
    updateDisplay();

    timerInterval = setInterval(() => {
      remaining--;
      updateDisplay();
      if (remaining <= 0) {
        clearInterval(timerInterval);
        displayEl.classList.add('hidden');
        stopCurrent();
        updateUI();
        window.App?.showToast('Sonido apagado ✨');
      }
    }, 1000);
  }

  // ── Actualizar UI según estado del reproductor ──
  function updateUI() {
    const playBtn = document.getElementById('play-pause-btn');
    const playIcon = document.getElementById('play-icon');
    const nowPlaying = document.getElementById('now-playing-label');

    // Tarjetas de sonido
    document.querySelectorAll('.sound-card').forEach(card => {
      const isActive = card.dataset.sound === currentSound;
      card.classList.toggle('active', isActive && isPlaying);
      const playingLabel = card.querySelector('.sound-playing');
      if (playingLabel) playingLabel.classList.toggle('hidden', !(isActive && isPlaying));
    });

    if (!currentSound) {
      playBtn.disabled = true;
      nowPlaying.textContent = 'Ningún sonido seleccionado';
      playIcon.textContent = '▶';
    } else {
      playBtn.disabled = false;
      const label = document.querySelector(`[data-sound="${currentSound}"]`)?.dataset.label || currentSound;
      nowPlaying.textContent = isPlaying ? `🎵 ${label}` : `⏸ ${label} (pausado)`;
      playIcon.textContent = isPlaying ? '⏸' : '▶';
    }
  }

  // ── Inicializar listeners de UI ──
  function init() {
    // Tarjetas de sonido
    document.querySelectorAll('.sound-card').forEach(card => {
      card.addEventListener('click', () => play(card.dataset.sound));
    });

    // Play/Pause
    document.getElementById('play-pause-btn').addEventListener('click', togglePlayPause);

    // Volumen
    document.getElementById('volume-slider').addEventListener('input', (e) => {
      setVolume(parseInt(e.target.value));
    });

    // Temporizador
    document.querySelectorAll('.timer-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        document.querySelectorAll('.timer-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        setTimer(parseInt(this.dataset.minutes));
      });
    });
  }

  return { init, play, pause, resume, togglePlayPause, setVolume, isPlaying: () => isPlaying };
})();
