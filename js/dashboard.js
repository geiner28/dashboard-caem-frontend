/* ═══════════════════════════════════════════════════════════
   Dashboard CAEM — JavaScript Controller
   Matches API field names exactly and mockup layout
   ═══════════════════════════════════════════════════════════ */
// API base: empty string = mismo origen (proxy de Netlify a /api/*).
// Para apuntar directo al backend, define window.__API_BASE__ en index.html
// antes de cargar este script, ej: window.__API_BASE__ = 'https://api.tudominio.com';
const API = (typeof window !== 'undefined' && window.__API_BASE__) ? window.__API_BASE__ : '';
const YELLOW = '#efe85a';
const YELLOW2 = '#d9b316';
const ORANGE = '#dd8d1f';
const ORANGE2 = '#ef7c18';
const GRAY_RING = '#2b2b30';

let selectedMonth = '';
let selectedBanco = null;   // {id, nombre} or null
let selectedEntidad = null; // {id, nombre} or null

/* ── Utils ───────────────────────────────────── */
function fmt(n) {
  if (n == null || isNaN(n)) return '—';
  return Number(n).toLocaleString('es-CO');
}
function fmtMoney(n) {
  if (n == null || isNaN(n)) return '—';
  return '$' + Number(n).toLocaleString('es-CO', { maximumFractionDigits: 0 });
}
function pct(n) {
  if (n == null || isNaN(n)) return '—';
  return Number(n).toFixed(1) + '%';
}
function qs(sel) { return document.querySelector(sel); }

const MONTH_NAMES = {
  '01':'Enero','02':'Febrero','03':'Marzo','04':'Abril','05':'Mayo','06':'Junio',
  '07':'Julio','08':'Agosto','09':'Septiembre','10':'Octubre','11':'Noviembre','12':'Diciembre'
};
function fmtMonth(mes) {
  if (!mes) return 'Todos';
  const [y, m] = mes.split('-');
  return (MONTH_NAMES[m] || m) + ', ' + y;
}

/* ── Month Selector ──────────────────────────── */
async function initMonthSelector() {
  try {
    const res = await fetch(`${API}/api/meses-disponibles`);
    const data = await res.json();
    const dd = qs('#month-dropdown');
    dd.innerHTML = '<div class="month-option" data-value="">Todos</div>';
    // API returns array of {mes: "YYYY-MM"}
    const meses = Array.isArray(data) ? data.map(x => x.mes) : (data.meses || []);
    meses.forEach(m => {
      dd.innerHTML += `<div class="month-option" data-value="${m}">${fmtMonth(m)}</div>`;
    });
    // Auto-select latest month (like mockup)
    if (meses.length > 0) {
      selectedMonth = meses[0];
      qs('#month-label').textContent = fmtMonth(selectedMonth);
      dd.querySelector(`[data-value="${selectedMonth}"]`).classList.add('active');
    }
    dd.querySelectorAll('.month-option').forEach(opt => {
      opt.addEventListener('click', () => {
        dd.querySelectorAll('.month-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        selectedMonth = opt.dataset.value;
        qs('#month-label').textContent = fmtMonth(selectedMonth);
        dd.classList.remove('open');
        loadAll();
      });
    });
  } catch (e) { console.error('initMonthSelector:', e); }
}

qs('#btn-month').addEventListener('click', e => {
  e.stopPropagation();
  qs('#month-dropdown').classList.toggle('open');
  qs('#banco-dropdown').classList.remove('open');
  qs('#entidad-dropdown').classList.remove('open');
});

/* ── Bancos / Entidades Selectors ────────────── */
async function initBancoSelector() {
  try {
    const res = await fetch(`${API}/api/lista-bancos`);
    const data = await res.json();
    const dd = qs('#banco-dropdown');
    dd.innerHTML = '<div class="filter-option" data-id="">Todos los bancos</div>';
    data.forEach(b => {
      dd.innerHTML += `<div class="filter-option" data-id="${b.id}">${b.nombre || ''}</div>`;
    });
    dd.querySelectorAll('.filter-option').forEach(opt => {
      opt.addEventListener('click', e => {
        e.stopPropagation();
        dd.querySelectorAll('.filter-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        const id = opt.dataset.id;
        if (id) {
          selectedBanco = { id: parseInt(id), nombre: opt.textContent };
          qs('#banco-label').textContent = opt.textContent;
          qs('#btn-bancos').classList.add('active-filter');
        } else {
          selectedBanco = null;
          qs('#banco-label').textContent = 'Bancos';
          qs('#btn-bancos').classList.remove('active-filter');
        }
        dd.classList.remove('open');
        loadAll();
      });
    });
  } catch (e) { console.error('initBancoSelector:', e); }
}

async function initEntidadSelector() {
  try {
    const res = await fetch(`${API}/api/lista-entidades`);
    const data = await res.json();
    const dd = qs('#entidad-dropdown');
    dd.innerHTML = '<div class="filter-option" data-id="">Todas las entidades</div>';
    data.forEach(ent => {
      dd.innerHTML += `<div class="filter-option" data-id="${ent.id}">${ent.nombre || ''}</div>`;
    });
    dd.querySelectorAll('.filter-option').forEach(opt => {
      opt.addEventListener('click', e => {
        e.stopPropagation();
        dd.querySelectorAll('.filter-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        const id = opt.dataset.id;
        if (id) {
          selectedEntidad = { id: parseInt(id), nombre: opt.textContent };
          qs('#entidad-label').textContent = opt.textContent;
          qs('#btn-entidades').classList.add('active-filter');
        } else {
          selectedEntidad = null;
          qs('#entidad-label').textContent = 'Entidades';
          qs('#btn-entidades').classList.remove('active-filter');
        }
        dd.classList.remove('open');
        loadAll();
      });
    });
  } catch (e) { console.error('initEntidadSelector:', e); }
}

qs('#btn-bancos').addEventListener('click', e => {
  e.stopPropagation();
  qs('#banco-dropdown').classList.toggle('open');
  qs('#month-dropdown').classList.remove('open');
  qs('#entidad-dropdown').classList.remove('open');
});
qs('#btn-entidades').addEventListener('click', e => {
  e.stopPropagation();
  qs('#entidad-dropdown').classList.toggle('open');
  qs('#month-dropdown').classList.remove('open');
  qs('#banco-dropdown').classList.remove('open');
});

document.addEventListener('click', () => {
  qs('#month-dropdown').classList.remove('open');
  qs('#banco-dropdown').classList.remove('open');
  qs('#entidad-dropdown').classList.remove('open');
});

/* ── Params ──────────────────────────────────── */
function _filterParts() {
  const p = [];
  if (selectedMonth) p.push(`mes=${encodeURIComponent(selectedMonth)}`);
  if (selectedBanco) p.push(`banco_id=${selectedBanco.id}`);
  if (selectedEntidad) p.push(`entidad_id=${selectedEntidad.id}`);
  return p;
}
function monthParam() { const p = _filterParts(); return p.length ? '?' + p.join('&') : ''; }
function monthAmp()   { const p = _filterParts(); return p.length ? '&' + p.join('&') : ''; }

/* ═══════════════════════════════════════════════
   Data Loaders
   ═══════════════════════════════════════════════ */

/* ── KPIs ────────────────────────────────────── */
async function loadKPIs() {
  try {
    const r = await fetch(`${API}/api/kpis${monthParam()}`);
    const d = await r.json();
    qs('#kpi-total').textContent = fmt(d.total_oficios);
    qs('#kpi-embargos').textContent = fmt(d.embargos);
    qs('#kpi-desembargos').textContent = fmt(d.desembargos);
    qs('#kpi-requerimientos').textContent = fmt(d.requerimientos);
    // API fields: total_oficios_cambio, embargos_cambio, desembargos_cambio, requerimientos_cambio
    setDelta('#kpi-total-change', d.total_oficios_cambio);
    setDelta('#kpi-embargos-change', d.embargos_cambio);
    setDelta('#kpi-desembargos-change', d.desembargos_cambio);
    setDelta('#kpi-requerimientos-change', d.requerimientos_cambio);
  } catch (e) { console.error('loadKPIs:', e); }
}
function setDelta(sel, val) {
  const el = qs(sel);
  if (val != null && val !== 0) {
    el.textContent = (val > 0 ? '+' : '') + pct(val) + ' mes anterior';
  } else if (val === 0) {
    el.textContent = '+0.0% mes anterior';
  } else {
    el.textContent = '';
  }
}

/* ── Oficios Breakdown ───────────────────────── */
async function loadOficiosBreakdown() {
  try {
    const r = await fetch(`${API}/api/oficios-breakdown${monthParam()}`);
    const d = await r.json();
    const ec = d.embargos_coactivos || 0, ej = d.embargos_judiciales || 0;
    const dc = d.desembargos_coactivos || 0, dj = d.desembargos_judiciales || 0;
    const et = ec + ej || 1, dt = dc + dj || 1;
    qs('#bar-emb-coact').textContent = fmt(ec);
    qs('#bar-emb-coact').style.width = (ec / et * 100) + '%';
    qs('#bar-emb-jud').textContent = fmt(ej);
    qs('#bar-emb-jud').style.width = (ej / et * 100) + '%';
    qs('#bar-des-coact').textContent = fmt(dc);
    qs('#bar-des-coact').style.width = (dc / dt * 100) + '%';
    qs('#bar-des-jud').textContent = fmt(dj);
    qs('#bar-des-jud').style.width = (dj / dt * 100) + '%';
  } catch (e) { console.error('loadOficiosBreakdown:', e); }
}

/* ── Distribución ────────────────────────────── */
let chartDistribucion;
async function loadDistribucion() {
  try {
    const r = await fetch(`${API}/api/distribucion-diaria${monthParam()}`);
    const raw = await r.json();
    // API returns array directly: [{dia, embargos, desembargos}, ...]
    const datos = Array.isArray(raw) ? raw : (raw.datos || []);
    // Format day labels like "Mar 1", "Mar 2" etc based on selected month
    const monthParts = selectedMonth ? selectedMonth.split('-') : null;
    const monthAbbr = monthParts ? (MONTH_NAMES[monthParts[1]] || '').substring(0,3) : 'Día';
    const labels = datos.map(x => monthAbbr + ' ' + (x.dia || x.fecha || ''));
    const emb = datos.map(x => x.embargos || 0);
    const des = datos.map(x => x.desembargos || 0);
    const ctx = qs('#chart-distribucion').getContext('2d');
    if (chartDistribucion) chartDistribucion.destroy();
    chartDistribucion = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: 'Embargos', data: emb, borderColor: YELLOW, backgroundColor: 'rgba(239,232,90,.12)', fill: true, tension: .35, pointRadius: 2, pointBackgroundColor: YELLOW, borderWidth: 2.5 },
          { label: 'Desembargos', data: des, borderColor: ORANGE, backgroundColor: 'rgba(221,141,31,.10)', fill: true, tension: .35, pointRadius: 2, pointBackgroundColor: ORANGE, borderWidth: 2.5 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: { ticks: { color: '#8e8e93', font: { size: 11 }, maxRotation: 0, maxTicksLimit: 10 }, grid: { color: '#2d2c2f' }, border: { color: '#3a393d' } },
          y: { ticks: { color: '#8e8e93', font: { size: 11 } }, grid: { color: '#2d2c2f' }, border: { color: '#3a393d' }, beginAtZero: true }
        }
      }
    });
  } catch (e) { console.error('loadDistribucion:', e); }
}

/* ── Ubicación ───────────────────────────────── */
const MAP_COLORS = ['#efe85a', '#d9b316', '#c99b14', '#b88512', '#a07010', '#855e0e', '#6b4d0c', '#4a4a4f'];
let mapLoaded = false;

function normalizeDept(s) {
  return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
    .replace(/^bogota.*$/i, 'bogota')
    .replace(/^santafe.*bogota.*$/, 'bogota')
    .replace(/^norte.de.santander$/, 'norte de santander')
    .replace(/^san andres.*$/, 'san andres');
}

async function loadMapSVG() {
  if (mapLoaded) return;
  try {
    const r = await fetch('./img/colombia.svg?v=' + Date.now());
    const svg = await r.text();
    const container = qs('#map-container');
    container.insertAdjacentHTML('afterbegin', svg);
    mapLoaded = true;
    const tooltip = qs('#map-tooltip');
    container.querySelectorAll('path[data-dept]').forEach(path => {
      path.addEventListener('mouseenter', () => {
        tooltip.querySelector('#map-tooltip-city').textContent = path.dataset.dept;
        tooltip.querySelector('#map-tooltip-count').textContent = (path.dataset.count || '0') + ' oficios';
        tooltip.classList.add('visible');
      });
      path.addEventListener('mousemove', e => {
        const rect = container.getBoundingClientRect();
        tooltip.style.left = (e.clientX - rect.left) + 'px';
        tooltip.style.top = (e.clientY - rect.top - 42) + 'px';
      });
      path.addEventListener('mouseleave', () => tooltip.classList.remove('visible'));
    });
  } catch (e) { console.error('loadMapSVG:', e); }
}

function colorDepartments(datos, nameField) {
  if (!datos || !datos.length) return;
  const maxV = Math.max(...datos.map(d => d.oficios || 0));
  const paths = document.querySelectorAll('.mapa-colombia path[data-dept]');
  const dataMap = {};
  datos.forEach(d => { dataMap[normalizeDept(d[nameField])] = d; });
  paths.forEach(p => {
    const key = normalizeDept(p.dataset.dept);
    const item = dataMap[key];
    if (item && item.oficios) {
      const ratio = Math.min(item.oficios / maxV, 1);
      const idx = Math.min(Math.floor(ratio * (MAP_COLORS.length - 1)), MAP_COLORS.length - 1);
      p.style.fill = MAP_COLORS[MAP_COLORS.length - 1 - idx];
      p.dataset.count = item.oficios;
    } else {
      p.style.fill = '#4a4a4f';
      p.dataset.count = '0';
    }
  });
}

async function loadUbicacion() {
  const tipo = qs('#select-ubicacion').value || 'ciudad';
  try {
    const r = await fetch(`${API}/api/top-ubicacion?tipo=${tipo}${monthAmp()}`);
    const d = await r.json();
    // API returns {ubicaciones: [{nombre, oficios, bancos, monto, pct}], total}
    const datos = d.ubicaciones || [];
    qs('#ubi-label').textContent = tipo === 'departamento' ? 'Departamento' : 'Ciudad';
    if (datos.length) {
      const top = datos[0];
      qs('#top-city-name').textContent = top.nombre || '—';
      qs('#top-city-oficios').textContent = fmt(top.oficios);
      qs('#top-city-pct').textContent = top.pct != null ? top.pct + '% del país' : '';
      qs('#top-city-monto').textContent = top.monto != null ? fmt(Math.round(top.monto)) : '—';
    }
    await loadMapSVG();
    // El mapa siempre se colorea por departamento (las geometrías son de departamentos)
    const mapR = await fetch(`${API}/api/mapa-departamentos${monthParam()}`);
    const mapD = await mapR.json();
    colorDepartments(mapD.departamentos || [], 'nombre');
  } catch (e) { console.error('loadUbicacion:', e); }
}
qs('#select-ubicacion').addEventListener('change', loadUbicacion);

/* ── Concentración ───────────────────────────── */
function drawConcentrationRings(container, data, total) {
  container.innerHTML = '';
  const size = 160;
  const cx = size / 2, cy = size / 2;
  const rings = [
    { r: 60, color: YELLOW, trackColor: '#2b2b30' },
    { r: 45, color: '#d9a10f', trackColor: '#2b2b30' },
    { r: 30, color: ORANGE2, trackColor: '#2b2b30' }
  ];
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);

  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('transform', `translate(${cx},${cy})`);

  data.slice(0, 3).forEach((item, i) => {
    const ring = rings[i];
    const circumference = 2 * Math.PI * ring.r;
    const ratio = total > 0 ? (item.oficios || 0) / total : 0;
    const dash = ratio * circumference;

    const track = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    track.setAttribute('r', ring.r);
    track.setAttribute('fill', 'none');
    track.setAttribute('stroke', ring.trackColor);
    track.setAttribute('stroke-width', '7');
    g.appendChild(track);

    const arc = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    arc.setAttribute('r', ring.r);
    arc.setAttribute('fill', 'none');
    arc.setAttribute('stroke', ring.color);
    arc.setAttribute('stroke-width', '7');
    arc.setAttribute('stroke-linecap', 'butt');
    arc.setAttribute('stroke-dasharray', `${dash} ${circumference}`);
    arc.setAttribute('transform', 'rotate(-90)');
    g.appendChild(arc);
  });

  svg.appendChild(g);
  container.appendChild(svg);
}

async function loadConcentracion() {
  const tipo = qs('#select-concentracion').value || 'bancos';
  try {
    const r = await fetch(`${API}/api/concentracion-${tipo}${monthParam()}`);
    const d = await r.json();
    // API: bancos → {bancos:[...], total_activos}, entidades → {entidades:[...], total_activas}
    const datos = tipo === 'bancos' ? (d.bancos || []) : (d.entidades || []);
    const totalActivos = d.total_activos || d.total_activas || datos.length;
    const totalOficios = datos.reduce((s, x) => s + (x.oficios || 0), 0);
    qs('#conc-title').textContent = tipo === 'bancos' ? 'Bancos' : 'Entidades';
    qs('#total-activos').textContent = fmt(totalActivos);

    // Concentric rings SVG
    const container = qs('#conc-donut-wrap');
    drawConcentrationRings(container, datos, totalOficios);

    // Table
    const tbody = qs('#conc-table-body');
    tbody.innerHTML = '';
    const top5 = datos.slice(0, 5);
    top5.forEach((item, i) => {
      const part = item.pct != null ? Math.round(item.pct) : (totalOficios > 0 ? Math.round((item.oficios || 0) / totalOficios * 100) : 0);
      tbody.innerHTML += `<tr>
        <td><div class="entity"><span class="flag c${i + 1}-dot"></span><span>${item.entidad || ''}</span></div></td>
        <td class="label-num">${fmt(item.oficios)}</td>
        <td>${part}%</td>
      </tr>`;
    });
  } catch (e) { console.error('loadConcentracion:', e); }
}
qs('#select-concentracion').addEventListener('change', loadConcentracion);

/* ── Demandados Tipo ─────────────────────────── */
let chartDemTipo;
async function loadDemandadosTipo() {
  try {
    const r = await fetch(`${API}/api/demandados-tipo${monthParam()}`);
    const d = await r.json();
    // API returns {naturales, juridicos, total, naturales_pct, juridicos_pct}
    const nat = d.naturales || 0;
    const jur = d.juridicos || 0;
    const total = d.total || (nat + jur);
    qs('#dem-tipo-total').textContent = fmt(total);

    const ctx = qs('#chart-dem-tipo').getContext('2d');
    if (chartDemTipo) chartDemTipo.destroy();
    chartDemTipo = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Naturales', 'Jurídicos'],
        datasets: [{
          data: [nat, jur],
          backgroundColor: [YELLOW, ORANGE2],
          borderWidth: 0
        }]
      },
      options: {
        cutout: '62%',
        responsive: true, maintainAspectRatio: false,
        rotation: -90, circumference: 180,
        plugins: { legend: { display: false } }
      }
    });

    // Legend
    const leg = qs('#dem-tipo-legend');
    leg.innerHTML = `
      <div class="legend-item">
        <span class="line" style="background:${YELLOW}"></span>
        <div class="name">Naturales</div>
        <div class="name label-num">${fmt(nat)}</div>
      </div>
      <div class="legend-sub">${d.naturales_pct != null ? Math.round(d.naturales_pct) : (total > 0 ? Math.round(nat / total * 100) : 0)}%</div>
      <div class="legend-item" style="margin-top:18px">
        <span class="line" style="background:${ORANGE2}"></span>
        <div class="name">Jurídicos</div>
        <div class="name label-num">${fmt(jur)}</div>
      </div>
      <div class="legend-sub">${d.juridicos_pct != null ? Math.round(d.juridicos_pct) : (total > 0 ? Math.round(jur / total * 100) : 0)}%</div>`;
  } catch (e) { console.error('loadDemandadosTipo:', e); }
}

/* ── Top Demandados ──────────────────────────── */
let chartTopDem;
async function loadTopDemandados() {
  try {
    const r = await fetch(`${API}/api/top-demandados${monthParam()}`);
    const d = await r.json();
    // API returns {demandados:[{nombre,oficios,monto,caso,pct}], total_demandados, monto_total}
    const datos = (d.demandados || []).slice(0, 3);
    const totalCount = d.total_demandados || 0;
    const montoTotal = d.monto_total || 0;

    qs('#total-demandados-count').textContent = fmt(totalCount);
    qs('#monto-total-val').textContent = fmtMoney(montoTotal);

    const colors = [YELLOW, YELLOW2, ORANGE2];
    const ctx = qs('#chart-top-demandados').getContext('2d');
    if (chartTopDem) chartTopDem.destroy();
    const chartData = datos.map(x => x.oficios || 0);
    const rest = totalCount - chartData.reduce((s, v) => s + v, 0);
    chartTopDem = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: [...datos.map(x => x.nombre || ''), 'Otros'],
        datasets: [{
          data: [...chartData, Math.max(rest, 0)],
          backgroundColor: [...colors.slice(0, datos.length), '#35353a'],
          borderWidth: 0
        }]
      },
      options: {
        cutout: '55%',
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { filter: (item) => item.dataIndex < datos.length } }
      }
    });

    // List
    const list = qs('#demandados-list');
    list.innerHTML = '';
    datos.forEach((item, i) => {
      const p = item.pct != null ? item.pct.toFixed(0) : (totalCount > 0 ? ((item.oficios || 0) / totalCount * 100).toFixed(0) : 0);
      list.innerHTML += `<div class="list-row">
        <span class="tiny-dot" style="background:${colors[i]}"></span>
        <span>${item.nombre || ''}</span>
        <span class="pct">${p}%</span>
        <span class="money">${fmtMoney(item.monto || 0)} ${item.caso ? '<span class="case">- Caso ' + item.caso + '</span>' : ''}</span>
      </div>`;
    });
  } catch (e) { console.error('loadTopDemandados:', e); }
}

/* ═══════════════════════════════════════════════
   Load All
   ═══════════════════════════════════════════════ */
function loadAll() {
  loadKPIs();
  loadOficiosBreakdown();
  loadDistribucion();
  loadUbicacion();
  loadConcentracion();
  loadDemandadosTipo();
  loadTopDemandados();
}

/* ── Init ────────────────────────────────────── */
Promise.all([initMonthSelector(), initBancoSelector(), initEntidadSelector()]).then(loadAll);
