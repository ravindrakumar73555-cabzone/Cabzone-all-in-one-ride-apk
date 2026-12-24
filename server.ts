import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '16kb' }));

// Allowlisted ElevenLabs female human voices for Cabzone Saarthi (Hindi multilingual)
const ALLOWED_VOICES: Record<string, string> = {
  saarthi: 'EXAVITQu4vr4xnSDxMaL', // Sarah - warm, natural female tone (multilingual v2)
  aria: '9BWtsMINqrJLrRacOk9x',    // Aria - expressive conversational female voice
};

// Lightweight in-memory rate limiter (30 requests / minute per IP)
const ttsRateLimit = new Map<string, { count: number; resetAt: number }>();

function checkTtsRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ttsRateLimit.get(ip);
  if (!entry || now > entry.resetAt) {
    ttsRateLimit.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 30) {
    return false;
  }
  entry.count += 1;
  return true;
}

// Health check endpoint for Cloud Run
app.get('/healthz', (_req, res) => {
  res.status(200).send('OK');
});

// Secure server-side ElevenLabs TTS proxy (API key never leaves server)
app.post('/api/tts', async (req, res) => {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) {
    return res.status(503).json({
      fallback: true,
      error: 'ElevenLabs API key not configured on server',
    });
  }

  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkTtsRateLimit(clientIp)) {
    return res.status(429).json({ error: 'Too many voice requests. Please try again shortly.' });
  }

  const rawText = req.body?.text;
  if (typeof rawText !== 'string') {
    return res.status(400).json({ error: 'Valid text string is required' });
  }

  const text = rawText.trim();
  if (!text || text.length > 400) {
    return res.status(400).json({ error: 'Text must be between 1 and 400 characters' });
  }

  const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'saarthi';
  const voiceId = ALLOWED_VOICES[requestedVoice] || ALLOWED_VOICES.saarthi;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);

    const upstream = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.48,
            similarity_boost: 0.78,
            style: 0.35,
            use_speaker_boost: true,
          },
        }),
        signal: controller.signal,
      }
    );

    clearTimeout(timeout);

    if (!upstream.ok) {
      return res.status(502).json({
        fallback: true,
        error: 'Voice synthesis service unavailable',
      });
    }

    const audioBuffer = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(audioBuffer);
  } catch {
    return res.status(502).json({
      fallback: true,
      error: 'Voice synthesis request failed',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const PORT = Number(process.env.PORT) || (isProd ? 8080 : 3000);
  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Cabzone server listening on port ${PORT}`);
  });
}

startServer();
