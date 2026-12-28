import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'bk_editor_store.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

// Shared Gemini client — server-side only, never exposed to browser
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw Object.assign(
      new Error('Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.'),
      { status: 503 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Persistent JSON Store (atomic writes)
interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  bio: string;
  preferredLanguage: 'English' | 'Hindi';
  theme: 'dark' | 'light';
  createdAt: string;
}

interface StoredPrompt {
  id: string;
  userId: string;
  title: string;
  prompt: string;
  negativePrompt?: string;
  category:
    | 'Trending'
    | 'Cinematic'
    | 'Realistic'
    | '3D'
    | 'Anime'
    | 'Photography'
    | 'Editing'
    | 'Social Media';
  toolType: 'video' | 'image' | 'creator' | 'library';
  toolLabel: string;
  language: 'English' | 'Hindi';
  isFavorite: boolean;
  metadata?: Record<string, string>;
  createdAt: string;
}

interface StoreShape {
  users: StoredUser[];
  prompts: StoredPrompt[];
  revokedTokens: string[];
}

const VALID_CATEGORIES = new Set([
  'Trending',
  'Cinematic',
  'Realistic',
  '3D',
  'Anime',
  'Photography',
  'Editing',
  'Social Media',
]);

function readStore(): StoreShape {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return { users: [], prompts: [], revokedTokens: [] };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      prompts: Array.isArray(parsed.prompts) ? parsed.prompts : [],
      revokedTokens: Array.isArray(parsed.revokedTokens) ? parsed.revokedTokens : [],
    };
  } catch {
    return { users: [], prompts: [], revokedTokens: [] };
  }
}

function writeStore(data: StoreShape): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

// Password hashing & timing-safe comparison
function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// HMAC-signed Bearer token (held in client JS memory)
function signSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + SESSION_TTL_MS, jti: crypto.randomBytes(12).toString('hex') }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): { uid: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      uid?: string;
      exp?: number;
    };
    if (!parsed.uid || !parsed.exp || Date.now() > parsed.exp) return null;
    const store = readStore();
    if (store.revokedTokens.includes(token)) return null;
    return { uid: parsed.uid, exp: parsed.exp };
  } catch {
    return null;
  }
}

function sanitizeUser(user: StoredUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    bio: user.bio,
    preferredLanguage: user.preferredLanguage,
    theme: user.theme,
    createdAt: user.createdAt,
  };
}

function sanitizePrompt(p: StoredPrompt) {
  return {
    id: p.id,
    title: p.title,
    prompt: p.prompt,
    negativePrompt: p.negativePrompt,
    category: p.category,
    toolType: p.toolType,
    toolLabel: p.toolLabel,
    language: p.language,
    isFavorite: p.isFavorite,
    metadata: p.metadata,
    createdAt: p.createdAt,
  };
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

interface AuthedRequest extends Request {
  userId?: string;
  sessionToken?: string;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = header.slice(7).trim();
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.userId = verified.uid;
  req.sessionToken = token;
  next();
}

// Helper for robust Gemini JSON calls with clear error propagation
async function runGeminiJson<T>(systemInstruction: string, userPrompt: string, schema: Record<string, unknown>): Promise<T> {
  const ai = getGeminiClient();

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction: systemInstruction,
    input: userPrompt,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema,
    },
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw Object.assign(new Error('Gemini returned an empty response. Please try again.'), { status: 502 });
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw Object.assign(new Error('Failed to parse structured AI response. Please regenerate.'), { status: 502 });
  }
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string; code?: number };
  const rawMessage = anyErr?.message || 'Unexpected server error while contacting Gemini.';
  const statusCode = anyErr?.status || anyErr?.code || 500;

  if (rawMessage.includes('API_KEY_INVALID') || statusCode === 400 && rawMessage.toLowerCase().includes('api key')) {
    return { status: 403, message: 'Invalid Gemini API key. Check GEMINI_API_KEY in Settings > Secrets.' };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || statusCode === 403) {
    return { status: 403, message: 'Gemini API permission denied. Check your API key in Settings > Secrets.' };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || statusCode === 429) {
    return { status: 429, message: 'AI generation rate limit reached. Please wait a moment and try again.' };
  }
  if (statusCode === 503) {
    return { status: 503, message: rawMessage };
  }
  return { status: typeof statusCode === 'number' && statusCode >= 400 && statusCode < 600 ? statusCode : 500, message: rawMessage };
}

// Express App
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Security headers (iframe-friendly, no X-Frame-Options)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Health
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'BK EDITOR API',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
  });
});

// Auth routes
app.post('/api/auth/signup', (req, res) => {
  const name = cleanText(req.body?.name, 80);
  const email = cleanText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2) {
    res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }

  const store = readStore();
  if (store.users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const { hash, salt } = hashPassword(password);
  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash: hash,
    passwordSalt: salt,
    bio: 'AI Creator & Visual Storyteller',
    preferredLanguage: 'English',
    theme: 'dark',
    createdAt: new Date().toISOString(),
  };

  store.users.push(newUser);
  writeStore(store);

  const token = signSessionToken(newUser.id);
  res.status(201).json({ user: sanitizeUser(newUser), token });
});

app.post('/api/auth/login', (req, res) => {
  const email = cleanText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    res.status(400).json({ error: 'Please enter both email and password.' });
    return;
  }

  const store = readStore();
  const user = store.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signSessionToken(user.id);
  res.json({ user: sanitizeUser(user), token });
});

app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
  const store = readStore();
  if (req.sessionToken && !store.revokedTokens.includes(req.sessionToken)) {
    store.revokedTokens.push(req.sessionToken);
    if (store.revokedTokens.length > 500) {
      store.revokedTokens = store.revokedTokens.slice(-500);
    }
    writeStore(store);
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  const store = readStore();
  const user = store.users.find((u) => u.id === req.userId);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  res.json({ user: sanitizeUser(user) });
});

app.patch('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
  const store = readStore();
  const idx = store.users.findIndex((u) => u.id === req.userId);
  if (idx === -1) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }

  const user = store.users[idx];
  if (req.body?.name !== undefined) {
    const nextName = cleanText(req.body.name, 80);
    if (nextName.length < 2) {
      res.status(400).json({ error: 'Display name must be at least 2 characters.' });
      return;
    }
    user.name = nextName;
  }
  if (req.body?.bio !== undefined) {
    user.bio = cleanText(req.body.bio, 220);
  }
  if (req.body?.preferredLanguage === 'English' || req.body?.preferredLanguage === 'Hindi') {
    user.preferredLanguage = req.body.preferredLanguage;
  }
  if (req.body?.theme === 'dark' || req.body?.theme === 'light') {
    user.theme = req.body.theme;
  }

  store.users[idx] = user;
  writeStore(store);
  res.json({ user: sanitizeUser(user) });
});

// Prompts persistence routes
app.get('/api/prompts', requireAuth, (req: AuthedRequest, res) => {
  const store = readStore();
  const items = store.prompts
    .filter((p) => p.userId === req.userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 200)
    .map(sanitizePrompt);
  res.json({ prompts: items });
});

app.post('/api/prompts', requireAuth, (req: AuthedRequest, res) => {
  const title = cleanText(req.body?.title, 120);
  const prompt = cleanText(req.body?.prompt, 6000);
  const negativePrompt = cleanText(req.body?.negativePrompt, 1500) || undefined;
  const rawCategory = cleanText(req.body?.category, 40);
  const category = (VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'Cinematic') as StoredPrompt['category'];
  const rawToolType = cleanText(req.body?.toolType, 20);
  const toolType = (['video', 'image', 'creator', 'library'].includes(rawToolType)
    ? rawToolType
    : 'creator') as StoredPrompt['toolType'];
  const toolLabel = cleanText(req.body?.toolLabel, 60) || 'Prompt';
  const language: 'English' | 'Hindi' = req.body?.language === 'Hindi' ? 'Hindi' : 'English';
  const isFavorite = Boolean(req.body?.isFavorite);

  if (!title || !prompt) {
    res.status(400).json({ error: 'Prompt title and content are required.' });
    return;
  }

  const store = readStore();
  const newItem: StoredPrompt = {
    id: crypto.randomUUID(),
    userId: req.userId!,
    title,
    prompt,
    negativePrompt,
    category,
    toolType,
    toolLabel,
    language,
    isFavorite,
    metadata:
      req.body?.metadata && typeof req.body.metadata === 'object'
        ? Object.fromEntries(
            Object.entries(req.body.metadata as Record<string, unknown>)
              .slice(0, 10)
              .map(([k, v]) => [cleanText(k, 40), cleanText(String(v), 120)])
          )
        : undefined,
    createdAt: new Date().toISOString(),
  };

  store.prompts.push(newItem);
  writeStore(store);
  res.status(201).json({ item: sanitizePrompt(newItem) });
});

app.patch('/api/prompts/:id', requireAuth, (req: AuthedRequest, res) => {
  const id = cleanText(req.params.id, 100);
  const store = readStore();
  const idx = store.prompts.findIndex((p) => p.id === id && p.userId === req.userId);
  if (idx === -1) {
    res.status(404).json({ error: 'Saved prompt not found.' });
    return;
  }

  const item = store.prompts[idx];
  if (typeof req.body?.isFavorite === 'boolean') {
    item.isFavorite = req.body.isFavorite;
  }
  if (typeof req.body?.title === 'string') {
    const nextTitle = cleanText(req.body.title, 120);
    if (nextTitle) item.title = nextTitle;
  }
  if (typeof req.body?.category === 'string' && VALID_CATEGORIES.has(req.body.category)) {
    item.category = req.body.category as StoredPrompt['category'];
  }

  store.prompts[idx] = item;
  writeStore(store);
  res.json({ item: sanitizePrompt(item) });
});

app.delete('/api/prompts/:id', requireAuth, (req: AuthedRequest, res) => {
  const id = cleanText(req.params.id, 100);
  const store = readStore();
  const before = store.prompts.length;
  store.prompts = store.prompts.filter((p) => !(p.id === id && p.userId === req.userId));
  if (store.prompts.length === before) {
    res.status(404).json({ error: 'Saved prompt not found.' });
    return;
  }
  writeStore(store);
  res.json({ ok: true });
});

app.post('/api/prompts/sync', requireAuth, (req: AuthedRequest, res) => {
  const incoming = Array.isArray(req.body?.items) ? req.body.items.slice(0, 50) : [];
  const store = readStore();
  const existingKeys = new Set(
    store.prompts.filter((p) => p.userId === req.userId).map((p) => `${p.title}::${p.prompt.slice(0, 100)}`)
  );

  let added = 0;
  for (const raw of incoming) {
    if (!raw || typeof raw !== 'object') continue;
    const title = cleanText((raw as Record<string, unknown>).title, 120);
    const prompt = cleanText((raw as Record<string, unknown>).prompt, 6000);
    if (!title || !prompt) continue;
    const key = `${title}::${prompt.slice(0, 100)}`;
    if (existingKeys.has(key)) continue;
    existingKeys.add(key);

    const rawCategory = cleanText((raw as Record<string, unknown>).category, 40);
    const rawToolType = cleanText((raw as Record<string, unknown>).toolType, 20);
    store.prompts.push({
      id: crypto.randomUUID(),
      userId: req.userId!,
      title,
      prompt,
      negativePrompt: cleanText((raw as Record<string, unknown>).negativePrompt, 1500) || undefined,
      category: (VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'Cinematic') as StoredPrompt['category'],
      toolType: (['video', 'image', 'creator', 'library'].includes(rawToolType)
        ? rawToolType
        : 'creator') as StoredPrompt['toolType'],
      toolLabel: cleanText((raw as Record<string, unknown>).toolLabel, 60) || 'Prompt',
      language: (raw as Record<string, unknown>).language === 'Hindi' ? 'Hindi' : 'English',
      isFavorite: Boolean((raw as Record<string, unknown>).isFavorite),
      createdAt: cleanText((raw as Record<string, unknown>).createdAt, 40) || new Date().toISOString(),
    });
    added++;
  }

  if (added > 0) writeStore(store);
  const items = store.prompts
    .filter((p) => p.userId === req.userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 200)
    .map(sanitizePrompt);
  res.json({ added, prompts: items });
});

// AI Video Prompt Generator
app.post('/api/generate/video', async (req, res) => {
  try {
    const idea = cleanText(req.body?.idea, 1200);
    const mode = cleanText(req.body?.mode, 80) || 'Cinematic Video';
    const cameraMovement = cleanText(req.body?.cameraMovement, 80) || 'Slow Dolly In';
    const aspectRatio = ['9:16', '16:9', '1:1'].includes(req.body?.aspectRatio) ? req.body.aspectRatio : '9:16';
    const duration = cleanText(req.body?.duration, 40) || '10 sec';
    const mood = cleanText(req.body?.mood, 80) || 'Atmospheric & Cinematic';
    const characterNote = cleanText(req.body?.characterNote, 400);
    const language: 'English' | 'Hindi' = req.body?.language === 'Hindi' ? 'Hindi' : 'English';
    const includeScenes = Boolean(req.body?.includeScenes);

    if (idea.length < 5) {
      res.status(400).json({ error: 'Please describe your video concept (at least 5 characters).' });
      return;
    }

    const langInstruction =
      language === 'Hindi'
        ? 'Write ALL output fields in natural, vivid Hindi (Devanagari script) suitable for creators, while keeping widely used camera/lens terms like 35mm, dolly in, bokeh, or 4K understandable where helpful.'
        : 'Write ALL output fields in crisp, vivid, production-ready English.';

    const systemInstruction = `You are a senior film director and AI video prompt engineer for BK EDITOR (compatible with Sora, Kling, Runway, and Veo).
Your task is to generate a detailed, cohesive video prompt blueprint—never pretending to render video itself.
${langInstruction}
Always tailor framing explicitly to aspect ratio ${aspectRatio}, style "${mode}", camera movement "${cameraMovement}", and duration "${duration}".`;

    const userPrompt = `Video concept: ${idea}
Mode / Style: ${mode}
Camera movement: ${cameraMovement}
Aspect ratio: ${aspectRatio}
Duration: ${duration}
Mood / Lighting vibe: ${mood}
${characterNote ? `Character / Subject note: ${characterNote}` : ''}
${includeScenes ? 'Include 3 to 4 crisp sequential scenes spanning the duration with time ranges, visual description, camera move, and action.' : 'Include 2 concise sequential scenes spanning the duration.'}`;

    const schema = {
      type: 'object',
      properties: {
        title: { type: 'string' },
        mainPrompt: { type: 'string' },
        cameraAngle: { type: 'string' },
        lighting: { type: 'string' },
        characterDetails: { type: 'string' },
        backgroundDetails: { type: 'string' },
        motionDescription: { type: 'string' },
        negativePrompt: { type: 'string' },
        scenes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              sceneNumber: { type: 'integer' },
              timeRange: { type: 'string' },
              visual: { type: 'string' },
              camera: { type: 'string' },
              action: { type: 'string' },
            },
            required: ['sceneNumber', 'timeRange', 'visual', 'camera', 'action'],
          },
        },
      },
      required: [
        'title',
        'mainPrompt',
        'cameraAngle',
        'lighting',
        'characterDetails',
        'backgroundDetails',
        'motionDescription',
        'negativePrompt',
        'scenes',
      ],
    };

    const result = await runGeminiJson<Record<string, unknown>>(systemInstruction, userPrompt, schema);
    res.json({
      result: {
        ...result,
        aspectRatio,
        duration,
        style: mode,
        mode,
        language,
      },
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// AI Image Prompt Generator
app.post('/api/generate/image', async (req, res) => {
  try {
    const idea = cleanText(req.body?.idea, 1200);
    const style = cleanText(req.body?.style, 80) || 'Realistic Portrait';
    const aspectRatio = cleanText(req.body?.aspectRatio, 20) || '4:5';
    const quality = cleanText(req.body?.quality, 80) || 'Ultra-Detailed 8K Editorial';
    const lightingMood = cleanText(req.body?.lightingMood, 120) || 'Balanced directional studio light';
    const referenceNote = cleanText(req.body?.referenceNote, 400);
    const language: 'English' | 'Hindi' = req.body?.language === 'Hindi' ? 'Hindi' : 'English';

    if (idea.length < 5) {
      res.status(400).json({ error: 'Please describe your image idea (at least 5 characters).' });
      return;
    }

    const langInstruction =
      language === 'Hindi'
        ? 'Write ALL output fields in natural, descriptive Hindi (Devanagari script), retaining essential photography terms like 85mm f/1.4, bokeh, or softbox if helpful.'
        : 'Write ALL output fields in sharp, detailed, photography-accurate English.';

    const systemInstruction = `You are a principal art director and prompt engineer for BK EDITOR (compatible with Midjourney, Flux, and Imagen).
Craft a rich, technically grounded image prompt—do not claim to render pixels directly.
${langInstruction}
Avoid meaningless buzzword spam; describe optics, textures, composition, and real light behavior.`;

    const userPrompt = `Image idea: ${idea}
Style preset: ${style}
Aspect ratio: ${aspectRatio}
Quality preset: ${quality}
Lighting mood: ${lightingMood}
${referenceNote ? `Image-to-image / edit note: ${referenceNote}` : ''}`;

    const schema = {
      type: 'object',
      properties: {
        title: { type: 'string' },
        mainPrompt: { type: 'string' },
        lightingDetails: { type: 'string' },
        cameraStyle: { type: 'string' },
        background: { type: 'string' },
        qualitySettings: { type: 'string' },
        negativePrompt: { type: 'string' },
      },
      required: ['title', 'mainPrompt', 'lightingDetails', 'cameraStyle', 'background', 'qualitySettings', 'negativePrompt'],
    };

    const result = await runGeminiJson<Record<string, unknown>>(systemInstruction, userPrompt, schema);
    res.json({
      result: {
        ...result,
        style,
        language,
      },
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Additional 10 Creator AI Tools
const TOOL_INSTRUCTIONS: Record<string, string> = {
  character: 'Create a detailed AI Character Creator sheet covering identity, visual silhouette, face/expression, outfit materials, signature accessory, and a ready-to-paste image prompt.',
  story: 'Write an engaging short story outline with a strong opening hook, escalating conflict, sensory beats, and memorable ending suitable for creator narration or short film.',
  thumbnail: 'Design a high-CTR YouTube Thumbnail prompt blueprint describing subject pose, facial expression, foreground/background contrast, color harmony, and clean negative space for 2-4 bold words.',
  logo: 'Generate a clean, iconic AI Logo prompt specifying geometry, negative space, line weight, palette harmony, background surface, and vector-ready balance.',
  'instagram-bio': 'Write crisp, high-converting Instagram bio options (under 150 characters each) with clear positioning, personality, and simple call-to-action.',
  'youtube-desc': 'Write a structured YouTube video description with a compelling 2-line opening hook, summary bullets, suggested timestamps/chapters, and a clean call-to-action.',
  'shorts-script': 'Write a punchy vertical Shorts/Reels script divided clearly into Hook (0-3s), Body beats with visual cues, and Payoff/CTA.',
  caption: 'Write scroll-stopping social media captions tailored to the chosen platform, with clean spacing, natural voice, and zero cringe fluff.',
  hashtag: 'Provide curated, non-spammy hashtag sets grouped by reach tier (broad, niche, and community) ready to copy directly.',
  'photo-edit': 'Write precise AI photo-editing instructions preserving subject identity while detailing lighting match, background replacement, shadows, edge blending, and color grading.',
};

app.post('/api/generate/tool', async (req, res) => {
  try {
    const toolId = cleanText(req.body?.toolId, 40);
    const input = cleanText(req.body?.input, 1500);
    const option = cleanText(req.body?.option, 80);
    const tone = cleanText(req.body?.tone, 80);
    const language: 'English' | 'Hindi' = req.body?.language === 'Hindi' ? 'Hindi' : 'English';

    const toolGuide = TOOL_INSTRUCTIONS[toolId];
    if (!toolGuide) {
      res.status(400).json({ error: 'Unsupported creator tool selected.' });
      return;
    }
    if (input.length < 4) {
      res.status(400).json({ error: 'Please enter a short description (at least 4 characters).' });
      return;
    }

    const langInstruction =
      language === 'Hindi'
        ? 'Respond completely in natural, modern Hindi (Devanagari script) unless technical terms or hashtags read better in English.'
        : 'Respond completely in sharp, natural, creator-ready English.';

    const systemInstruction = `You are a senior creative director for BK EDITOR. ${toolGuide}
${langInstruction}
Return a standout primaryOutput, 2 distinct variations, and 3 short practical tips.`;

    const userPrompt = `Creator input: ${input}
Selected option: ${option || 'Standard'}
Tone / Style: ${tone || 'Balanced'}`;

    const schema = {
      type: 'object',
      properties: {
        title: { type: 'string' },
        primaryOutput: { type: 'string' },
        variations: {
          type: 'array',
          items: { type: 'string' },
        },
        tips: {
          type: 'array',
          items: { type: 'string' },
        },
      },
      required: ['title', 'primaryOutput', 'variations', 'tips'],
    };

    const result = await runGeminiJson<Record<string, unknown>>(systemInstruction, userPrompt, schema);
    res.json({
      result: {
        ...result,
        toolId,
        language,
      },
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Unknown API routes -> 404 JSON
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BK EDITOR server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BK EDITOR server:', err);
  process.exit(1);
});
