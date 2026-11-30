// Panel del profesor. Guarda el estado en localStorage: así se sincroniza el tablero y se recupera la partida al recargar.
const CLAVE = 'mpd';
const $ = sel => document.querySelector(sel);
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function leer(k) {
  try { return JSON.parse(localStorage.getItem(k)); } catch { return null; }
}

let s = leer(CLAVE);
if (s && !(s.pts && s.banco && s.banco[0] && s.banco[0].opciones)) s = null; // partida guardada con un formato anterior
let hist = s ? leer(CLAVE + '-hist') || [] : []; // copias del estado sin el banco, para Deshacer
let banco = [], origen = ''; // sin preguntas hasta que el profesor suba su hoja
const EJEMPLO = [J.ENCABEZADOS, ['¿Qué libro de Stephen King fue llevado al cine?',
  'Carrie', 'Cementerio de animales', 'Doctor Sueño', 'Boogeyman', 'El resplandor', 'El juego de Gerald']];
const rondas = { liga: [], final: [] };

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(s));
    localStorage.setItem(CLAVE + '-hist', JSON.stringify(hist));
  } catch (e) {
    alert('No se pudo guardar la partida en este navegador; si recargas se perderá. (' + e.message + ')');
  }
}

function accion(fn, ...args) {
  const antes = JSON.stringify({ ...s, banco: null });
  fn(s, ...args);
  if (JSON.stringify({ ...s, banco: null }) === antes) return; // acción no válida en este momento
  hist.push(antes);
  if (hist.length > 100) hist.shift();
  guardar();
  pintar();
}

function deshacer() {
  if (!hist.length) return;
  const b = s.banco;
  s = JSON.parse(hist.pop());
  s.banco = b;
  guardar();
  pintar();
}

// ---------- Configuración ----------
const nombres = () => $('#equipos').value.split('\n').map(t => t.trim()).filter(Boolean);

// Preguntas por ronda: `liga` sirve para la sesión de 2 equipos y para los partidos de liga; `final` para semifinales y final.
function bloqueRondas(clave) {
  const n = Math.max(1, Math.min(10, Math.round(Number($(`#num-rondas-${clave}`).value)) || 1));
  rondas[clave] = Array.from({ length: n }, (_, r) => rondas[clave][r] || 3);
  $(`#rondas-${clave}`).innerHTML = rondas[clave].map((v, r) =>
    `<p class="fila"><label>Ronda ${r + 1}: <input type="number" min="1" max="20" value="${v}" data-clave="${clave}" data-r="${r}"> preguntas</label></p>`).join('');
}

function pintarConfig() {
  $('#banco-info').innerHTML = banco.length ? `<span class="ok">${banco.length} preguntas listas</span> de ${esc(origen)}.`
    : 'Aún no hay preguntas: sube tu hoja (.xlsx).';
  bloqueRondas('liga');
  bloqueRondas('final');
  const n = nombres().length, torneo = n >= 3, suma = a => a.reduce((x, y) => x + y, 0);
  $('#caja-final').hidden = !torneo;
  $('#titulo-rondas').textContent = torneo ? '3. Rondas de cada partido de liga o grupos' : '3. Rondas';
  const f = torneo && J.formato(n);
  const nec = torneo ? f.liga * suma(rondas.liga) + f.eliminatorias * suma(rondas.final) : suma(rondas.liga);
  $('#necesarias').innerHTML = (torneo ? `Torneo: ${f.grupos === 1 ? 'liga' : '2 grupos'} de ${f.liga} partidos + ` +
    `${f.semis ? 'semifinales y final' : 'final'}. ` : '') +
    `Se necesitan <b>${nec}</b> preguntas (más las de desempate); tienes <b>${banco.length}</b>.` +
    (nec > banco.length ? ' <span class="aviso">Faltan: algunas preguntas se repetirán.</span>' : '');
}

$('#equipos').addEventListener('input', pintarConfig);
$('#config').addEventListener('change', e => {
  const { clave, r } = e.target.dataset, v = Math.round(Number(e.target.value));
  if (clave && v >= 1) rondas[clave][Number(r)] = v;
  if (e.target.type === 'number') pintarConfig();
});

$('#subir').addEventListener('click', () => $('#archivo').click());
$('#archivo').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  let r;
  try {
    const wb = XLSX.read(await f.arrayBuffer());
    const ws = wb.Sheets.Preguntas || wb.Sheets[wb.SheetNames[0]];
    r = J.validarFilas(XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }));
  } catch (err) {
    $('#banco-errores').innerHTML = `<li>No se pudo leer "${esc(f.name)}". ¿Es un archivo de Excel (.xlsx)?</li>`;
    return;
  }
  $('#banco-errores').innerHTML = r.errores.map(t => `<li>${esc(t)}</li>`).join('');
  if (r.preguntas.length) { banco = r.preguntas; origen = f.name; }
  else $('#banco-errores').insertAdjacentHTML('afterbegin', '<li>Ninguna pregunta válida; se conservan las anteriores.</li>');
  pintarConfig();
});

$('#plantilla').addEventListener('click', () => {
  const ws = XLSX.utils.aoa_to_sheet(EJEMPLO);
  ws['!cols'] = J.ENCABEZADOS.map((_, i) => ({ wch: i === 0 ? 60 : 28 }));
  const reglas = XLSX.utils.aoa_to_sheet([
    ['Cómo llenar la hoja "Preguntas"'],
    ['Una pregunta por renglón. No cambies ni muevas los encabezados.'],
    ['De 2 a 6 opciones por pregunta, sin repetir. Escríbelas de la más popular (Opción 1) a la menos popular.'],
    ['No escribas puntos: cada vez que sale la pregunta, la página reparte 100 puntos al azar,'],
    ['sin repetir números y dando más puntos a la Opción 1 que a la 2, y así sucesivamente.'],
  ]);
  reglas['!cols'] = [{ wch: 110 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Preguntas');
  XLSX.utils.book_append_sheet(wb, reglas, 'Instrucciones');
  XLSX.writeFile(wb, 'plantilla-preguntas.xlsx');
});

$('#iniciar').addEventListener('click', () => {
  const n = nombres();
  const err = n.length < 2 ? 'Escribe al menos 2 equipos.'
    : new Set(n.map(t => t.toLowerCase())).size !== n.length ? 'Hay nombres de equipo repetidos.'
      : !banco.length ? 'Sube tu hoja de preguntas antes de empezar.' : '';
  $('#config-error').textContent = err;
  if (err) return;
  s = n.length === 2 ? J.nuevaSesion(banco, n, rondas.liga.slice()) : J.nuevoTorneo(banco, n, rondas.liga.slice(), rondas.final.slice());
  hist = [];
  guardar();
  pintar();
});

// ---------- Juego ----------
function textoEstado(q, nom) {
  if (s.torneo && s.torneo.podio) return '¡Torneo terminado! El podio está en el tablero.';
  if (s.fin) return `¡Ganó ${nom(s.fin)}!` + (s.torneo ? ' Presiona Siguiente para el siguiente partido.' : ' El resultado está en el tablero.');
  if (!q) return `Ronda ${s.r + 1}: presiona Siguiente para sacar la primera pregunta (empieza con cara a cara).`;
  const otro = q.turno === 'a' ? 'b' : 'a';
  if (q.fase === 'cerrada') {
    if (q.ms) return (q.gana ? `${nom(q.gana)} gana el desempate.` : 'Ninguno acertó: Siguiente saca otra pregunta de desempate.') + ' Puedes revelar las demás respuestas.';
    return `La bolsa (${q.bolsa}) fue para ${nom(q.gana)}. Revela las que faltan y presiona Siguiente.`;
  }
  if (q.fase === 'cara') return !q.turno ? 'Cara a cara: lee la pregunta y marca qué equipo contestó primero.'
    : `Cara a cara: contesta ${nom(q.turno)}. Revela su respuesta o marca ✕. Gana el control de la pregunta la respuesta más alta (la #1 gana de inmediato).`;
  if (!q.turno) return 'Desempate: marca qué equipo contesta primero.';
  if (q.ms) return `Desempate: contesta ${nom(q.turno)} (una respuesta). Revela la que diga o marca ✕.`;
  if (q.fase === 'robo') return `¡Robo! ${nom(otro)} da UNA respuesta: si está en el tablero se lleva ${q.bolsa}; si no (✕), son para ${nom(q.turno)}.`;
  return `Contesta ${nom(q.turno)} · errores ${q.err}/3 · bolsa ${q.bolsa}`;
}

function pintarRol(T) {
  const nom = i => esc(T.nombres[i]);
  const etapa = p => (p.etapa === 'liga' ? (T.grupos.length > 1 ? `Grupo ${'AB'[p.grupo]}` : 'Liga') : p.etapa === 'semi' ? 'Semifinal' : 'Final');
  $('#rol').innerHTML = `<div class="fila tablas">${T.grupos.map((_, g) => J.htmlTabla(T, g, nom)).join('')}</div><ul>${T.partidos.map((p, i) => {
    const marca = id => (p.ganador === id ? 'gano' : '');
    const actual = i === T.p && !T.podio ? ' ◀ en juego' : '';
    const pts = l => (p.pts ? p.pts[l] : '');
    return `<li>${etapa(p)}: <span class="${marca(p.a)}">${nom(p.a)} ${pts('a')}</span> – <span class="${marca(p.b)}">${pts('b')} ${nom(p.b)}</span>${actual}</li>`;
  }).join('')}</ul>` +
    (T.podio ? `<p class="gano">Podio: ${T.podio.map((id, k) => `${k + 1}° ${nom(id)}`).join(' · ')}</p>` : '');
}

function pintar() {
  $('#config').hidden = !!s;
  $('#juego').hidden = !s;
  if (!s) return pintarConfig();
  const nom = l => esc(s.equipos[l === 'a' ? 0 : 1]), q = s.q, n = s.porRonda[s.r];
  $('#deshacer').disabled = !hist.length;
  const T = s.torneo;
  $('#caja-rol').hidden = !T;
  if (T) pintarRol(T);
  $('#titulo-partido').textContent = (T ? (T.podio ? 'Torneo terminado' : `${J.etiquetaPartido(T)} · `) : '') +
    (T && T.podio ? '' : s.fin ? 'Partido terminado' : `Ronda ${s.r + 1} de ${s.porRonda.length} · ` +
    (q && q.ms ? 'Desempate' : `Pregunta ${Math.min(s.jugadas + (q && q.fase !== 'cerrada' ? 1 : 0), n) || 1} de ${n}`));
  $('#marcador').innerHTML = `<div>${nom('a')}<br><span class="num">${s.pts.a}</span></div><div>vs</div><div>${nom('b')}<br><span class="num">${s.pts.b}</span></div>`;
  $('#estado').textContent = textoEstado(q, l => s.equipos[l === 'a' ? 0 : 1]);
  $('#aviso').textContent = s.aviso;

  const puedeTurno = J.puedeElegirTurno(s);
  $('#turno').innerHTML = q ? ['a', 'b'].map(l =>
    `<button data-turno="${l}" class="${q.turno === l ? 'activo' : ''}" ${puedeTurno ? '' : 'disabled'}>${puedeTurno ? 'Contestó primero' : 'Contesta'}: ${nom(l)} (${l.toUpperCase()})</button>`).join('') : '';
  $('#pregunta').innerHTML = q ? `<b>${esc(s.banco[q.i].pregunta)}</b>` : '';
  $('#respuestas').innerHTML = q ? s.banco[q.i].opciones.map((texto, k) =>
    `<button data-k="${k}" class="${q.rev[k] ? 'revelada' : ''}" ${q.rev[k] || (!q.turno && q.fase !== 'cerrada') ? 'disabled' : ''}>
      <span>${k + 1}. ${esc(texto)}</span><span>${q.pts[k]}</span></button>`).join('') : '';
  $('#error').disabled = !q || !q.turno || q.fase === 'cerrada';
  $('#resto').disabled = !q || q.fase !== 'cerrada' || q.rev.every(Boolean);
  $('#siguiente').disabled = (s.fin && !(T && !T.podio)) || (q && q.fase !== 'cerrada');
}

$('#turno').addEventListener('click', e => { const b = e.target.closest('[data-turno]'); if (b) accion(J.elegirTurno, b.dataset.turno); });
$('#respuestas').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) accion(J.revelar, Number(b.dataset.k)); });
$('#error').addEventListener('click', () => accion(J.error));
$('#resto').addEventListener('click', () => accion(J.revelarResto));
$('#siguiente').addEventListener('click', () => accion(J.siguiente));
$('#deshacer').addEventListener('click', deshacer);
$('#abrir').addEventListener('click', () => window.open('tablero.html', 'tablero'));
$('#terminar').addEventListener('click', () => {
  if (!confirm('¿Terminar la sesión? Se borra la partida guardada.')) return;
  s = null;
  hist = [];
  localStorage.removeItem(CLAVE);
  localStorage.removeItem(CLAVE + '-hist');
  pintar();
});

document.addEventListener('keydown', e => {
  if (!s || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea')) return;
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '6') accion(J.revelar, Number(k) - 1);
  else if (k === 'a' || k === 'b') accion(J.elegirTurno, k);
  else if (k === 'x') accion(J.error);
  else if (k === 'n') accion(J.siguiente);
  else if (k === 'z') deshacer();
  else return;
  e.preventDefault();
});

pintar();
