# Nomi Live MVP

This is the deployable GitHub/Vercel package for the public Nomi Instagram-only MVP.

It includes:
- Full `index.html` frontend
- `/api/generate-nomi.js` for OpenAI caption generation
- `/api/join-waitlist.js` for Airtable waitlist capture
- `/lib/prompt.js` using the Version B hidden prompt logic
- Airtable schema and setup instructions

## Deploy

1. Create a GitHub repo.
2. Upload all files in this folder.
3. Import the repo into Vercel.
4. Add the environment variables below in Vercel Project Settings.
5. Deploy.

## Environment variables

Use `.env.example` as a template:

```bash
OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-5.4-mini
AIRTABLE_TOKEN=pat-your-airtable-personal-access-token
AIRTABLE_BASE_ID=app-your-base-id
AIRTABLE_WAITLIST_TABLE=Waitlist
AIRTABLE_LOGS_TABLE=Logs
```

## Airtable

Create one Airtable base with two tables:

1. `Waitlist`
2. `Logs`

See `/docs/airtable-schema.md` for exact fields.

## API routes used by the frontend

- `/api/generate-nomi`
- `/api/join-waitlist`

## Important model note

The project uses the model value from `OPENAI_MODEL`. It is set to `gpt-5.4-mini` by default because that is the model requested for this MVP. If OpenAI returns a model-not-found error in your account, update `OPENAI_MODEL` in Vercel without changing the code.
