/* ═══════════════════════════════════════════════════════════════
   diary.js — Módulo de diario personal
   Guarda entradas en localStorage (solo en el navegador del usuario)
   Formato: fecha + texto libre
═══════════════════════════════════════════════════════════════ */

const Diary = (() => {
  const STORAGE_KEY = 'refugio_diary';

  // ── Leer entradas guardadas ──
  function getEntries() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (_) {
      return [];
    }
  }

  // ── Guardar entradas ──
  function saveEntries(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  // ── Formatear fecha amigable ──
  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('es-ES', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  // ── Renderizar la lista de entradas ──
  function renderEntries() {
    const container = document.getElementById('diary-entries');
    const entries = getEntries();

    if (!entries.length) {
      container.innerHTML = '<p class="diary-empty">Todavía no hay entradas. ¿Qué hay en tu mente hoy?</p>';
      return;
    }

    container.innerHTML = entries
      .slice()                  // copia para no mutar
      .reverse()                // más recientes primero
      .map(entry => `
        <div class="diary-entry">
          <div class="diary-entry-date">${formatDate(entry.date)}</div>
          <div class="diary-entry-text">${escapeHtml(entry.text)}</div>
        </div>
      `).join('');
  }

  // ── Escapar HTML para evitar XSS ──
  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ── Guardar una nueva entrada ──
  function saveEntry() {
    const input = document.getElementById('diary-input');
    const text = input.value.trim();

    if (!text) {
      window.App?.showToast('Escribe algo primero 💬');
      return;
    }

    const entries = getEntries();
    entries.push({ date: new Date().toISOString(), text });
    saveEntries(entries);

    input.value = '';
    document.getElementById('diary-chars').textContent = '0 / 2000';
    renderEntries();
    window.App?.showToast('Entrada guardada 🌿');
  }

  // ── Inicializar ──
  function init() {
    // Mostrar fecha actual en el composer
    const dateEl = document.getElementById('diary-date');
    dateEl.textContent = new Date().toLocaleDateString('es-ES', {
      weekday: 'long', day: 'numeric', month: 'long'
    });

    // Botón guardar
    document.getElementById('diary-save').addEventListener('click', saveEntry);

    // Contador de caracteres
    document.getElementById('diary-input').addEventListener('input', function() {
      document.getElementById('diary-chars').textContent = `${this.value.length} / 2000`;
    });

    // Cargar entradas existentes
    renderEntries();
  }

  return { init, renderEntries };
})();
