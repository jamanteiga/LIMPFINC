import { chromium } from 'playwright';
const D = new URL('.', import.meta.url).pathname;
import * as fs from "fs"; globalThis.__fs = fs;
const store = {}; const T = t => (store[t] = store[t] || new Map());
async function rem(js) { const st = JSON.parse(js); const tab = T(st.t);
  if (!st.uid) return JSON.stringify({ data: null, error: { message: 'no auth', code: '42501' } });
  if (st.op === 'select') { let rows = [...tab.values()].filter(r => r.user_id === st.uid); if (st.filt) rows = rows.filter(r => st.filt.v.includes(r[st.filt.k])); if (st.cols !== '*') { const c = st.cols.split(','); rows = rows.map(r => Object.fromEntries(c.map(k => [k, r[k]]))); } return JSON.stringify({ data: JSON.parse(JSON.stringify(rows)), count: rows.length, error: null }); }
  if (st.op === 'upsert') { const key = st.conf || 'id'; const row = { ...st.row, user_id: st.uid }; tab.set(row[key], row); return JSON.stringify({ data: null, error: null }); }
  if (st.op === 'delete') { for (const v of st.filt.v) { tab.delete(v); if (st.t === 'fincas') for (const tt of ['trabajos', 'fotos']) for (const [k, r] of T(tt)) if (r.finca_id === v) T(tt).delete(k); } return JSON.stringify({ data: null, error: null }); } }
const br = await chromium.launch();
const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block', acceptDownloads: true });
await ctx.exposeFunction('__rem', rem);
const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.route('**/cdnjs.cloudflare.com/**', r => { const u = r.request().url(); if (u.includes('jspdf')) return r.fulfill({ path: D + '../lib/jspdf.umd.min.js', contentType: 'application/javascript' }); if (u.includes('three')) return r.fulfill({ path: D + '../lib/three.min.js', contentType: 'application/javascript' }); r.fulfill({ path: D + '../lib/' + (u.endsWith('.css') ? 'leaflet.css' : 'leaflet.js') }); });
await pg.route('**/clipper-lib**', r => r.fulfill({ path: D + '../lib/clipper.js', contentType: 'application/javascript' }));
await pg.route(/supabase-js|lib\/supabase\.js/, r => r.fulfill({ path: D + 'datos/mocksb.js', contentType: 'application/javascript' }));
await pg.route('**/api.open-meteo.com/**', r => { const days = 7, t = [...Array(days)].map((_, i) => new Date(Date.now() + (i - 2) * 864e5).toISOString().slice(0, 10));
  r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ daily: { time: t, weather_code: [61, 3, 0, 2, 63, 0, 1], temperature_2m_max: [16, 17, 19, 20, 15, 18, 21], temperature_2m_min: [9, 10, 11, 12, 10, 9, 11], precipitation_sum: [12, 6, 0, 0.4, 9, 0, 0], precipitation_probability_max: [90, 60, 5, 30, 85, 10, 0], wind_speed_10m_max: [20, 15, 10, 38, 25, 12, 8], wind_gusts_10m_max: [40, 30, 20, 60, 45, 25, 15] } }) }); });
await pg.route('**/sigpac-hubcloud.es/**', r => { const u = new URL(r.request().url()); (globalThis.__sq = globalThis.__sq || []).push(u.pathname.split('/').slice(-1)[0] + u.search);
  const sq = (x0, y0, w, h) => [[[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h], [x0, y0]]];
  const F = (par, rec, g, k) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: g }, properties: { dn_pk: k, provincia: 15, municipio: 1, agregado: 0, zona: 0, poligono: 501, parcela: par, recinto: rec } });
  const ALL = [F(103, 1, sq(-8.2910, 43.2150, 0.0010, 0.0006), 1), F(103, 2, sq(-8.2900, 43.2150, 0.0006, 0.0006), 2), F(103, 3, sq(-8.2910, 43.2156, 0.0016, 0.00003), 3), F(104, 1, sq(-8.2910, 43.2140, 0.0016, 0.0010), 4)];
  if (u.pathname.includes('recinfo')) { const seg = u.pathname.split('/'), rec = parseInt(seg.pop()); const par = +seg.pop(); return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify([{ uso_sigpac: rec === 3 ? 'CA' : par === 104 ? 'TA' : 'FO', superficie: 0.1 }]) }); }
  let feats = ALL; const pa = u.searchParams.get('parcela'); if (pa) feats = ALL.filter(f => f.properties.parcela === +pa);
  r.fulfill({ contentType: 'application/geo+json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ type: 'FeatureCollection', features: feats }) }); });
await pg.route(/openstreetmap|opentopomap/, r => r.fulfill({ path: D + 'datos/foto.jpg', contentType: 'image/jpeg' }));
await pg.addInitScript(() => { let cb = null; navigator.geolocation.watchPosition = s => { cb = s; return 1; }; navigator.geolocation.clearWatch = () => {};
  Object.defineProperty(window, 'speechSynthesis', { value: { speak(u) { (window.__said = window.__said || []).push(u.text); }, cancel() {}, getVoices: () => [], pending: false } }); window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  window.__f = (lat, lon, ts) => cb && cb({ coords: { latitude: lat, longitude: lon, accuracy: 4, altitude: window.__alt ?? null, altitudeAccuracy: 3 }, timestamp: ts || Date.now() }); });
await pg.goto('http://localhost:8765/'); await pg.waitForTimeout(400);
await pg.fill('#lMail', 'j@x.es'); await pg.fill('#lPass', 'ok'); await pg.click('#lGo'); await pg.waitForTimeout(1500);
const t0 = new Date(2026, 10, 27, 9, 5).getTime();
await pg.evaluate(async t0 => { const { Geo, DB, Planner, S } = window.LIMPFINC; const P = Geo.proj(43.22, -8.29), ll = xy => Geo.toLL(xy, P);
  const f = { id: 'g', nombre: 'A Gándará', tipo: 'abierta', creada: 1, exclusiones: [], linde: { coords: ll([[0, 0], [100, 0], [100, 60], [0, 60]]) } }; f.plan = Planner.plan(f, S, {}); f.plan.fecha = t0 - 3600e3; await DB.put(f);
  const pts = []; for (let i = 0; i < 40; i++) { const q = ll([[2 + i * 2.4, 3]])[0]; pts.push([q[0], q[1], 3.5, t0 + i * 2000, 1]); }
  await DB.tPut({ id: 't1', fincaId: 'g', num: 1, inicio: t0, fin: t0 + 80e3, estado: 'cerrado', sesiones: [{ ini: t0, fin: t0 + 80e3, pts }] }); }, t0);
await pg.evaluate(async () => { await openFinca('g'); }); await pg.waitForTimeout(600);
const out = []; await pg.evaluate(() => { const o = window.download; window.__names = []; });
const dl = async fn => { const [d] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), fn()]); return { n: d.suggestedFilename(), s: fs.readFileSync(await d.path(), 'utf8') }; };
// plan teórico desde el menú del plan
await pg.evaluate(() => planMenu()); await pg.waitForTimeout(300);
out.push('menú plan: ' + await pg.evaluate(() => !!document.getElementById('pExp')));
await pg.evaluate(() => document.getElementById('pExp').click()); await pg.waitForTimeout(300);
for (const k of ['gpx', 'kml', 'dxf', 'geojson', 'csv']) { const r = await dl(() => pg.click(`[data-x="${k}"]`)); out.push(`plan ${k}: ${r.n} ${r.s.length > 200}`); if (k === 'geojson') { const j = JSON.parse(r.s); out.push('geojson plan tramos: ' + (j.features.filter(x => x.properties.capa === 'plan').length > 3)); } if (k === 'csv') out.push('csv plan cab: ' + r.s.split('\n')[0].replace('﻿', '')); }
// plan de trabajo desde la hoja Exportar de la finca
await pg.evaluate(() => exportSheet()); await pg.waitForTimeout(500);
out.push('exportar: ' + await pg.evaluate(() => !!document.getElementById('xPlan') && !!document.getElementById('xTrab')));
await pg.evaluate(() => document.getElementById('xTrab').click()); await pg.waitForTimeout(500);
for (const k of ['gpx', 'kml', 'dxf', 'geojson', 'csv']) { const r = await dl(() => pg.click(`[data-x="${k}"]`)); out.push(`trabajo ${k}: ${r.n} ${r.s.length > 200}`); if (k === 'geojson') { const j = JSON.parse(r.s); out.push('geojson trabajo: ' + j.features.some(x => x.properties.capa === 'trabajo')); } if (k === 'csv') out.push('csv trabajo filas: ' + (r.s.trim().split('\n').length - 1)); }
out.push("nombres: " + JSON.stringify(await pg.evaluate(() => [...document.querySelectorAll(".toast,#toast")].map(e => e.textContent)))); // durante el trabajo: botón 📤 del panel y ⋯ de la cabecera
await pg.evaluate(() => closeSheet());
await pg.evaluate(() => { const c = cur.linde.coords[0]; __f(c[0] + 0.00005, c[1] + 0.00005); });
await pg.evaluate(() => { const c = incCfg(); c.g0 = [0, -9.81, 0]; c.g0Fecha = Date.now(); });   // 0° ya fijado hoy
await pg.evaluate(() => startWork(null)); await pg.waitForTimeout(800); await pg.evaluate(() => closeSheet());
await pg.click('#wPause'); await pg.waitForTimeout(300);
await pg.evaluate(async () => { const c = cur.linde.coords[0]; for (let i = 0; i < 30; i++) { __f(c[0] + 0.00003, c[1] + 0.00003 + i * 0.000005, Date.now()); await new Promise(r => setTimeout(r, 250)); } });
await pg.screenshot({ path: 'z08_panel.png' });
await pg.click('#hRight'); await pg.waitForTimeout(300);
out.push('⋯ en trabajo: ' + await pg.evaluate(() => !!document.getElementById('ewTrab')));
await pg.evaluate(() => closeSheet()); await pg.click('#wExp'); await pg.waitForTimeout(300);
await pg.click('#ewTrab'); await pg.waitForTimeout(500);
{ const r = await dl(() => pg.click('[data-x="csv"]')); const nTr = r.s.trim().split('\n').length - 1; out.push('en curso csv: ' + /^A_Gandara_plan_\d{4}-\d\d-\d\d_\d\d-\d\d_trabajo\.csv$/.test(r.n) + ' puntos = en curso ' + (nTr > 3 && nTr === await pg.evaluate(() => work.trab.sesiones.reduce((a, x) => a + x.pts.length, 0)))); }
{ const r = await dl(() => pg.click('[data-x="gpx"]')); out.push('en curso gpx: ' + r.s.includes('<trkpt')); }
out.push('sigue trabajando: ' + await pg.evaluate(() => !!work));
console.log(out.join('\n'));
const malos = out.filter(l => /false|undefined|NaN|: download /.test(l) || (/^(plan|trabajo) \w+:/.test(l) && !/A_Gandara_plan_(2026-11-27_08-05|2026-11-27_09-05_trabajo)\./.test(l)));
console.log('errores:', JSON.stringify(errs.concat(malos)));
await br.close();
