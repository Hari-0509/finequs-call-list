process.env.TZ = process.env.TZ || 'Asia/Kolkata';
require('dotenv').config();
const { Pool } = require('pg');
if (!process.env.DATABASE_URL) { console.error('Set DATABASE_URL to your Neon connection string (see .env.example)'); process.exit(1); }

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 3 });

const SCHEMA = `
create table if not exists leads (
  id serial primary key,
  name text not null,
  phone text not null,               -- stored already masked, e.g. 98XXXXXX21
  product text not null,
  amount integer not null,
  source text not null,
  status text not null default 'New Lead',
  interest text,                     -- hot | warm | cold | null
  follow_up timestamptz,
  attempts integer not null default 0,
  last_call_at timestamptz,
  handoff jsonb,
  created_at timestamptz not null default now()
);
create table if not exists calls (
  id bigserial primary key,
  lead_id integer not null references leads(id) on delete cascade,
  at timestamptz not null default now(),
  outcome text not null,
  opt_out boolean not null default false,
  notes text not null,
  summary text,
  interest text,
  next_action text,
  follow_up timestamptz,
  ai jsonb,                          -- the original AI suggestion, kept for audit
  ai_edited boolean not null default false
);
create index if not exists leads_status_followup on leads (status, follow_up);
create index if not exists calls_lead_at on calls (lead_id, at desc);`;

module.exports = { pool, init: () => pool.query(SCHEMA) };