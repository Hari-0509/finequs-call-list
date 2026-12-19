<<<<<<< HEAD
# Finequs Smart Call List (telecaller workspace)

One screen for one telecaller: ranked call queue, call logging, Gemini-assisted notes, loan-team handoff. Synthetic data only (32 fictional leads, masked numbers).

## Run locally
```
npm install
cp .env.example .env     # set APP_PIN, SESSION_SECRET (any long random string), GEMINI_API_KEY
npm start                # http://localhost:3000
```
Env vars: `APP_PIN`, `SESSION_SECRET`, `GEMINI_API_KEY`, optional `GEMINI_MODEL`, `MOCK_AI=1`, `TZ` (default Asia/Kolkata), `PORT`.
Deploy: Render free web service, build `npm install`, start `npm start`, set the env vars in the dashboard.

## Architecture
```
Browser (public/index.html, vanilla JS)  --cookie-->  Express (server.js)
   draft notes in localStorage                         |- PIN login -> signed HttpOnly cookie
                                                       |- /api/* guarded server-side
                                                       |- ranking computed per request
                                                       |- /api/suggest -> Gemini (key stays on server)
                                                       '- data/db.json (leads + call history)
```

## Ranking logic
Excluded: Not Interested, Ready for Loan Team. Order of tiers:
1. Overdue call-backs, oldest first. 2. Due today, earliest first. 3. Hot. 4. Warm. 5. New leads and no-answer retries (fewer than 3 attempts). 6. Cold, contacted, 3+ no-answers. 7. Scheduled for a later day.
Ties: higher loan amount, then longest since last call, then lead id (so order is deterministic). Every row shows its reason and rank.
No-answer without a new date clears the old follow-up (the caller acted on it) and the lead drops to the retry tier.

## AI integration and failure handling
- Server calls Gemini with a JSON schema, temperature 0.2, 15 s timeout, and a prompt that forbids invented facts.
- Output is validated (enums, ISO date, length limits); anything invalid becomes null.
- The caller reviews and edits every field; edits are recorded as `aiEdited` with the original suggestion kept.
- On any AI failure the UI shows a message, notes stay in the form (and in localStorage), and Save Call still works. "Simulate API failure" checkbox demos this.
- No key or `MOCK_AI=1`: a clearly labelled "Mock AI" keyword heuristic is used.

## Demo checklist
Overdue call-back: Arun Kumar, Karthik S. Not interested: Ravi Menon (excluded). AI correction: generate, change interest/date, save, see "AI suggestion edited" in Call History. API failure: tick the simulate box and generate.

## Trade-offs / known limitations
JSON file storage (free hosts may wipe disk on redeploy; swap for Postgres). Single shared PIN, in-memory login throttle. Handoff is a status change only. No pagination, auto-refresh or Activity tab.

## AI tools used
Built with Claude (Anthropic) assistance; I reviewed and can explain the code.

## Next improvements
Postgres, audit log, per-lead opt-out flag and DND hours, tests for `rank()`, optimistic locking on lead updates.
=======
# finequs-call-list
An AI-powered smart call list for telecallers, featuring lead management, call tracking, Gemini AI insights, and intelligent follow-up prioritization.
>>>>>>> dbb5a99683a0bd7f875e0bfc199c24a1775e4a2b
