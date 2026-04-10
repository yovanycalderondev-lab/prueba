// ══════════════════════════════════════════
// Refugio — Backend (Node.js / Express)
// Proxy seguro para la API de Anthropic
// La API key nunca se expone al frontend
// ══════════════════════════════════════════

require('dotenv').config()
const express   = require('express')
const cors      = require('cors')
const path      = require('path')
const Anthropic = require('@anthropic-ai/sdk')

const app  = express()
const PORT = process.env.PORT || 3000

// ── Middlewares ──
app.use(cors())
app.use(express.json({ limit: '10kb' }))
app.use(express.static(path.join(__dirname, '../frontend')))

// ── Cliente de Anthropic ──
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// ── Endpoint principal: proxy hacia Anthropic ──
app.post('/api/chat', async (req, res) => {
  const { messages, systemPrompt, maxTokens = 300 } = req.body

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages es requerido y debe ser un array' })
  }

  try {
    const response = await anthropic.messages.create({
      model:      'claude-sonnet-4-20250514',
      max_tokens: Math.min(maxTokens, 500),
      system:     systemPrompt || '',
      messages
    })

    const text = response.content?.[0]?.text || ''
    res.json({ text })

  } catch (err) {
    console.error('[API Error]', err.status, err.message)
    const status  = err.status || 500
    const message = err.status === 429 ? 'Demasiadas solicitudes, intenta en un momento'
                  : err.status === 401 ? 'Error de configuración del servidor'
                  : 'Error del servidor'
    res.status(status).json({ error: message })
  }
})

// ── Health check ──
app.get('/api/health', (_, res) => {
  res.json({ status: 'ok', version: '1.0.0' })
})

// ── SPA catch-all ──
app.get('*', (_, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'))
})

app.listen(PORT, () => {
  console.log(`\n🌿 Refugio corriendo en http://localhost:${PORT}\n`)
})
