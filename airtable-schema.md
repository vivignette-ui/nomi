# Airtable setup for Nomi MVP

Create a new Airtable base named `Nomi MVP`.

## Table 1: Waitlist

Table name must match the Vercel environment variable:

`AIRTABLE_WAITLIST_TABLE=Waitlist`

Fields:

| Field name | Airtable type | Notes |
|---|---|---|
| Email | Email | User waitlist email |
| SessionId | Single line text | Browser session id |
| Source | Single line text | Usually `nomi_live_mvp` |
| CreatedAt | Date with time | ISO timestamp from Vercel |

## Table 2: Logs

Table name must match the Vercel environment variable:

`AIRTABLE_LOGS_TABLE=Logs`

Fields:

| Field name | Airtable type | Notes |
|---|---|---|
| SessionId | Single line text | Browser session id |
| EventType | Single select or single line text | `generation` or `waitlist_join` |
| Platform | Single line text | Instagram |
| Task | Long text | What the user wants to post about |
| Notes | Long text | Optional notes or angle |
| Mode | Single line text | Selected social self mode |
| SelfFeel | Long text | User's self description |
| Vibes | Single line text | Selected vibe chips |
| Tone | Single line text | Tone slider value |
| Polish | Single line text | Polish slider value |
| Energy | Single line text | Energy slider value |
| Draft1Title | Single line text | Generated draft title |
| Draft1Body | Long text | Generated draft body |
| Draft2Title | Single line text | Generated draft title |
| Draft2Body | Long text | Generated draft body |
| Draft3Title | Single line text | Generated draft title |
| Draft3Body | Long text | Generated draft body |
| SelectedDraftTitle | Single line text | Used when user joins waitlist |
| SelectedDraftBody | Long text | Used when user joins waitlist |
| Email | Email | Used when user joins waitlist |
| CreatedAt | Date with time | ISO timestamp from Vercel |

## Airtable token permissions

Create a Personal Access Token in Airtable with:

- `data.records:read`
- `data.records:write`
- Access to the Nomi MVP base

Put it into Vercel as:

`AIRTABLE_TOKEN`
