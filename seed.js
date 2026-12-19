// Synthetic data only. Numbers are masked and fictional.
const { pool, init } = require('./db');

function build() {
  const at = (d, h, m = 0) => { const x = new Date(); x.setDate(x.getDate() + d); x.setHours(h, m, 0, 0); return x; };
  const ago = h => new Date(Date.now() - h * 36e5);
  const L = (name, product, amount, source, status, interest, followUp, attempts = 0, lastCallAt = null) =>
    ({ name, product, amount, source, status, interest, followUp, attempts, lastCallAt });
  const rows = [
    L('Arun Kumar', 'Personal Loan', 500000, 'Facebook Ad', 'Callback', 'warm', at(-1, 16), 0, at(-2, 11)),
    L('Priya Sharma', 'Business Loan', 750000, 'Website', 'Interested', 'warm', at(0, 11), 0, at(-2, 15)),
    L('Rahul Verma', 'Personal Loan', 200000, 'Google Ad', 'New Lead', null, null),
    L('Neha Singh', 'MSME Loan', 1000000, 'Referral', 'Callback', 'warm', at(0, 14, 30), 0, at(-1, 10)),
    L('Suresh K', 'Vehicle Loan', 800000, 'Referral', 'Interested', 'hot', null, 0, at(-3, 12)),
    L('Ravi Menon', 'Personal Loan', 600000, 'Referral', 'Not Interested', 'cold', null, 0, at(-4, 10)),
    L('Karthik S', 'Home Loan', 1200000, 'Referral', 'Callback', 'hot', ago(5), 0, at(-1, 12)),
  ];
  const first = ['Anita', 'Vikram', 'Divya', 'Manoj', 'Lakshmi', 'Imran', 'Pooja', 'Sanjay', 'Ritu', 'Faisal', 'Geeta', 'Naveen', 'Asha'];
  const last = ['Iyer', 'Reddy', 'Das', 'Khan', 'Patel', 'Nair', 'Gupta'];
  const prod = ['Personal Loan', 'Business Loan', 'Vehicle Loan', 'MSME Loan', 'Home Loan'];
  const src = ['Facebook Ad', 'Google Ad', 'Website', 'Referral', 'Walk-in list'];
  for (let i = 0; i < 25; i++) {
    const k = i % 6;
    const st = [['New Lead', null], ['New Lead', null], ['No Answer', null], ['Interested', 'warm'], ['Contacted', 'cold'], ['Interested', 'hot']][k];
    rows.push(L(`${first[i % 13]} ${last[i % 7]}`, prod[i % 5], 100000 + ((i * 7919) % 18) * 50000, src[(i * 3) % 5], st[0], st[1],
      i === 9 ? at(2, 12) : i === 14 ? at(0, 17) : null, st[0] === 'No Answer' ? 1 + (i % 4) : 0, st[0] === 'New Lead' ? null : at(-(1 + i % 5), 10 + i % 6)));
  }
  return rows.map((r, i) => ({ ...r, phone: `${i % 2 ? 98 : 90}XXXXXX${String(10 + (i * 17) % 90)}` }));
}

async function seedIfEmpty() {
  const { rows } = await pool.query('select count(*)::int as n from leads');
  if (rows[0].n > 0) return false;
  for (const r of build()) {
    await pool.query(
      'insert into leads (name, phone, product, amount, source, status, interest, follow_up, attempts, last_call_at) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
      [r.name, r.phone, r.product, r.amount, r.source, r.status, r.interest, r.followUp, r.attempts, r.lastCallAt]);
  }
  return true;
}

module.exports = { seedIfEmpty };

// `npm run reseed` wipes leads and calls and loads fresh demo data (new overdue / due-today times)
if (require.main === module) {
  (async () => {
    await init();
    await pool.query('truncate calls, leads restart identity cascade');
    await seedIfEmpty();
    console.log('Reseeded demo data');
    await pool.end();
  })().catch(e => { console.error(e.message); process.exit(1); });
}