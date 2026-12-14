import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const port = Number(process.env.PORT) || 3000;
const distDir = path.resolve(__dirname, 'dist');

// Dedicated module-scope TTS client using v1beta as required by Gemini 3.8 TTS
const ttsAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const ttsCache = new Map<string, string>();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/healthz', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const sceneId = typeof req.body?.sceneId === 'string' ? req.body.sceneId : '';

    if (!rawText || rawText.length > 1500) {
      res.status(400).json({ error: 'Өгүүлбэр буруу эсвэл хэт урт байна.' });
      return;
    }

    if (!ttsAi) {
      res.status(503).json({ error: 'TTS үйлчилгээний түлхүүр тохируулагдаагүй байна.' });
      return;
    }

    const cacheKey = `${sceneId}:${rawText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.status(200).json({ audioBase64: cached, mimeType: 'audio/wav' });
      return;
    }

    try {
      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: rawText,
                speechMetadata: {
                  style:
                    'Calm, authoritative, warm Mongolian scientific documentary narrator speaking clearly in Mongolian',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Charon' },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'Аудио үүсгэж чадсангүй.' });
        return;
      }

      ttsCache.set(cacheKey, base64Audio);
      res.status(200).json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err) {
      console.error('TTS generation error:', err);
      res.status(500).json({ error: 'Өгүүлэгчийн дуу үүсгэхэд алдаа гарлаа.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { index: 'index.html' }));
    }
    app.use((_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
        return;
      }
      res.status(200).send('OK');
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
