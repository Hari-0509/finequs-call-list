# Finequs Smart Call List

One working screen for one telecaller: a ranked call queue, call logging with history, Gemini-assisted notes the caller reviews and approves, and a simple loan-team handoff. Synthetic data only (32 fictional leads, masked numbers, no real calling).

## Run locally
```
npm install
cp .env.example .env     # fill in the values below
npm start                # http://localhost:3000
```
Tables are created and seeded automatically on first start. `npm run reseed` wipes the data and loads fresh demo leads.

## Environment variables (names only, no secrets in Git)
`APP_PIN`, `SESSION_SECRET`, `GEMINI_API_KEY`, `DATABASE_URL` (Neon Postgres), optional `GEMINI_MODEL`, `MOCK_AI`, `TZ`, `PORT`.

## Deploy
Render web service (build `npm install`, start `npm start`) with the variables above set in its dashboard, plus a free Neon Postgres database. The PIN is shared privately.

## Architecture
```
Browser (public/index.html, vanilla JS)
   |  HTTPS, signed HttpOnly session cookie
   v
Express on Render (server.js)
   |- PIN login -> signed cookie; every /api/* route checked server-side
   |- ranking computed per request from the leads
   |- POST /api/suggest -> Gemini REST (key only on the server)
   v
Neon Postgres: leads, calls (call row + lead update in one transaction)
```

## Ranking logic
Excluded: Not Interested, Opted Out, Ready for Loan Team. Everyone else is ordered by tier:
1. Overdue call-backs, oldest first
2. Due today, earliest first
3. Hot leads
4. Warm leads
5. New leads and no-answer retries (fewer than 3 attempts)
6. Cold, contacted, or 3+ no-answers
7. Scheduled for a later day

**Ties:** higher loan amount first, then the lead called longest ago, then lead id, so the order never changes between refreshes. Each row shows its rank and a short reason such as "Call-back overdue by 20 h". A no-answer call without a new date clears the old follow-up, because the caller has acted on it, and the lead moves to the retry tier.

## AI integration and failure handling
- The server asks Gemini for a JSON summary, outcome, interest, next action and follow-up date, with a prompt that forbids inventing facts. Dates are resolved from the current date, and a day with no time defaults to 10:00.
- Output is validated: enums, date and length limits. Not-interested and opted-out rules are enforced on the server regardless of what the model returned (cold, no follow-up, close-lead action).
- The caller sees the suggestion in editable fields and must press Approve before Save Call. Edits are recorded (`ai_edited`) and the original suggestion is stored.
- Notes are never lost: they stay in the form and in the browser's localStorage, and saving a call does not depend on AI. If Gemini fails, the UI says so and the caller fills the fields manually. A "simulate API failure" checkbox demonstrates this.
- Without a key (or with `MOCK_AI=1`) a clearly labelled mock AI is used.

## Demo checklist
- Overdue call-back: Arun Kumar, Karthik S
- Not-interested lead: Ravi Menon (greyed out, not in the queue)
- AI suggestion corrected: generate, change a field, approve, save; Call History shows "AI suggestion edited"
- API failure keeps notes: tick "simulate API failure" and generate

## Trade-offs
- Ranking runs in Node on all leads, which is simple and explainable and fine for one telecaller; at larger scale it would move into SQL.
- One shared PIN and an in-memory login throttle; no user accounts.
- Handoff only changes a lead's status; no loan processing.
- Free-tier hosting sleeps when idle, so the first load can be slow.

## Known limitations
No pagination, no auto-refresh, no real telephony, a single user, and timezone is fixed by the `TZ` variable.

## AI tools used
Built with Claude (Anthropic) as a coding assistant, with the app's AI feature powered by Google Gemini. I reviewed the code and can explain every part.

## What I would improve next
Automated tests for `rank()`, per-lead optimistic locking, an audit log, do-not-call hours, pagination and search in SQL, and per-user logins.
