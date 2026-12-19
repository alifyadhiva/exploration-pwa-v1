// Dummy dataset for the public demo build (EXP_DEMO=1). Every value here is invented.
// Deterministic (seeded) so the demo looks the same on every visit, but dates are anchored to today
// so the dashboard always shows recent activity. Shape follows supabase/migrations (site schema).

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const DEMO_SITE = 'DEMO';

export function buildDataset(now = new Date()) {
  const r = rng(20261219);
  const between = (a, b) => a + (b - a) * r();
  const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  let n = 0;
  const id = () => `d3m00000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
  const day = k => { const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };
  const ts = k => `${day(k)}T08:00:00Z`;

  const T = { exp_collar: [], exp_drill_progress: [], exp_dist_hour: [], exp_sample: [], exp_weekly_plan: [], exp_rig: [], exp_prospect: [],
    exp_code_list: [], exp_assay: [], exp_survey: [], exp_crm: [], exp_setting: [], exp_profile: [], exp_role_def: [], exp_iup: [] };

  // ---------- master data ----------
  T.exp_rig.push(
    { rig_id: 'RIG-01', rig_name: 'Jacro 175 #1', rig_type: 'DD', description: 'Demo rig', is_active: true },
    { rig_id: 'RIG-02', rig_name: 'Jacro 175 #2', rig_type: 'DD', description: 'Demo rig', is_active: true },
    { rig_id: 'RIG-03', rig_name: 'YBM-05', rig_type: 'DD', description: 'Demo rig', is_active: true },
  );
  const PROSPECTS = [
    { code: 'BKT', name: 'Bukit Utara', lat: -3.1000, lon: 121.1000 },
    { code: 'LMB', name: 'Lembah Timur', lat: -3.1080, lon: 121.1120 },
    { code: 'TNJ', name: 'Tanjung Selatan', lat: -3.1180, lon: 121.0980 },
  ];
  for (const p of PROSPECTS) T.exp_prospect.push({ prospect_code: p.code, prospect_name: p.name, description: 'Demo prospect', is_active: true });

  const cl = (list, code, label, sort_order, meta = {}) => T.exp_code_list.push({ list_code: list, code, label, sort_order, is_active: true, meta, description: null });
  cl('hole_type', 'DD', 'Diamond', 10, { is_coring: true }); cl('hole_type', 'AG', 'Auger', 20);
  cl('collar_status', 'planned', 'Planned', 10, { is_plan: true, map_class: 'planned' });
  cl('collar_status', 'drilling', 'Drilling', 20, { requires_asbuilt: true, map_class: 'coh' });
  cl('collar_status', 'completed', 'Completed', 30, { requires_asbuilt: true, requires_total_depth: true, map_class: 'eoh' });
  cl('collar_status', 'abandoned', 'Abandoned', 40, { hide_from_progress: true, map_class: 'eoh' });
  cl('shift', 'DAY', 'Day', 10); cl('shift', 'NIGHT', 'Night', 20);
  [['TS', 'Topsoil', 5], ['LIM', 'Limonit', 10], ['TRN', 'Transisi', 20], ['SAP', 'Saprolit', 30], ['BRK', 'Bedrock', 40]].forEach(([c, l, s]) => cl('layer', c, l, s));
  [['DRILLING', 'Drilling', 10], ['MOVE_SETUP', 'Moving/Setup', 20], ['SURVEY_LOG', 'Survey/Logging', 30], ['STANDBY', 'Standby/BD/Weather', 40], ['BREAK', 'Break', 60]].forEach(([c, l, s]) => cl('activity', c, l, s));
  [['RAIN', 'Hujan', 10], ['RIG_BREAKDOWN', 'Breakdown rig', 20], ['WAIT_WATER', 'Tunggu air', 30], ['ACCESS', 'Akses/jalan', 70], ['OTHER', 'Lainnya', 99]].forEach(([c, l, s]) => cl('downtime_reason', c, l, s));
  [['NORMAL', 'Normal', 10], ['DUPLICATE', 'Duplicate', 20], ['CRM', 'CRM', 30], ['BLANK', 'Blank', 40]].forEach(([c, l, s]) => cl('sample_type', c, l, s));
  [['PENDING', 'Pending', 10], ['SENT', 'Sent', 20], ['ANALYZED', 'Analyzed', 30]].forEach(([c, l, s]) => cl('sample_status', c, l, s));

  T.exp_setting.push({ key: 'utm_zone', value: 51, updated_at: ts(-90) }, { key: 'utm_hemisphere', value: 'S', updated_at: ts(-90) });
  T.exp_role_def.push(
    { role: 'super_admin', label: 'Super admin', description: 'Demo: full access', can_write: true, can_admin: true, can_super: true, is_active: true },
    { role: 'site_admin', label: 'Site admin', description: null, can_write: true, can_admin: true, can_super: false, is_active: true },
    { role: 'geologist', label: 'Geologist', description: null, can_write: true, can_admin: false, can_super: false, is_active: true },
    { role: 'viewer', label: 'Viewer', description: null, can_write: false, can_admin: false, can_super: false, is_active: true },
  );
  T.exp_profile.push(
    { user_id: 'demo-user', full_name: 'Demo Geologist', role: 'super_admin', is_active: true, email: 'demo@example.com', input_forms: null },
    { user_id: 'demo-u2', full_name: 'Field Geologist A', role: 'geologist', is_active: true, email: 'geo.a@example.com', input_forms: null },
    { user_id: 'demo-u3', full_name: 'HO Viewer', role: 'viewer', is_active: true, email: 'viewer@example.com', input_forms: null },
  );
  T.exp_crm.push(
    { id: id(), crm_name: 'OREAS 182b', analyte: 'Ni', certified_value: 0.757, sd: 0.018, unit: '%', source: 'Demo certificate', is_deleted: false },
    { id: id(), crm_name: 'OREAS 182b', analyte: 'Fe2O3', certified_value: 32.78, sd: 0.283, unit: '%', source: 'Demo certificate', is_deleted: false },
    { id: id(), crm_name: 'OREAS 190', analyte: 'Ni', certified_value: 1.84, sd: 0.035, unit: '%', source: 'Demo certificate', is_deleted: false },
  );

  // ---------- collars: a 50 m grid per prospect ----------
  const DEG = 50 / 111320;   // ~50 m in degrees
  const holes = [];
  let seq = 0;
  PROSPECTS.forEach((p, pi) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      seq++;
      const hole_id = `DMO-DD-${String(seq).padStart(4, '0')}`;
      const lat = p.lat - i * DEG, lon = p.lon + j * DEG;
      const elev = round(between(140, 220) - pi * 25 - i * 3, 1);
      const depth = Math.round(between(18, 34));
      // ~60% completed, a few drilling, the rest planned (TNJ mostly planned)
      const u = r();
      const status = pi === 2 ? (u < 0.25 ? 'completed' : u < 0.35 ? 'drilling' : 'planned') : (u < 0.72 ? 'completed' : u < 0.84 ? 'drilling' : 'planned');
      holes.push({ hole_id, prospect: p.code, lat, lon, elev, depth, status });
    }
  });
  // keep three holes in progress (one per rig) so the dashboard shows active drilling
  for (const k of [7, 22, 34]) if (holes[k]) holes[k].status = 'drilling';
  const inclined = new Set(['DMO-DD-0006', 'DMO-DD-0011']);

  // drilling order: completed holes first, then drilling ones, spread over the last ~75 days across 3 rigs
  const order = [...holes.filter(h => h.status === 'completed'), ...holes.filter(h => h.status === 'drilling')];
  const rigs = T.exp_rig.map(x => x.rig_id);
  const rigDay = { 'RIG-01': -41, 'RIG-02': -39, 'RIG-03': -37 };
  let sampleSeq = 0, batchSeq = 0;
  const batches = [];

  order.forEach((h, k) => {
    const rig = rigs[k % rigs.length];
    const target = h.status === 'completed' ? h.depth : Math.round(h.depth * between(0.35, 0.7));
    // laterite profile depths
    const ts_ = 1, lim = Math.round(between(6, 11)), trn = lim + Math.round(between(1, 3)), sap = trn + Math.round(between(5, 10));
    const layerAt = m => (m < ts_ ? 'TS' : m < lim ? 'LIM' : m < trn ? 'TRN' : m < sap ? 'SAP' : 'BRK');
    h.layerAt = layerAt; h.drilled = target;
    let from = 0, d = Math.min(rigDay[rig], 0), last = d;
    h.start = d;
    while (from < target) {
      for (const shift of ['DAY', 'NIGHT']) {
        if (from >= target) break;
        const rain = r() < 0.18, brk = !rain && r() < 0.06;
        const adv = Math.min(target - from, Math.round(between(rain ? 2 : 4, rain ? 5 : 9) * 2) / 2);
        const to = round(from + adv, 1);
        const rec = layerAt(from) === 'LIM' ? between(88, 99) : layerAt(from) === 'BRK' ? between(70, 92) : between(80, 96);
        T.exp_drill_progress.push({ id: id(), work_date: day(d), shift, rig_id: rig, hole_id: h.hole_id, from_m: from, to_m: to, meters: round(adv, 1),
          downtime_hours: rain ? round(between(1, 4), 1) : brk ? round(between(2, 6), 1) : 0, downtime_reason: rain ? 'RAIN' : brk ? 'RIG_BREAKDOWN' : null,
          core_len_m: round(adv * rec / 100, 2), core_recovery_pct: round(rec, 1), layer: layerAt(from), remarks: null, photo_path: null,
          is_deleted: false, created_at: ts(d), updated_at: ts(d), server_updated_at: ts(d) });
        from = to;
      }
      // rig hours for the day
      const drillH = round(between(14, 19), 1), moveH = from >= target ? 3 : round(between(0, 1.5), 1);
      const acts = [['DRILLING', drillH, round(drillH * between(9, 13), 0)], ['MOVE_SETUP', moveH, null], ['SURVEY_LOG', round(between(0.5, 1.5), 1), null], ['BREAK', 2, null]];
      const stby = round(Math.max(0, 24 - acts.reduce((s, a) => s + a[1], 0)), 1);
      if (stby > 0) acts.push(['STANDBY', stby, null]);
      let clock = 6 * 60;
      for (const [activity, hours, fuel] of acts) {
        if (!hours) continue;
        const f = clock, t2 = (clock + hours * 60) % 1440; clock += hours * 60;
        const hhmm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}:00`;
        T.exp_dist_hour.push({ id: id(), work_date: day(d), rig_id: rig, from_time: hhmm(f), to_time: hhmm(t2), hours, activity,
          fuel_l: fuel, polymer_l: activity === 'DRILLING' ? round(between(5, 20), 0) : null, oil_hyd_l: activity === 'DRILLING' && r() < 0.2 ? round(between(5, 15), 0) : null,
          remarks: null, is_deleted: false, created_at: ts(d), updated_at: ts(d), server_updated_at: ts(d) });
      }
      last = d; d = Math.min(d + 1, 0);
    }
    h.end = last; rigDay[rig] = last + 1 + (r() < 0.3 ? 1 : 0);

    // collar row
    T.exp_collar.push({ id: id(), hole_id: h.hole_id, hole_type: 'DD', prospect: h.prospect, status: h.status,
      planned_lat: round(h.lat, 7), planned_lon: round(h.lon, 7), planned_elev: h.elev, planned_depth_m: h.depth,
      asbuilt_lat: round(h.lat + between(-1, 1) / 111320, 7), asbuilt_lon: round(h.lon + between(-1, 1) / 111320, 7), asbuilt_elev: round(h.elev + between(-0.5, 0.5), 1),
      gps_accuracy_m: round(between(2, 6), 1), total_depth_m: h.status === 'completed' ? h.drilled : null,
      dip_deg: inclined.has(h.hole_id) ? -60 : -90, azimuth_deg: inclined.has(h.hole_id) ? 90 : 0, photo_path: null, remarks: null,
      is_deleted: false, created_at: ts(h.start), updated_at: ts(h.end), server_updated_at: ts(h.end) });
    if (inclined.has(h.hole_id)) for (const dm of [6, 12, 18, 24].filter(x => x <= h.drilled))
      T.exp_survey.push({ id: id(), hole_id: h.hole_id, depth_m: dm, dip_deg: round(-60 + between(-2, 2), 1), azimuth_deg: round(90 + between(-3, 3), 1), method: 'Gyro', survey_date: day(h.end), remarks: null, is_deleted: false });

    // samples per 1 m; completed holes older than ~3 weeks are analysed
    const analysed = h.status === 'completed' && h.end < -13, sent = h.status === 'completed' && !analysed;
    const batch = analysed || sent ? `DEMO/LAB/${String(Math.floor(batchSeq++ / 3) + 1).padStart(3, '0')}` : null;
    if (batch && !batches.includes(batch)) batches.push(batch);
    for (let m = 0; m < h.drilled; m++) {
      const sample_no = `DMO${String(++sampleSeq).padStart(5, '0')}`;
      const to_m = Math.min(m + 1, h.drilled);
      T.exp_sample.push({ id: id(), sample_no, hole_id: h.hole_id, from_m: m, to_m, sample_type: 'NORMAL', status: analysed ? 'ANALYZED' : sent ? 'SENT' : 'PENDING',
        sampled_date: day(h.end), sent_date: analysed || sent ? day(Math.min(h.end + 2, 0)) : null, lab: analysed || sent ? 'Demo Lab' : null, batch_id: batch,
        remarks: null, is_deleted: false, created_at: ts(h.end), updated_at: ts(h.end), server_updated_at: ts(h.end) });
      if (!analysed) continue;
      const L = layerAt(m);
      const g = { TS: [0.6, 38, 1.5, 6, 0.04], LIM: [1.25, 46, 1.8, 4, 0.11], TRN: [1.6, 30, 8, 22, 0.07], SAP: [1.85, 14, 21, 39, 0.03], BRK: [0.32, 7, 33, 41, 0.01] }[L];
      const a = { id: id(), hole_id: h.hole_id, from_m: m, to_m, sample_no, layer: L, ni_pct: round(Math.max(0.05, g[0] * between(0.8, 1.2)), 3), co_pct: round(g[4] * between(0.7, 1.3), 3),
        fe_pct: round(g[1] * between(0.85, 1.15), 2), mgo_pct: round(g[2] * between(0.8, 1.2), 2), sio2_pct: round(g[3] * between(0.85, 1.15), 2), extra: {},
        sample_type: 'NORMAL', batch_id: batch, lab: 'Demo Lab', certificate_no: batch.replace('DEMO/LAB/', 'CERT-'), crm_name: null, crm_element: null, crm_expected: null,
        duplicate_type: null, duplicate_of_sample_no: null, source_type: 'pdf', source_file: 'demo.pdf', remarks: null,
        received_date: day(h.end + 3), tested_date: day(h.end + 8), reported_date: day(h.end + 12), is_deleted: false,
        created_at: ts(h.end + 12), updated_at: ts(h.end + 12), server_updated_at: ts(h.end + 12) };
      T.exp_assay.push(a);
      // QAQC insertions: field duplicate every 20 m, pulp duplicate every 25 m
      if (sampleSeq % 20 === 0) T.exp_assay.push({ ...a, id: id(), sample_no: `${sample_no}-FD`, sample_type: 'DUPLICATE', duplicate_type: 'FD', duplicate_of_sample_no: sample_no, ni_pct: round(a.ni_pct * between(0.9, 1.1), 3), fe_pct: round(a.fe_pct * between(0.93, 1.07), 2) });
      if (sampleSeq % 25 === 0) T.exp_assay.push({ ...a, id: id(), sample_no: `${sample_no}-PD`, sample_type: 'DUPLICATE', duplicate_type: 'PD', duplicate_of_sample_no: sample_no, ni_pct: round(a.ni_pct * between(0.96, 1.04), 3), fe_pct: round(a.fe_pct * between(0.97, 1.03), 2) });
    }
  });

  // standards and blanks per lab batch (one deliberately out of tolerance so the QC tab has something to flag)
  batches.forEach((b, i) => {
    const base = { hole_id: null, from_m: null, to_m: null, layer: null, co_pct: null, mgo_pct: null, sio2_pct: null, batch_id: b, lab: 'Demo Lab', certificate_no: b.replace('DEMO/LAB/', 'CERT-'),
      crm_element: null, crm_expected: null, duplicate_type: null, duplicate_of_sample_no: null, source_type: 'pdf', source_file: 'demo.pdf', remarks: null,
      reported_date: day(-20 + i), is_deleted: false, created_at: ts(-20 + i), updated_at: ts(-20 + i), server_updated_at: ts(-20 + i) };
    T.exp_assay.push({ ...base, id: id(), sample_no: `BLANK-${i + 1}`, sample_type: 'BLANK', crm_name: null, ni_pct: round(i === 2 ? 0.07 : between(0.003, 0.02), 3), fe_pct: round(between(0.4, 1.2), 2), extra: {} });
    const z = i === 4 ? 3.4 : between(-1.6, 1.6);
    T.exp_assay.push({ ...base, id: id(), sample_no: `OREAS182B-${i + 1}`, sample_type: 'CRM', crm_name: 'OREAS 182b', ni_pct: round(0.757 + z * 0.018, 3), fe_pct: round(22.9 + between(-0.3, 0.3), 2), extra: { fe2o3_pct: round(32.78 + between(-1.5, 1.5) * 0.283, 2) } });
    T.exp_assay.push({ ...base, id: id(), sample_no: `OREAS190-${i + 1}`, sample_type: 'CRM', crm_name: 'OREAS 190', ni_pct: round(1.84 + between(-1.8, 1.8) * 0.035, 3), fe_pct: round(between(14, 15), 2), extra: {} });
  });

  // weekly plan: Mondays of the last 12 weeks and the next 2
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const monday = (today.getUTCDay() + 6) % 7;
  for (let w = -11; w <= 2; w++) {
    const k = -monday + w * 7;
    T.exp_weekly_plan.push({ id: id(), week_start: day(k), plan_m: Math.round(between(160, 230) / 10) * 10, plan_holes: Math.round(between(5, 8)), remarks: null, is_deleted: false, created_at: ts(k), updated_at: ts(k), server_updated_at: ts(k) });
  }

  // planned collars (no as-built yet)
  for (const h of holes.filter(x => x.status === 'planned'))
    T.exp_collar.push({ id: id(), hole_id: h.hole_id, hole_type: 'DD', prospect: h.prospect, status: 'planned', planned_lat: round(h.lat, 7), planned_lon: round(h.lon, 7), planned_elev: h.elev,
      planned_depth_m: h.depth, asbuilt_lat: null, asbuilt_lon: null, asbuilt_elev: null, gps_accuracy_m: null, total_depth_m: null, dip_deg: -90, azimuth_deg: 0, photo_path: null, remarks: null,
      is_deleted: false, created_at: ts(-80), updated_at: ts(-80), server_updated_at: ts(-80) });

  // IUP boundary around all prospects (demo only)
  const pad = 0.004;
  const lats = holes.map(h => h.lat), lons = holes.map(h => h.lon);
  const [s, nn, w, e] = [Math.min(...lats) - pad, Math.max(...lats) + pad, Math.min(...lons) - pad, Math.max(...lons) + pad];
  T.exp_iup.push({ id: id(), name: 'IUP Demo', geojson: { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { name: 'IUP Demo' }, geometry: { type: 'Polygon', coordinates: [[[w, s], [e, s], [e, nn], [w, nn], [w, s]]] } }] }, updated_at: ts(-90) });

  return T;
}
