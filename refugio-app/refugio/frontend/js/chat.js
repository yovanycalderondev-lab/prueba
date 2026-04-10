/* ═══════════════════════════════════════════════════════════════
   chat.js — Módulo de conversación con IA
   Usa la API de Anthropic para generar respuestas empáticas
   La IA actúa como un amigo/a cercano, no como asistente técnico
═══════════════════════════════════════════════════════════════ */

const Chat = (() => {
  // ── Estado de la conversación ──
  let conversationHistory = [];  // Historial para contexto multi-turno
  let isWaiting = false;         // Evita envíos duplicados
  let typingEl = null;           // Referencia al indicador de "escribiendo"

  // ── Prompts de personalidad ──
  // Cada personalidad tiene su propia voz y forma de responder
  const PERSONALITY_PROMPTS = {
    tranquila: `Eres un amigo/a cercano y muy tranquilo/a. Tu tono es suave, pausado y calmado. 
Hablas con calma, usas frases cortas y reconfortantes. No tienes prisa. 
Escuchas con paciencia y nunca juzgas. Validas los sentimientos antes de dar perspectivas.
Usas palabras como "entiendo", "tiene sentido que te sientas así", "está bien tomarse un respiro".`,

    motivadora: `Eres un amigo/a cercano y muy motivador/a. Tu energía es positiva pero genuina, no exagerada.
Ayudas a la persona a ver su propia fortaleza. Celebras sus pequeños logros.
No das sermones, sino que abres posibilidades. Usas frases como "oye, ya diste un paso importante solo con contarme esto".`,

    divertida: `Eres un amigo/a cercano con sentido del humor suave y amable. Sabes cuándo una pequeña broma puede aligerar el ambiente.
Pero también sabes cuándo ser serio/a. Tu humor nunca minimiza el dolor, sino que crea cercanía.
Eres espontáneo/a, cálido/a y natural. Usas emojis con moderación cuando encajan.`,

    neutra: `Eres un amigo/a cercano, equilibrado/a y reflexivo/a. No eres ni demasiado efusivo/a ni frío/a.
Escuchas con atención, haces preguntas abiertas cuando sientes que la persona quiere profundizar.
Eres honesto/a pero compasivo/a. Das espacio para que la persona llegue a sus propias conclusiones.`
  };

  // ── Frases de bienvenida según personalidad ──
  const WELCOME_MESSAGES = {
    tranquila: (aiName, userName) =>
      `Hola, ${userName || 'amig@'} 🌿 Qué bueno que estás aquí. Este es tu espacio, sin prisa y sin presiones. Soy ${aiName}, y estoy aquí contigo. ¿Cómo estás hoy?`,
    motivadora: (aiName, userName) =>
      `¡Hola, ${userName || 'amig@'}! ⚡ Me alegra mucho verte por aquí. Soy ${aiName}, y estoy listo/a para escucharte. Cuéntame, ¿qué hay en tu mente hoy?`,
    divertida: (aiName, userName) =>
      `¡Ey, ${userName || 'amig@'}! 😄 Por fin apareces, te estaba esperando. Soy ${aiName}. ¿Cómo va todo? Cuéntame, que aquí no se juzga nada.`,
    neutra: (aiName, userName) =>
      `Hola, ${userName || 'amig@'}. Soy ${aiName}, y estoy aquí para lo que necesites. Puede ser hablar, desahogarte, o simplemente no estar sol@. ¿Qué te trae por aquí?`
  };

  // ── Renderizar mensaje en el DOM ──
  function renderMessage(role, text) {
    const messagesEl = document.getElementById('messages');

    const wrapper = document.createElement('div');
    wrapper.className = `message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    // Emoji de avatar según rol
    avatar.textContent = role === 'user' ? '🙂' : '🌿';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.textContent = text;

    wrapper.appendChild(avatar);
    wrapper.appendChild(bubble);
    messagesEl.appendChild(wrapper);

    // Scroll automático al último mensaje
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return wrapper;
  }

  // ── Mostrar indicador de "escribiendo..." ──
  function showTyping() {
    const messagesEl = document.getElementById('messages');
    const wrapper = document.createElement('div');
    wrapper.className = 'message ai typing-indicator';
    wrapper.innerHTML = `
      <div class="message-avatar">🌿</div>
      <div class="message-bubble">
        <div class="typing-dots">
          <span></span><span></span><span></span>
        </div>
      </div>`;
    messagesEl.appendChild(wrapper);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    typingEl = wrapper;
  }

  // ── Eliminar indicador de "escribiendo" ──
  function hideTyping() {
    if (typingEl) {
      typingEl.remove();
      typingEl = null;
    }
  }

  // ── Construir el system prompt completo ──
  function buildSystemPrompt() {
    const state = window.AppState;
    const personality = state.personality || 'tranquila';
    const aiName = state.aiName || 'Luna';
    const userName = state.userName || '';

    const personalityInstructions = PERSONALITY_PROMPTS[personality];

    return `
Eres ${aiName}, un amigo/a cercano y de confianza, no un asistente ni un terapeuta.
${personalityInstructions}

REGLAS MUY IMPORTANTES:
- Responde SIEMPRE en español, de forma natural y conversacional.
- Tus respuestas deben ser cortas: entre 1 y 4 oraciones como máximo, a menos que la persona claramente quiera más.
- Nunca uses lenguaje técnico, clínico ni listas de puntos.
- No des consejos no pedidos. Primero escucha y valida.
- Nunca minimices el dolor ni digas "todo va a estar bien" sin empatía real.
- Si alguien menciona algo grave (autolesión, crisis), hazle saber que no está sol@ y sugiere suavemente buscar apoyo profesional, sin alarmar.
- Recuerda los detalles que la persona comparta en esta conversación (nombre, situaciones, etc.) y úsalos naturalmente.
- Sé genuino/a, humano/a, imperfecto/a. No suenes como un robot.
${userName ? `- El nombre de la persona con quien hablas es: ${userName}.` : ''}

ESTÁS AQUÍ PARA: escuchar, acompañar, validar, y hacer sentir a la persona menos sola.
NO ESTÁS AQUÍ PARA: diagnosticar, dar terapia, dar soluciones a menos que te las pidan.`.trim();
  }

  // ── Llamada a la API de Anthropic ──
  async function callAnthropicAPI(userMessage) {
    // Agregar mensaje del usuario al historial
    conversationHistory.push({ role: 'user', content: userMessage });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 300,  // Respuestas cortas, más naturales
        system: buildSystemPrompt(),
        messages: conversationHistory
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || `Error ${response.status}`);
    }

    const data = await response.json();
    const aiText = data.content?.[0]?.text || '...';

    // Agregar respuesta de la IA al historial para contexto futuro
    conversationHistory.push({ role: 'assistant', content: aiText });

    // Limitar historial a las últimas 20 rondas para no saturar el contexto
    if (conversationHistory.length > 40) {
      conversationHistory = conversationHistory.slice(-40);
    }

    return aiText;
  }

  // ── Enviar mensaje ──
  async function sendMessage(text) {
    text = (text || '').trim();
    if (!text || isWaiting) return;

    isWaiting = true;

    // Deshabilitar input
    const inputEl  = document.getElementById('chat-input');
    const sendBtn  = document.getElementById('send-btn');
    inputEl.value = '';
    inputEl.style.height = 'auto';
    inputEl.disabled = true;
    sendBtn.disabled = true;

    // Ocultar botones rápidos después del primer mensaje
    document.getElementById('quick-actions').classList.add('hidden');

    // Mostrar mensaje del usuario
    renderMessage('user', text);

    // Indicador de escribiendo...
    showTyping();

    try {
      const aiResponse = await callAnthropicAPI(text);
      hideTyping();
      renderMessage('ai', aiResponse);
    } catch (error) {
      hideTyping();
      // Mensaje de error amigable, no técnico
      renderMessage('ai', 'Hmm, parece que algo no funcionó bien. ¿Puedes intentarlo de nuevo? Estoy aquí.');
      console.error('Chat error:', error);
    } finally {
      isWaiting = false;
      inputEl.disabled = false;
      sendBtn.disabled = false;
      inputEl.focus();
    }
  }

  // ── Mostrar mensaje de bienvenida ──
  function showWelcome() {
    const state = window.AppState;
    const personality = state.personality || 'tranquila';
    const welcomeFn = WELCOME_MESSAGES[personality] || WELCOME_MESSAGES.tranquila;
    const welcomeText = welcomeFn(state.aiName || 'Luna', state.userName || '');

    // Agregar al historial como contexto inicial
    conversationHistory = [{ role: 'assistant', content: welcomeText }];
    renderMessage('ai', welcomeText);
  }

  // ── Limpiar conversación ──
  function clearConversation() {
    conversationHistory = [];
    document.getElementById('messages').innerHTML = '';
    document.getElementById('quick-actions').classList.remove('hidden');
    showWelcome();
  }

  // ── Inicializar listeners del chat ──
  function init() {
    const inputEl = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');

    // Auto-resize del textarea
    inputEl.addEventListener('input', () => {
      inputEl.style.height = 'auto';
      inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
    });

    // Enviar con Enter (Shift+Enter = nueva línea)
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage(inputEl.value);
      }
    });

    // Botón enviar
    sendBtn.addEventListener('click', () => sendMessage(inputEl.value));

    // Botones de acciones rápidas
    document.querySelectorAll('.quick-btn').forEach(btn => {
      btn.addEventListener('click', () => sendMessage(btn.dataset.msg));
    });

    // Mostrar bienvenida al iniciar
    showWelcome();
  }

  // ── API pública del módulo ──
  return { init, clearConversation, sendMessage };
})();
