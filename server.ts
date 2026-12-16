import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

app.post('/api/ask', async (req, res) => {
  const { question, lang, complaints } = req.body ?? {};
  if (!question || typeof question !== 'string') {
    res.status(400).json({ error: 'Question is required.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    // Gracefully signal client to use built-in heuristic engine when no API key is configured
    res.json({ fallback: true, mode: 'heuristic' });
    return;
  }

  try {
    const compactContext = Array.isArray(complaints)
      ? complaints
          .slice(0, 20)
          .map(
            (c: { id: string; product: string; severity: string; themeId: string; quote: string; financialImpactUsd: number }) =>
              `[${c.id}] (${c.product} | ${c.severity} | ${c.themeId} | $${c.financialImpactUsd}): "${c.quote}"`
          )
          .join('\n')
      : '';

    const targetLanguage = lang === 'ka' ? 'Georgian (ქართული)' : 'English';

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction:
        `You are CivicRadar's senior consumer financial complaint analyst. ` +
        `Answer concisely in ${targetLanguage} based strictly on the provided CFPB-inspired sample narratives. ` +
        `Never translate customer quotes—cite 1 to 3 relevant complaint IDs so the UI can display their verbatim English quotes.`,
      input: `Question: ${question}\n\nComplaints:\n${compactContext}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: {
              type: 'string',
              description: `Clear, insightful synthesis written in ${targetLanguage}.`,
            },
            citedComplaintIds: {
              type: 'array',
              items: { type: 'string' },
              description: 'Up to 3 complaint IDs such as CFPB-101.',
            },
          },
          required: ['answer', 'citedComplaintIds'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.json({ fallback: true, mode: 'heuristic' });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json({
      fallback: false,
      mode: 'gemini',
      answer: parsed.answer,
      citedComplaintIds: Array.isArray(parsed.citedComplaintIds) ? parsed.citedComplaintIds : [],
    });
  } catch (err) {
    console.error('Gemini /api/ask fallback:', err);
    res.json({ fallback: true, mode: 'heuristic' });
  }
});

app.post('/api/analyze', async (req, res) => {
  const { narrative, product } = req.body ?? {};
  if (!narrative || typeof narrative !== 'string') {
    res.status(400).json({ error: 'Narrative is required.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.json({ fallback: true, mode: 'heuristic' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction:
        'Classify the consumer financial complaint into one of the 5 themeIds: hidden-fees, dispute-delays, p2p-fraud, credit-reporting, loan-servicing. Provide concise bilingual English and Georgian title and summary.',
      input: `Product: ${product || 'Financial Product'}\nNarrative: ${narrative}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            themeId: {
              type: 'string',
              enum: ['hidden-fees', 'dispute-delays', 'p2p-fraud', 'credit-reporting', 'loan-servicing'],
            },
            severity: {
              type: 'string',
              enum: ['critical', 'high', 'medium', 'low'],
            },
            titleEn: { type: 'string' },
            titleKa: { type: 'string' },
            summaryEn: { type: 'string' },
            summaryKa: { type: 'string' },
            confidence: { type: 'number' },
          },
          required: ['themeId', 'severity', 'titleEn', 'titleKa', 'summaryEn', 'summaryKa', 'confidence'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.json({ fallback: true, mode: 'heuristic' });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json({
      fallback: false,
      mode: 'gemini',
      themeId: parsed.themeId,
      severity: parsed.severity,
      title: { en: parsed.titleEn, ka: parsed.titleKa },
      summary: { en: parsed.summaryEn, ka: parsed.summaryKa },
      confidence: parsed.confidence,
    });
  } catch (err) {
    console.error('Gemini /api/analyze fallback:', err);
    res.json({ fallback: true, mode: 'heuristic' });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`CivicRadar server running on http://0.0.0.0:${port}`);
  });
}

startServer();
