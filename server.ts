import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

interface GuideHistoryEntry {
  role: 'guide' | 'traveler';
  text: string;
}

interface GuidePlaceSummary {
  id: string;
  name: string;
  kind: string;
  short: string;
  hasCoordinates: boolean;
}

interface GuidePhraseSummary {
  id: string;
  category: string;
  english: string;
  uzbek: string;
  russian: string;
  isSaved?: boolean;
}

interface GuideRequestBody {
  message?: unknown;
  language?: unknown;
  history?: unknown;
  places?: unknown;
  phrases?: unknown;
  savedIds?: unknown;
  visitedIds?: unknown;
}

const GUIDE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: 'Natural, helpful conversational answer in the same language as the user prompt.',
    },
    recommendedPlaceIds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Exact IDs from CURRENT_PLACES that best answer or illustrate the user request.',
    },
    addDestinations: {
      type: Type.ARRAY,
      description: 'New Namangan or Fergana Valley destinations to add to the user guide catalog when requested or when recommending places not yet in CURRENT_PLACES.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: 'URL-safe lowercase kebab-case slug, e.g. chortoq-springs' },
          name: { type: Type.STRING, description: 'Place display name' },
          kind: {
            type: Type.STRING,
            description: 'Category and area formatted as "Category · Area", e.g. "Nature · Chortoq" or "Crafts · Rishton"',
          },
          short: { type: Type.STRING, description: 'One concise summary sentence' },
          description: {
            type: Type.STRING,
            description: 'Two to three helpful sentences with context; remind travelers to check current local hours/prices.',
          },
          hasCoordinates: {
            type: Type.BOOLEAN,
            description: 'True only when approximate Fergana Valley coordinates are known.',
          },
          latitude: { type: Type.NUMBER, description: 'Latitude in Fergana Valley (around 40.2–41.6), or 0 if unknown' },
          longitude: { type: Type.NUMBER, description: 'Longitude in Fergana Valley (around 70.5–72.6), or 0 if unknown' },
          sourceLabel: { type: Type.STRING, description: 'Short attribution label, e.g. ARO AI Guide · Fergana Valley notes' },
        },
        required: ['id', 'name', 'kind', 'short', 'description', 'hasCoordinates', 'latitude', 'longitude'],
      },
    },
    phraseActions: {
      type: Type.ARRAY,
      description: 'Operations to manage the user Pocket Phrasebook ("A few helpful words"). Only include when user asks to add, edit, remove, star/save, unstar, or reset phrases, or explicitly asks for travel phrases to keep.',
      items: {
        type: Type.OBJECT,
        properties: {
          action: {
            type: Type.STRING,
            description: 'Must be one of: add, update, remove, star, unstar, reset',
          },
          matchText: {
            type: Type.STRING,
            description: 'Existing Uzbek or English text to target for update, remove, star, or unstar.',
          },
          category: {
            type: Type.STRING,
            description: 'Phrase category such as Greetings, Dining, Directions, Shopping, Help, Transit, Stay, Culture.',
          },
          english: { type: Type.STRING, description: 'English phrase text' },
          uzbek: { type: Type.STRING, description: 'Natural Uzbek phrase in Latin script' },
          russian: { type: Type.STRING, description: 'Russian translation' },
          saved: { type: Type.BOOLEAN, description: 'Whether to mark this phrase as starred/saved' },
        },
        required: ['action'],
      },
    },
    suggestedTripIds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Optional ordered place IDs (existing or newly added) when proposing an itinerary or day plan.',
    },
  },
  required: ['reply', 'recommendedPlaceIds', 'addDestinations', 'phraseActions', 'suggestedTripIds'],
};

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeHistory(raw: unknown): GuideHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(-10)
    .map((entry): GuideHistoryEntry | null => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      const role = obj.role === 'traveler' ? 'traveler' : obj.role === 'guide' ? 'guide' : null;
      const text = sanitizeString(obj.text, 1200);
      if (!role || !text) return null;
      return { role, text };
    })
    .filter((entry): entry is GuideHistoryEntry => entry !== null);
}

function sanitizePlaces(raw: unknown): GuidePlaceSummary[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 60)
    .map((entry): GuidePlaceSummary | null => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      const id = sanitizeString(obj.id, 80);
      const name = sanitizeString(obj.name, 120);
      if (!id || !name) return null;
      return {
        id,
        name,
        kind: sanitizeString(obj.kind, 80),
        short: sanitizeString(obj.short, 200),
        hasCoordinates: Boolean(obj.hasCoordinates),
      };
    })
    .filter((entry): entry is GuidePlaceSummary => entry !== null);
}

function sanitizePhrases(raw: unknown): GuidePhraseSummary[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 80)
    .map((entry): GuidePhraseSummary | null => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      const id = sanitizeString(obj.id, 80);
      const uzbek = sanitizeString(obj.uzbek, 180);
      const english = sanitizeString(obj.english, 180);
      if (!uzbek && !english) return null;
      return {
        id: id || uzbek,
        category: sanitizeString(obj.category, 40) || 'General',
        english,
        uzbek,
        russian: sanitizeString(obj.russian, 180),
        isSaved: Boolean(obj.isSaved),
      };
    })
    .filter((entry): entry is GuidePhraseSummary => entry !== null);
}

function sanitizeStringArray(raw: unknown, maxItems = 40): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, maxItems)
    .map((item) => sanitizeString(item, 100))
    .filter(Boolean);
}

function slugifyId(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/guide', async (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as GuideRequestBody;
    const message = sanitizeString(body.message, 2000);
    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY to enable live AI responses.',
      });
      return;
    }

    const language = sanitizeString(body.language, 16) || 'en';
    const history = sanitizeHistory(body.history);
    const currentPlaces = sanitizePlaces(body.places);
    const currentPhrases = sanitizePhrases(body.phrases);
    const savedIds = sanitizeStringArray(body.savedIds);
    const visitedIds = sanitizeStringArray(body.visitedIds);

    const systemInstruction = [
      'You are ARO Yo‘lboshchi, a warm, knowledgeable travel guide for Namangan and the Fergana Valley in Uzbekistan.',
      `App UI language setting: "${language}". Always reply in the language of the user's latest message (e.g. Uzbek if they write in Uzbek, English if English, Russian if Russian).`,
      '',
      'CAPABILITIES:',
      '1. DESTINATIONS:',
      '   - Use CURRENT_PLACES IDs in `recommendedPlaceIds` whenever relevant.',
      '   - When the user asks to discover, find, add, or explore destinations in Namangan or the Fergana Valley (e.g., Kosonsoy, Chortoq, Pop, Chorsu Bazaar, Rishton, Kokand, Margilan, Fergana, Andijan, parks, choyxonas, craft workshops, springs, mosques, shrines) that are NOT already in CURRENT_PLACES, create helpful entries in `addDestinations` AND include their `id`s in `recommendedPlaceIds`.',
      '   - Only set `hasCoordinates: true` with realistic latitude (39.9–41.7) and longitude (70.4–73.2) when confident about the location; otherwise set `hasCoordinates: false`, `latitude: 0`, `longitude: 0`.',
      '   - Do not fabricate live opening hours, ticket prices, or phone numbers; advise checking locally when exact schedules matter.',
      '',
      '2. POCKET PHRASEBOOK ("A few helpful words"):',
      '   - You directly manage the user Pocket Phrasebook (`CURRENT_PHRASES`).',
      '   - Whenever the user asks to add, translate, suggest phrases for a situation, edit/update, delete/remove, star/favorite, unstar, or reset phrases in their phrasebook ("few helpful words", "lug‘at", "so‘zlar", "phrasebook"), emit `phraseActions`.',
      '   - For `add`, provide `category`, `english`, `uzbek` (natural Uzbek in Latin script), and `russian` (natural Russian). Set `saved: true` if the user wants it saved/pinned.',
      '   - For `update`, provide `matchText` (matching an existing Uzbek or English phrase in CURRENT_PHRASES) plus the updated fields.',
      '   - For `remove`, `star`, or `unstar`, provide `matchText` matching an entry in CURRENT_PHRASES.',
      '   - For `reset`, omit `matchText` to restore the default phrasebook.',
      '   - If the user is only asking a place question and did NOT ask about words/phrases, keep `phraseActions: []`.',
      '',
      '3. ITINERARIES:',
      '   - When proposing a day plan or multi-stop route, list stop IDs in order inside `suggestedTripIds`.',
      '',
      `CURRENT_PLACES: ${JSON.stringify(currentPlaces)}`,
      `SAVED_PLACE_IDS: ${JSON.stringify(savedIds)}`,
      `VISITED_PLACE_IDS: ${JSON.stringify(visitedIds)}`,
      `CURRENT_PHRASES: ${JSON.stringify(currentPhrases)}`,
    ].join('\n');

    const contents = [
      ...history.map((item) => ({
        role: item.role === 'traveler' ? 'user' : 'model',
        parts: [{ text: item.text }],
      })),
      {
        role: 'user',
        parts: [{ text: message }],
      },
    ];

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: GUIDE_RESPONSE_SCHEMA,
          temperature: 0.45,
        },
      });

      const rawText = response.text;
      if (!rawText) {
        res.status(502).json({ error: 'Empty response received from Gemini API.' });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;

      const reply = sanitizeString(parsed.reply, 4000);
      if (!reply) {
        res.status(502).json({ error: 'Invalid guide reply payload returned from Gemini API.' });
        return;
      }

      const addDestinations = Array.isArray(parsed.addDestinations)
        ? parsed.addDestinations
            .slice(0, 6)
            .map((item) => {
              if (!item || typeof item !== 'object') return null;
              const obj = item as Record<string, unknown>;
              const name = sanitizeString(obj.name, 100);
              const rawId = sanitizeString(obj.id, 64);
              const id = slugifyId(rawId || name);
              const short = sanitizeString(obj.short, 220);
              const description = sanitizeString(obj.description, 1000);
              if (!id || !name || !short || !description) return null;

              const hasCoords = Boolean(obj.hasCoordinates);
              const lat = typeof obj.latitude === 'number' ? obj.latitude : Number(obj.latitude);
              const lng = typeof obj.longitude === 'number' ? obj.longitude : Number(obj.longitude);
              const validCoords =
                hasCoords &&
                Number.isFinite(lat) &&
                Number.isFinite(lng) &&
                lat >= 38.5 &&
                lat <= 43.0 &&
                lng >= 68.5 &&
                lng <= 74.5;

              return {
                id,
                name,
                kind: sanitizeString(obj.kind, 80) || 'Place · Fergana Valley',
                short,
                description,
                coordinates: validCoords ? ([lat, lng] as [number, number]) : null,
                sourceLabel: sanitizeString(obj.sourceLabel, 100) || 'ARO AI Guide · Fergana Valley notes',
                sourceUrl: 'https://uzbekistan.travel/en/i/namangan-en/',
                isCustom: true,
              };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)
        : [];

      const validActions = new Set(['add', 'update', 'remove', 'star', 'unstar', 'reset']);
      const phraseActions = Array.isArray(parsed.phraseActions)
        ? parsed.phraseActions
            .slice(0, 12)
            .map((item) => {
              if (!item || typeof item !== 'object') return null;
              const obj = item as Record<string, unknown>;
              const action = sanitizeString(obj.action, 20).toLowerCase();
              if (!validActions.has(action)) return null;
              return {
                action: action as 'add' | 'update' | 'remove' | 'star' | 'unstar' | 'reset',
                matchText: sanitizeString(obj.matchText, 180) || undefined,
                category: sanitizeString(obj.category, 40) || undefined,
                english: sanitizeString(obj.english, 180) || undefined,
                uzbek: sanitizeString(obj.uzbek, 180) || undefined,
                russian: sanitizeString(obj.russian, 180) || undefined,
                saved: typeof obj.saved === 'boolean' ? obj.saved : undefined,
              };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)
        : [];

      const recommendedPlaceIds = sanitizeStringArray(parsed.recommendedPlaceIds, 10);
      const suggestedTripIds = sanitizeStringArray(parsed.suggestedTripIds, 10);

      res.json({
        reply,
        recommendedPlaceIds,
        addDestinations,
        phraseActions,
        suggestedTripIds,
      });
    } catch (error) {
      console.error('Gemini /api/guide error:', error);
      const messageText = error instanceof Error ? error.message : 'Failed to generate AI guide response.';
      res.status(502).json({ error: messageText });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api/')) {
        const indexPath = path.join(distDir, 'index.html');
        if (fs.existsSync(indexPath)) {
          res.sendFile(indexPath);
          return;
        }
      }
      next();
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        port: PORT,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ARO server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ARO server:', err);
  process.exit(1);
});
