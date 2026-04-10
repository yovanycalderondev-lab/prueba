# 🌿 Refugio — Tu espacio seguro digital

Un refugio digital de bienestar emocional para jóvenes. Diseñado para transmitir calma, 
acompañamiento y confianza desde el primer momento.

---

## ✨ Funcionalidades

- **Chat con IA empática** — Conversa con un amigo/a virtual personalizado
- **Personalización** — Elige el nombre y personalidad de tu IA
- **Sonidos ambientales** — Lluvia, ruido blanco, bosque y lo-fi (generados en tiempo real)
- **Respiración guiada** — Técnica 4-4-6 con animación
- **Diario personal** — Escribe tus pensamientos (se guarda localmente)
- **Modo oscuro** — Colores cálidos para la noche
- **Diseño responsive** — Funciona perfecto en móvil y escritorio

---

## 🚀 Cómo ejecutar

### Requisitos previos
- [Node.js](https://nodejs.org/) v18 o superior
- Una API key de [Anthropic Console](https://console.anthropic.com)

### Pasos

```bash
# 1. Clonar o descomprimir el proyecto
cd refugio

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env y añadir tu ANTHROPIC_API_KEY

# 4. Iniciar el servidor
npm start

# Para desarrollo con auto-reload:
npm run dev
```

5. Abrir en el navegador: **http://localhost:3000**

---

## 📁 Estructura del proyecto

```
refugio/
├── frontend/
│   ├── index.html          # Estructura HTML principal
│   ├── css/
│   │   └── main.css        # Sistema de diseño completo
│   └── js/
│       ├── app.js          # Orquestador: estado, navegación, ajustes
│       ├── chat.js         # Módulo de conversación con IA
│       ├── audio.js        # Sonidos ambientales (Web Audio API)
│       ├── breathe.js      # Ejercicio de respiración guiada
│       └── diary.js        # Diario personal (localStorage)
├── backend/
│   └── server.js           # Servidor Express + proxy Anthropic
├── package.json
├── .env.example
└── README.md
```

---

## 🎨 Sistema de diseño

### Paleta de colores
| Nombre     | Claro       | Oscuro       |
|------------|-------------|--------------|
| Base       | `#FFF8E7`   | `#2A2218`    |
| Surface    | `#FFFDF6`   | `#302820`    |
| Acento     | `#FADADD`   | `#7A4D52`    |
| Verde      | `#B5D5B7`   | `#3D6040`    |
| Primario   | `#C4A882`   | `#C4A882`    |

### Tipografías
- **Playfair Display** — Titulares y elementos de énfasis
- **DM Sans** — Cuerpo, UI y conversación

---

## 🧠 Cómo funciona la IA

La IA usa el modelo **claude-sonnet-4** con un system prompt especializado que:

1. **Adapta la personalidad** según la elección del usuario (tranquila / motivadora / divertida / neutra)
2. **Recuerda el contexto** de la conversación (multi-turn, hasta 20 rondas)
3. **Responde con brevedad** (máximo 300 tokens) para sentirse natural
4. **Nunca juzga** y valida siempre antes de dar perspectivas

---

## 🔐 Seguridad

- La API key **NUNCA se expone al frontend**
- Todas las llamadas a Anthropic pasan por el backend
- El diario se guarda **solo en el navegador local** del usuario
- No se recopilan ni envían datos personales a ningún servidor externo

---

## 🌱 Próximas mejoras posibles

- [ ] Autenticación de usuarios
- [ ] Sincronización del diario en la nube (opcional)
- [ ] Más ejercicios de bienestar (meditación guiada, journaling con prompts)
- [ ] Notificaciones de "check-in" diario
- [ ] Exportar entradas del diario como PDF
- [ ] Soporte multiidioma

---

## 📄 Licencia

MIT — Libre para usar, modificar y compartir.

---

*Refugio fue creado con la intención de acompañar, no de reemplazar el apoyo humano. Si alguien está pasando por una crisis, lo más importante es buscar apoyo profesional.*
