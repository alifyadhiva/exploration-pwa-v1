// Drop-in stand-in for @supabase/supabase-js used when DEMO = true in js/config.js.
// No network, no real backend: every table lives in this browser (localStorage), seeded from ./dataset.mjs.
// Supports the subset of the PostgREST query builder the app uses.
import { buildDataset } from './dataset.js';

const DB_KEY = 'exp-demo-db-v1';
const PK = { exp_rig: 'rig_id', exp_prospect: 'prospect_code', exp_setting: 'key', exp_role_def: 'role', exp_profile: 'user_id', exp_code_list: 'list_code,code' };

let db = null;
function load() {
  if (db) return db;
  try { db = JSON.parse(localStorage.getItem(DB_KEY) || 'null'); } catch { db = null; }
  if (!db || !db.tables) { db = { tables: buildDataset() }; save(); }
  return db;
}
function save() { try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* quota: keep in memory */ } }
export function resetDemoData() { localStorage.removeItem(DB_KEY); db = null; }
const rows = t => (load().tables[t] ||= []);

const cmp = (a, b) => (a === b ? 0 : a === null || a === undefined ? 1 : b === null || b === undefined ? -1 : a < b ? -1 : 1);
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'd3m0' + Math.random().toString(16).slice(2));

function query(table) {
  const filters = [], sorts = [];
  let op = 'select', payload = null, conflict = null, from = 0, to = Infinity, single = false, ignoreDup = false;
  const match = r => filters.every(f => f(r));
  const q = {
    select() { return q; },
    eq(c, v) { filters.push(r => r[c] === v || String(r[c]) === String(v)); return q; },
    neq(c, v) { filters.push(r => r[c] !== v); return q; },
    gt(c, v) { filters.push(r => r[c] > v); return q; },
    gte(c, v) { filters.push(r => r[c] >= v); return q; },
    lt(c, v) { filters.push(r => r[c] < v); return q; },
    lte(c, v) { filters.push(r => r[c] <= v); return q; },
    in(c, vs) { filters.push(r => vs.includes(r[c])); return q; },
    is(c, v) { filters.push(r => (v === null ? r[c] === null || r[c] === undefined : r[c] === v)); return q; },
    match(o) { for (const [c, v] of Object.entries(o)) q.eq(c, v); return q; },
    filter(c, o, v) { return o === 'eq' ? q.eq(c, v) : q; },
    order(c, o = {}) { sorts.push([c, o.ascending === false ? -1 : 1]); return q; },
    range(a, b) { from = a; to = b; return q; },
    limit(k) { to = from + k - 1; return q; },
    maybeSingle() { single = true; return q; },
    single() { single = true; return q; },
    upsert(p, o = {}) { op = 'upsert'; payload = p; conflict = o.onConflict || PK[table] || 'id'; ignoreDup = !!o.ignoreDuplicates; return q; },
    insert(p) { op = 'insert'; payload = p; return q; },
    update(p) { op = 'update'; payload = p; return q; },
    delete() { op = 'delete'; return q; },
    then(res, rej) { return Promise.resolve().then(run).then(res, rej); },
  };
  function run() {
    const all = rows(table), now = new Date().toISOString();
    let out;
    if (op === 'select') {
      out = all.filter(match);
      if (sorts.length) out = [...out].sort((a, b) => { for (const [c, d] of sorts) { const x = cmp(a[c], b[c]); if (x) return x * d; } return 0; });
      out = out.slice(from, to + 1).map(r => structuredClone(r));
    } else if (op === 'upsert' || op === 'insert') {
      const list = Array.isArray(payload) ? payload : [payload], keys = (conflict || 'id').split(',').map(s => s.trim());
      out = [];
      for (const p of list) {
        const row = { ...p }; if (row.id === undefined && !PK[table]) row.id = uuid();
        const hit = op === 'upsert' ? all.find(r => keys.every(k => r[k] === row[k])) : null;
        if (hit) { if (!ignoreDup) Object.assign(hit, row, { server_updated_at: now }); out.push(hit); }
        else { const n = { ...row, server_updated_at: now }; all.push(n); out.push(n); }
      }
      save();
    } else if (op === 'update') {
      out = all.filter(match); for (const r of out) Object.assign(r, payload, { server_updated_at: now }); save();
    } else {
      out = all.filter(match); const keep = all.filter(r => !match(r)); load().tables[table] = keep; save();
    }
    return { data: single ? (out[0] ?? null) : out, error: null, count: out.length, status: 200 };
  }
  return q;
}

const SESSION_KEY = 'exp-demo-session';
export function createClient() {
  let session = null; try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { /* none */ }
  return {
    auth: {
      async signInWithPassword({ email, password }) {
        if (!email || !password) return { data: null, error: { message: 'Isi email dan password (demo: password apa saja).' } };
        session = { access_token: 'demo', user: { id: 'demo-user', email } }; localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        const me = rows('exp_profile').find(p => p.user_id === 'demo-user'); if (me) { me.email = email; save(); }
        return { data: { user: session.user, session }, error: null };
      },
      async getSession() { return { data: { session }, error: null }; },
      async getUser() { return { data: { user: session?.user ?? null }, error: null }; },
      async refreshSession() { return { data: { session }, error: null }; },
      async signOut() { session = null; localStorage.removeItem(SESSION_KEY); return { error: null }; },
      onAuthStateChange() { return { data: { subscription: { unsubscribe() {} } } }; },
    },
    from: query,
    schema: () => ({ from: query, rpc: async () => ({ data: [], error: null }) }),
    async rpc(fn, args = {}) {
      if (fn === 'exp_admin_upsert_profile') {
        const uid = args.p_user_id || args.user_id, list = rows('exp_profile'), hit = list.find(p => p.user_id === uid);
        const patch = Object.fromEntries(Object.entries(args).map(([k, v]) => [k.replace(/^p_/, ''), v]));
        if (hit) Object.assign(hit, patch); else list.push({ user_id: uid || uuid(), is_active: true, ...patch });
        save();
      }
      return { data: null, error: null };
    },
    functions: { async invoke() { return { data: null, error: { message: 'Membuat akun login tidak tersedia di versi demo.' } }; } },
    storage: { from: () => ({
      upload: async () => ({ data: {}, error: null }),
      createSignedUrl: async () => ({ data: { signedUrl: '' }, error: null }),
      remove: async () => ({ data: [], error: null }),
    }) },
  };
}
