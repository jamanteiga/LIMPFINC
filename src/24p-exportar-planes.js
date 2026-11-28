'use strict';
/* =========================================================
   v2.9.3 — Exportar el plan teórico y el plan de trabajo (ruta real)
   Nombre: NombreFinca_plan_AAAA-MM-DD_HH-MM (teórico) · NombreFinca_plan_AAAA-MM-DD_HH-MM_trabajo (de trabajo)
   La fecha y hora son las del cálculo del plan o las del inicio del trabajo.
   ========================================================= */
const dosD = n => String(n).padStart(2, '0');
function nomArchivo(f, tipo, ts) {
  const d = new Date(ts || Date.now());
  return `${safeName(f.nombre)}_plan_${d.getFullYear()}-${dosD(d.getMonth() + 1)}-${dosD(d.getDate())}_${dosD(d.getHours())}-${dosD(d.getMinutes())}${tipo === 'trabajo' ? '_trabajo' : ''}`;
}
const FMT_EXP = [
  ['gpx', '🛰 GPX', 'Para seguirlo en TopoGPS, OsmAnd o Garmin.', 'application/gpx+xml'],
  ['kml', '🌍 KML', 'QGIS, gvSIG, Marble y visores GIS.', 'application/vnd.google-earth.kml+xml'],
  ['dxf', '📐 DXF', 'AutoCAD: ETRS89 / UTM, capas separadas.', 'application/dxf'],
  ['geojson', '🧩 GeoJSON', 'Con tipo, orden y longitud de cada tramo.', 'application/geo+json'],
  ['csv', '📄 CSV', 'Puntos para hoja de cálculo (LibreOffice, Excel).', 'text/csv;charset=utf-8']
];
// GeoJSON común: linde, exclusiones, plan y/o trabajo real
function geojsonPlan({ f, plan, t, real, meta }) {
  const L_ = ll => ll.map(p => [p[1], p[0]]), F = (geom, props) => ({ type: 'Feature', geometry: geom, properties: props });
  const fs = [F({ type: 'Polygon', coordinates: [L_([...f.linde.coords, f.linde.coords[0]])] }, { capa: 'linde', finca: f.nombre })];
  (f.exclusiones || []).forEach(e => fs.push(F({ type: 'Polygon', coordinates: [L_([...e.coords, e.coords[0]])] }, { capa: 'exclusion', nombre: e.nombre })));
  if (plan) plan.parts.forEach((p, i) => fs.push(F({ type: 'LineString', coordinates: L_(p.ll) }, { capa: 'plan', orden: i + 1, tipo: p.type, longitud_m: Math.round(Geo.lenLL(p.ll) * 10) / 10 })));
  (real || []).forEach((run, i) => fs.push(F({ type: 'LineString', coordinates: L_(run.map(q => q.ll)) }, { capa: 'trabajo', tramo: i + 1, inicio: t ? new Date(t.inicio).toISOString() : null })));
  return JSON.stringify({ type: 'FeatureCollection', name: meta.nombre, properties: meta, features: fs }, null, 1);
}
function csvPlan(plan) {
  let s = '﻿orden;tipo;punto;lat;lon;distancia_acumulada_m\n', acc = 0, prev = null;
  plan.parts.forEach((p, i) => p.ll.forEach((q, j) => { if (prev) acc += Geo.lenLL([prev, q]); prev = q; s += `${i + 1};${p.type};${j + 1};${q[0]};${q[1]};${String(Math.round(acc * 10) / 10).replace('.', ',')}\n`; }));
  return s;
}
function csvTrabajo(t) {
  let s = '﻿sesion;fecha_hora;lat;lon;precision_m;apero\n';
  t.sesiones.forEach((x, i) => x.pts.forEach(p => { s += `${i + 1};${new Date(p[3]).toLocaleString('es-ES')};${p[0]};${p[1]};${String(p[2]).replace('.', ',')};${p[4] ? 'trabajo' : 'levantado'}\n`; }));
  return s;
}
// plan teórico: el activo o uno de «Planes guardados»
function exportarPlanSheet(r) {
  const f = cur, plan = r ? r.plan : f.plan; if (!plan) return toast('Esta finca no tiene plan');
  const nombre = r ? nomPlan(r) : (f.planId && planesCache.get(f.planId) ? nomPlan(planesCache.get(f.planId)) : 'Plan'), ts = plan.fecha || (r && r.fecha) || Date.now();
  const base = nomArchivo(f, 'plan', ts), st = plan.stats;
  sheet(`<h3>📤 Exportar ${esc(nombre)}</h3>
    <div class="note">Plan teórico de ${esc(f.nombre)} · ${fFecha(ts)} · ${fmtH(st.t.total / 3600)} · ${st.nPasadas} pasadas · ${fmt(st.L.total, 0)} m.<br>Nombre del fichero: <b>${esc(base)}</b></div>
    ${FMT_EXP.map(([k, t, d]) => `<button class="opt" data-x="${k}">${t}<small>${d}</small></button>`).join('')}`,
    sh => sh.querySelectorAll('[data-x]').forEach(b => b.onclick = () => {
      const k = b.dataset.x, [, , , mime] = FMT_EXP.find(x => x[0] === k), f2 = { ...f, nombre: f.nombre + ' · ' + nombre, plan };
      const txt = k === 'gpx' ? buildGPX({ f: f2, t: null }) : k === 'kml' ? buildKML({ f: f2, t: null, real: [] }) : k === 'dxf' ? buildDXF({ f: f2, real: [] })
        : k === 'geojson' ? geojsonPlan({ f, plan, meta: { nombre: base, finca: f.nombre, plan: nombre, fecha: new Date(ts).toISOString(), tiempo_min: Math.round(st.t.total / 60), litros: +st.litros.toFixed(1), pasadas: st.nPasadas, recorrido_m: Math.round(st.L.total), rumbo: plan.az, ancho_m: plan.params.w, velocidad_kmh: plan.params.v } }) : csvPlan(plan);
      download(base + '.' + k, txt, mime); toast('📤 ' + base + '.' + k);
    }));
}
// plan de trabajo: la ruta real (con el plan de referencia en DXF, KML y GPX)
async function exportarTrabajoSheet(t) {
  const f = cur;
  if (work && (!t || t.id === work.trab.id)) { await saveWork(); t = work.trab; }   // la ruta en curso: con los puntos de este momento
  if (!t) { const trs = await DB.tByFinca(f.id); t = trs.find(x => x.id === viewTrab) || trs[0]; }
  if (!t) return toast('Aún no hay trabajos en esta finca');
  await cargarPlanes(f);
  const pr = planDeRuta(t), base = nomArchivo(f, 'trabajo', t.inicio), r = t.resumen;
  sheet(`<h3>📤 Exportar ${esc(nomRuta(t))}</h3>
    <div class="note">Plan de trabajo (recorrido real) de ${esc(f.nombre)} · ${fFecha(t.inicio)}${r ? ' · ' + fmtH(r.horas) + ' · ' + fmtArea(r.limpia) : ''}${pr && pr.plan ? ' · con ' + esc(pr.nombre) + ' de referencia' : ''}.<br>Nombre del fichero: <b>${esc(base)}</b></div>
    ${FMT_EXP.map(([k, tt, d]) => `<button class="opt" data-x="${k}">${tt}<small>${k === 'csv' ? 'Puntos GPS con hora, precisión y apero.' : d}</small></button>`).join('')}`,
    sh => sh.querySelectorAll('[data-x]').forEach(b => b.onclick = () => {
      const k = b.dataset.x, [, , , mime] = FMT_EXP.find(x => x[0] === k), R = rebuildTrab(f, t), real = [];
      let run = []; R.outs.forEach(o => { if (!o) { if (run.length > 1) real.push(run); run = []; } else run.push({ ll: o[0], on: o[1], flag: o[2] }); }); if (run.length > 1) real.push(run);
      const f2 = { ...f, nombre: f.nombre + ' · ' + nomRuta(t), plan: pr && pr.plan ? pr.plan : null };
      const txt = k === 'gpx' ? buildGPX({ f: f2, t }) : k === 'kml' ? buildKML({ f: f2, t, real }) : k === 'dxf' ? buildDXF({ f: f2, real })
        : k === 'geojson' ? geojsonPlan({ f, plan: null, t, real, meta: { nombre: base, finca: f.nombre, ruta: nomRuta(t), inicio: new Date(t.inicio).toISOString(), plan: pr ? pr.nombre : null, horas: r ? +r.horas.toFixed(2) : null, superficie_m2: r ? Math.round(r.limpia) : null, cobertura: r ? +(r.cobertura * 100).toFixed(1) : null, litros: r ? +r.litros.toFixed(1) : null } }) : csvTrabajo(t);
      download(base + '.' + k, txt, mime); toast('📤 ' + base + '.' + k);
    }));
}
// durante el trabajo (el menú ⋯ está bloqueado): exportar la ruta en curso o el plan teórico
function exportarEnTrabajo() {
  if (!work) return exportSheet();
  const t = work.trab, n = t.sesiones.reduce((s, x) => s + x.pts.length, 0);
  sheet(`<h3>📤 Exportar</h3>
    <div class="note">El trabajo sigue registrándose mientras exportas.</div>
    <button class="opt" id="ewTrab">🛤 Plan de trabajo en curso · ${esc(nomRuta(t))}<small>${n} puntos GPS hasta ahora · ${esc(nomArchivo(cur, 'trabajo', t.inicio))}</small></button>
    ${cur.plan ? `<button class="opt" id="ewPlan">🧭 Plan teórico<small>${esc(nomArchivo(cur, 'plan', cur.plan.fecha))}</small></button>` : ''}`,
    () => { $('ewTrab').onclick = () => exportarTrabajoSheet(t); if ($('ewPlan')) $('ewPlan').onclick = () => exportarPlanSheet(null); });
}
