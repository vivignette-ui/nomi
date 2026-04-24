import OpenAI from 'openai';
import {
  buildCharacterPrompt,
  parseDraftsFromText,
  fallbackDraftsB
} from '../lib/prompt.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function send(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

async function airtableCreate(tableName, fields) {
  const token = process.env.AIRTABLE_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  if (!token || !baseId || !tableName) return;

  const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ records: [{ fields }] })
  });

  if (!response.ok) {
    const text = await response.text();
    console.error('Airtable create failed:', text);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return send(res, 405, { error: 'Method not allowed' });
  }

  let body = {};

  try {
    body = await readJson(req);
    const { task = '', notes = '', selfProfile = {}, sessionId = '' } = body;
    const mode = selfProfile.mode || 'Thoughtful sharer';

    const prompt = buildCharacterPrompt({
      platform: 'Instagram',
      task,
      notes,
      mode,
      tone: selfProfile.tone,
      polish: selfProfile.polish,
      energy: selfProfile.energy,
      selfFeel: selfProfile.selfFeel,
      vibes: selfProfile.vibes || []
    });

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-5.4-mini',
      input: prompt
    });

    const text = response.output_text || '';
    const drafts = parseDraftsFromText(text, fallbackDraftsB(task, 'Instagram', mode));

    await airtableCreate(process.env.AIRTABLE_LOGS_TABLE || 'Logs', {
      SessionId: sessionId,
      EventType: 'generation',
      Platform: 'Instagram',
      Task: task,
      Notes: notes,
      Mode: mode,
      SelfFeel: selfProfile.selfFeel || '',
      Vibes: Array.isArray(selfProfile.vibes) ? selfProfile.vibes.join(', ') : '',
      Tone: String(selfProfile.tone || ''),
      Polish: String(selfProfile.polish || ''),
      Energy: String(selfProfile.energy || ''),
      Draft1Title: drafts[0]?.title || '',
      Draft1Body: drafts[0]?.body || '',
      Draft2Title: drafts[1]?.title || '',
      Draft2Body: drafts[1]?.body || '',
      Draft3Title: drafts[2]?.title || '',
      Draft3Body: drafts[2]?.body || '',
      CreatedAt: new Date().toISOString()
    });

    return send(res, 200, { drafts });
  } catch (error) {
    console.error('Generate error:', error);
    const fallback = fallbackDraftsB(body.task || 'your post', 'Instagram', body.selfProfile?.mode || 'Thoughtful sharer');
    return send(res, 200, { drafts: fallback, fallback: true });
  }
}
