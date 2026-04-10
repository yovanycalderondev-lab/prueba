/* ═══════════════════════════════════════════════════════════════
   app.js — Orquestador principal de la aplicación
   Maneja: estado global, navegación, onboarding, tema, ajustes
═══════════════════════════════════════════════════════════════ */

// ── Estado global de la aplicación ──
// Accesible por todos los módulos como window.AppState
window.AppState = {
  userName:    '',
  aiName:      'Luna',
  personality: 'tranquila',
  theme:       'light'
};

// ── Frases calmantes aleatorias ──
const CALM_PHRASES = [
  "Cada momento que respiras es un nuevo comienzo.",
  "No tienes que tenerlo todo resuelto hoy.",
  "Está bien no estar bien a veces.",
  "Tu presencia en este mundo importa.",
  "Un paso pequeño también es avanzar.",
  "La calma no está lejos, está en ti.",
  "Mereces el mismo cuidado que das a otros.",
  "El descanso también es productivo.",
  "No eres tus pensamientos. Tú los observas.",
  "Hay fuerza en pedir ayuda.",
  "Este momento difícil también va a pasar.",
  "Respira. Ya estás haciendo lo suficiente.",
  "Tu historia no ha terminado todavía.",
  "Hoy puedes ser gentil contigo mismo/a.",
  "Las emociones son temporales, tú eres permanente.",
];

// ── Obtener frase aleatoria ──
function getRandomPhrase() {
  return CALM_PHRASES[Math.floor(Math.random() * CALM_PHRASES.length)];
}

// ── Mostrar toast de notificación ──
function showToast(message, duration = 2500) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

// ── Cambiar panel activo ──
function navigateTo(panelId) {
  // Desactivar todos los paneles y nav items
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  // Activar el panel y el nav item correspondientes
  const panel = document.getElementById(`panel-${panelId}`);
  const navItem = document.querySelector(`[data-panel="${panelId}"]`);
  if (panel) panel.classList.add('active');
  if (navItem) navItem.classList.add('active');

  // En móvil, cerrar el sidebar al navegar
  closeSidebar();
}

// ── Sidebar ──
function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebar-overlay').classList.add('show');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('show');
}

// ── Aplicar tema ──
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  window.AppState.theme = theme;
  localStorage.setItem('refugio_theme', theme);

  const themeIcon = document.getElementById('theme-icon');
  const themeToggleText = document.querySelector('.theme-toggle');
  const darkToggle = document.getElementById('dark-mode-toggle');

  if (theme === 'dark') {
    if (themeIcon) themeIcon.textContent = '☀️';
    if (themeToggleText) themeToggleText.innerHTML = '<span id="theme-icon">☀️</span> Modo claro';
    if (darkToggle) darkToggle.checked = true;
  } else {
    if (themeIcon) themeIcon.textContent = '🌙';
    if (themeToggleText) themeToggleText.innerHTML = '<span id="theme-icon">🌙</span> Modo oscuro';
    if (darkToggle) darkToggle.checked = false;
  }
}

// ── Guardar y aplicar configuración de usuario ──
function applyUserSettings(settings) {
  window.AppState.userName    = settings.userName    || '';
  window.AppState.aiName      = settings.aiName      || 'Luna';
  window.AppState.personality = settings.personality || 'tranquila';

  // Actualizar UI
  document.getElementById('ai-display-name').textContent = window.AppState.aiName;

  // Persistir en localStorage
  localStorage.setItem('refugio_settings', JSON.stringify({
    userName:    window.AppState.userName,
    aiName:      window.AppState.aiName,
    personality: window.AppState.personality
  }));
}

// ── Cargar configuración guardada ──
function loadSavedSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('refugio_settings') || 'null');
    if (saved) {
      applyUserSettings(saved);
      return true; // Ya tiene configuración guardada
    }
  } catch (_) {}
  return false;
}

// ══ ONBOARDING ══
function initOnboarding() {
  let selectedPersonality = 'tranquila';

  // Selección de personalidad
  document.querySelectorAll('#onboarding .personality-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('#onboarding .personality-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      selectedPersonality = this.dataset.value;
    });
  });

  // Botón "Entrar"
  document.getElementById('start-btn').addEventListener('click', () => {
    const userName = document.getElementById('user-name-input').value.trim();
    const aiName   = document.getElementById('ai-name-input').value.trim() || 'Luna';

    applyUserSettings({ userName, aiName, personality: selectedPersonality });

    // Ocultar onboarding, mostrar app
    document.getElementById('onboarding').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');

    // Inicializar módulos
    initApp();
  });

  // Allow Enter key on inputs
  ['user-name-input', 'ai-name-input'].forEach(id => {
    document.getElementById(id)?.addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('start-btn').click();
    });
  });
}

// ══ INICIALIZAR APP PRINCIPAL ══
function initApp() {
  // Inicializar módulos
  Audio.init();
  Breathe.init();
  Diary.init();
  Chat.init();

  // Actualizar frase calmante en sidebar
  const quoteEl = document.getElementById('calm-quote');
  if (quoteEl) quoteEl.querySelector('p').textContent = `"${getRandomPhrase()}"`;

  // ── Navegación del sidebar ──
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => navigateTo(item.dataset.panel));
  });

  // ── Menú hamburguesa ──
  document.getElementById('menu-btn').addEventListener('click', openSidebar);
  document.getElementById('sidebar-close').addEventListener('click', closeSidebar);
  document.getElementById('sidebar-overlay').addEventListener('click', closeSidebar);

  // ── Tema ──
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const isDark = window.AppState.theme === 'dark';
    applyTheme(isDark ? 'light' : 'dark');
  });

  document.getElementById('dark-mode-toggle').addEventListener('change', function() {
    applyTheme(this.checked ? 'dark' : 'light');
  });

  // ── Botón de frase calmante (topbar) ──
  document.getElementById('quotes-btn').addEventListener('click', () => {
    const modal = document.getElementById('quote-modal');
    document.getElementById('quote-modal-text').textContent = `"${getRandomPhrase()}"`;
    modal.classList.add('show');
  });

  document.getElementById('quote-close').addEventListener('click', () => {
    document.getElementById('quote-modal').classList.remove('show');
  });

  // Cerrar modal al hacer clic fuera
  document.getElementById('quote-modal').addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('show');
  });

  // ── Ajustes: cargar valores actuales ──
  document.getElementById('settings-ai-name').value   = window.AppState.aiName;
  document.getElementById('settings-user-name').value = window.AppState.userName;

  // Marcar personalidad activa en ajustes
  document.querySelectorAll('#panel-settings .personality-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.value === window.AppState.personality);
    btn.addEventListener('click', function() {
      document.querySelectorAll('#panel-settings .personality-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // ── Guardar ajustes ──
  document.getElementById('settings-save').addEventListener('click', () => {
    const aiName   = document.getElementById('settings-ai-name').value.trim() || 'Luna';
    const userName = document.getElementById('settings-user-name').value.trim();
    const personality = document.querySelector('#panel-settings .personality-btn.active')?.dataset.value || 'tranquila';

    applyUserSettings({ userName, aiName, personality });
    showToast('Cambios guardados ✨');
  });

  // ── Limpiar conversación ──
  document.getElementById('clear-session').addEventListener('click', () => {
    if (confirm('¿Quieres limpiar la conversación? No se podrá recuperar.')) {
      Chat.clearConversation();
      navigateTo('chat');
      showToast('Conversación limpiada 🌿');
    }
  });

  // ── Cargar tema guardado ──
  const savedTheme = localStorage.getItem('refugio_theme') || 'light';
  applyTheme(savedTheme);

  // ── Auto-detectar preferencia de sistema ──
  if (!localStorage.getItem('refugio_theme')) {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) applyTheme('dark');
  }
}

// ══ PUNTO DE ENTRADA ══
window.App = { showToast };

document.addEventListener('DOMContentLoaded', () => {
  // Intentar cargar configuración guardada
  const hasSettings = loadSavedSettings();

  if (hasSettings) {
    // Usuario ya configurado → ir directo a la app
    document.getElementById('onboarding').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    initApp();
  } else {
    // Primera vez → mostrar onboarding
    initOnboarding();
  }
});
