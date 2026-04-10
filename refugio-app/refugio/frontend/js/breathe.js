/* ═══════════════════════════════════════════════════════════════
   breathe.js — Ejercicio de respiración guiada 4-4-6
   Técnica: Inhala 4s → Mantén 4s → Exhala 6s
   Animación del círculo que expande/contrae
═══════════════════════════════════════════════════════════════ */

const Breathe = (() => {
  const TOTAL_CYCLES = 5;          // Ciclos por sesión
  const PHASES = [
    { label: 'Inhala',   duration: 4000, class: 'inhale'  },
    { label: 'Mantén',   duration: 4000, class: 'hold'    },
    { label: 'Exhala',   duration: 6000, class: 'exhale'  },
  ];

  let running = false;
  let currentCycle = 0;
  let phaseTimeout = null;

  const circleEl  = () => document.getElementById('breathe-circle');
  const textEl    = () => document.getElementById('breathe-text');
  const countEl   = () => document.getElementById('breathe-count');
  const startBtn  = () => document.getElementById('breathe-start');
  const stopBtn   = () => document.getElementById('breathe-stop');

  // ── Ejecutar una fase ──
  function runPhase(phaseIndex, cycle) {
    if (!running) return;

    const phase = PHASES[phaseIndex];
    const circle = circleEl();
    const text   = textEl();

    // Actualizar clase de animación
    circle.className = 'breathe-circle ' + phase.class;
    text.textContent = phase.label;

    const nextPhaseIndex = (phaseIndex + 1) % PHASES.length;
    const isLastPhase = phaseIndex === PHASES.length - 1;

    phaseTimeout = setTimeout(() => {
      if (!running) return;

      // Si terminamos un ciclo completo
      if (isLastPhase) {
        currentCycle++;
        countEl().textContent = `Ciclo ${currentCycle} / ${TOTAL_CYCLES}`;

        if (currentCycle >= TOTAL_CYCLES) {
          // Sesión completada
          finish();
          return;
        }
      }

      runPhase(nextPhaseIndex, cycle + (isLastPhase ? 1 : 0));
    }, phase.duration);
  }

  // ── Iniciar ejercicio ──
  function start() {
    if (running) return;
    running = true;
    currentCycle = 0;

    countEl().textContent = `Ciclo 0 / ${TOTAL_CYCLES}`;
    startBtn().classList.add('hidden');
    stopBtn().classList.remove('hidden');

    runPhase(0, 0);
  }

  // ── Pausar / detener ──
  function stop() {
    running = false;
    clearTimeout(phaseTimeout);

    const circle = circleEl();
    circle.className = 'breathe-circle';
    textEl().textContent = 'Inhala';
    countEl().textContent = `Ciclo ${currentCycle} / ${TOTAL_CYCLES}`;

    startBtn().textContent = 'Continuar';
    startBtn().classList.remove('hidden');
    stopBtn().classList.add('hidden');
  }

  // ── Finalizar sesión completa ──
  function finish() {
    running = false;
    clearTimeout(phaseTimeout);

    const circle = circleEl();
    circle.className = 'breathe-circle';
    textEl().textContent = '🌿';
    countEl().textContent = '¡Sesión completada!';

    startBtn().textContent = 'Repetir';
    startBtn().classList.remove('hidden');
    stopBtn().classList.add('hidden');

    // Toast de felicitación
    window.App?.showToast('¡Muy bien! Terminaste tu sesión de respiración 🌿');
  }

  // ── Inicializar listeners ──
  function init() {
    startBtn().addEventListener('click', start);
    stopBtn().addEventListener('click', stop);
  }

  return { init };
})();
