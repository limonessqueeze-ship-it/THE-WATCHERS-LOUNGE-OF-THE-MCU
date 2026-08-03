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

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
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
