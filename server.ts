import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API route for AI Watcher theory analysis
app.post('/api/analyze-theory', async (req, res) => {
  try {
    const { movieTitle, currentPlot, alternateProposal, authorName } = req.body;

    if (!movieTitle || !alternateProposal) {
      return res.status(400).json({ error: 'Título de película y propuesta requeridos.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      // Fallback simulated analysis if API key is not configured
      return res.json({
        analysis: `[Análisis de Emergencia de la AVT]: La propuesta para "${movieTitle}" de ${authorName || 'Agente de la AVT'} modifica un punto pivotal. Genera una desviación temporal del 78% con un alto potencial de Ramificación Nexus. El Telar Temporal podría desestabilizarse si no se podan las líneas temporales secundarias. Verdict: ¡Línea Temporal Multiversal Aprobada por los Fans!`,
        divergenceScore: 78,
        stabilityRating: 'Estable con Riesgo de Ramificación',
        canonicalImpact: 'Alto - Altera la Saga del Multiverso',
        watcherQuote: 'He observado incontables realidades, pero esta versión alternativa desafía el destino de la Línea Sagrada.'
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Actúa como "El Observador" (The Watcher) y la AVT (Time Variance Authority) del Universo Cinematográfico de Marvel (MCU).
Un fan y usuario llamado "${authorName || 'Viajero Multiversal'}" ha propuesto una VERSIÓN ALTERNATIVA / CAMBIO ARGUMENTAL para la película o serie "${movieTitle}".

Detalles de la película: ${currentPlot || 'Marvel Cinematic Universe'}
Propuesta de cambio del fan: "${alternateProposal}"

Genera una respuesta en español estructurada en JSON con la siguiente estructura (SÓLO JSON VÁLIDO):
{
  "analysis": "Un párrafo dramático, técnico y apasionante con tono de El Observador de Marvel y la AVT evaluando el impacto de este cambio en el multiverso.",
  "divergenceScore": 85, (número entre 1 y 100 indicando el porcentaje de desviación Nexus),
  "stabilityRating": "Texto corto (ej: 'Estabilidad Nivel 4', 'Línea Sagrada Preservada', 'Colapso Temporal Inminente')",
  "canonicalImpact": "Texto corto sobre el impacto canónico (ej: 'Nivel Cósmico - Altera la fase 5')",
  "watcherQuote": "Una cita memorable y misteriosa de El Observador comentando esta versión alternativa."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const resultText = response.text || '';
    let parsedData;
    try {
      parsedData = JSON.parse(resultText);
    } catch {
      parsedData = {
        analysis: resultText || 'La reescritura ha sido registrada por el Observador en los archivos de la AVT.',
        divergenceScore: 82,
        stabilityRating: 'Ramificación Detectada',
        canonicalImpact: 'Significativo',
        watcherQuote: 'En este universo, las decisiones tomadas resuenan a través de la eternidad.'
      };
    }

    return res.json(parsedData);
  } catch (error: any) {
    console.error('Error analyzing theory:', error);
    return res.status(500).json({
      error: 'Error al consultar al Observador.',
      details: error.message || String(error)
    });
  }
});

// API route for Lore & Comics AI Chatbot
app.post('/api/chat-lore', async (req, res) => {
  try {
    const { message, history, context } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'El mensaje del usuario es requerido.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      // Fallback response if API key is not configured
      return res.json({
        reply: `[Archivos Multiversales de la AVT]: En los cómics de Marvel (Tierra-616), este tipo de acontecimientos suelen involucrar portales temporales o variantes del Multiverso. Respecto a tu consulta: "${message}", en las historietas originales se han explorado versiones similares en eventos como 'Secret Wars' o 'What If...?'. ¡Tu idea encaja genial con el lore de Marvel!`
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    let contextInfo = '';
    if (context) {
      if (context.itemTitle) contextInfo += `\nTítulo de la obra/película/serie en cuestión: "${context.itemTitle}".`;
      if (context.itemType) contextInfo += `\nTipo de contenido: ${context.itemType}.`;
      if (context.theoryContent) contextInfo += `\nContenido de la teoría o final alternativo que está escribiendo el usuario: "${context.theoryContent}".`;
    }

    const systemInstruction = `Eres "El Observador Chatbot & Archivista de Cómics de Marvel".
Tu misión es resolver las dudas de los fans de Marvel sobre si sus teorías o finales alternativos OCURRIERON EN LOS CÓMICS originales (Tierra-616 o sus variantes) o SI PASARÍA/SERÍA POSIBLE EN EL MCU (Línea Sagrada).

Directrices de respuesta:
1. Responde siempre en ESPAÑOL, con tono entusiasta, sabio, de cómic geek y accesible.
2. Si preguntan si algo "pasó en los cómics", responde detallando la historia de los cómics (citas de arcos argumentales, eventos de Marvel como Secret Wars, Civil War, House of M, Infinity Gauntlet, etc.), mencionando diferencias con las películas.
3. Si preguntan si una teoría o final alternativo "pasaría en el MCU", evalúa la probabilidad narrativa y da argumentos basados en la continuidad del MCU y la AVT.
4. Usa viñetas, negritas y emoticonos temáticos (📚, ⚡, 🌌, 👁️) para que el chat sea visualmente atractivo y fácil de leer.
5. Mantén las respuestas claras y con longitud adecuada para un chat (entre 2 y 4 párrafos informativos).

Contexto actual de la pantalla del usuario:${contextInfo || ' (Ningu de momento)'}`;

    // Format chat contents
    const contents: any[] = [];
    if (Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }]
        });
      }
    }
    // Append the current message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    const replyText = response.text || 'He examinado los archivos del Multiverso pero la línea temporal está distorsionada en este momento.';

    return res.json({ reply: replyText });
  } catch (error: any) {
    console.error('Error in chat-lore API:', error);
    return res.status(500).json({
      error: 'Error al consultar la base de datos de cómics de Marvel.',
      details: error.message || String(error)
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Nexus Theories] Servidor ejecutándose en http://0.0.0.0:${PORT}`);
  });
}

startServer();
