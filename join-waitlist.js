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
  if (!token || !baseId || !tableName) {
    console.warn('Airtable env vars missing. Skipping Airtable write.');
    return;
  }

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
    throw new Error(`Airtable create failed: ${text}`);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return send(res, 405, { error: 'Method not allowed' });
  }

  try {
    const body = await readJson(req);
    const email = String(body.email || '').trim();

    if (!email) {
      return send(res, 400, { error: 'Email is required' });
    }

    await airtableCreate(process.env.AIRTABLE_WAITLIST_TABLE || 'Waitlist', {
      Email: email,
      SessionId: body.sessionId || '',
      Source: body.source || 'nomi_live_mvp',
      CreatedAt: new Date().toISOString()
    });

    await airtableCreate(process.env.AIRTABLE_LOGS_TABLE || 'Logs', {
      SessionId: body.sessionId || '',
      EventType: 'waitlist_join',
      Platform: 'Instagram',
      Task: body.task || '',
      Mode: body.selfMode || '',
      SelectedDraftTitle: body.selectedDraft?.title || '',
      SelectedDraftBody: body.selectedDraft?.body || '',
      Email: email,
      CreatedAt: new Date().toISOString()
    });

    return send(res, 200, { success: true });
  } catch (error) {
    console.error('Waitlist error:', error);
    return send(res, 500, { error: 'Could not join waitlist' });
  }
}
