// Configuración: hoja de preguntas, plantilla, equipos y rondas
import * as J from '../core/juego.js';
import { $, escapar } from '../shared/html.js';
import { app, empezar } from './estado.js';

// La plantilla solo trae una pregunta de ejemplo
const EJEMPLO = [
  J.ENCABEZADOS,
  [
    '¿Qué libro de Stephen King fue llevado al cine?',
    'Carrie',
    'Cementerio de animales',
    'Doctor Sueño',
    'Boogeyman',
    'El resplandor',
    'El juego de Gerald',
  ],
];

const INSTRUCCIONES = [
  ['Cómo llenar la hoja "Preguntas"'],
  ['Una pregunta por renglón. No cambies ni muevas los encabezados.'],
  ['De 2 a 6 opciones por pregunta, sin repetir. Escríbelas de la más popular (Opción 1) a la menos popular.'],
  ['No escribas puntos: cada vez que sale la pregunta, la página reparte 100 puntos al azar,'],
  ['sin repetir números y dando más puntos a la Opción 1 que a la 2, y así sucesivamente.'],
];

function nombres() {
  return $('#equipos')
    .value.split('\n')
    .map(nombre => nombre.trim())
    .filter(Boolean);
}

function suma(lista) {
  return lista.reduce((total, valor) => total + valor, 0);
}

// liga sirve para la sesión de 2 equipos y para la liga; final para semifinales y final
function pintarRondas(clave) {
  const valor = Math.round(Number($(`#num-rondas-${clave}`).value)) || 1;
  const cantidad = Math.max(1, Math.min(10, valor));

  app.rondas[clave] = Array.from({ length: cantidad }, (_, r) => app.rondas[clave][r] || 3);

  $(`#rondas-${clave}`).innerHTML = app.rondas[clave]
    .map((preguntas, r) => {
      return `<p class="fila">
        <label>
          Ronda ${r + 1}:
          <input type="number" min="1" max="20" value="${preguntas}" data-clave="${clave}" data-r="${r}">
          preguntas
        </label>
      </p>`;
    })
    .join('');
}

// Texto con las preguntas necesarias para la sesión o el torneo
function textoNecesarias(cantidadEquipos) {
  let necesarias = suma(app.rondas.liga);
  let texto = '';

  if (cantidadEquipos >= 3) {
    const f = J.formato(cantidadEquipos);
    const liga = f.grupos === 1 ? 'liga' : '2 grupos';
    const cierre = f.semis ? 'semifinales y final' : 'final';

    necesarias = f.liga * suma(app.rondas.liga) + f.eliminatorias * suma(app.rondas.final);
    texto = `Torneo: ${liga} de ${f.liga} partidos + ${cierre}. `;
  }

  texto += `Se necesitan <b>${necesarias}</b> preguntas (más las de desempate); tienes <b>${app.banco.length}</b>.`;

  if (necesarias > app.banco.length) {
    texto += ' <span class="aviso">Faltan: algunas preguntas se repetirán.</span>';
  }

  return texto;
}

export function pintarConfig() {
  if (app.banco.length) {
    $('#banco-info').innerHTML = `<span class="ok">${app.banco.length} preguntas listas</span> de ${escapar(app.origen)}.`;
  } else {
    $('#banco-info').textContent = 'Aún no hay preguntas: sube tu hoja (.xlsx).';
  }

  pintarRondas('liga');
  pintarRondas('final');

  const cantidadEquipos = nombres().length;
  const torneo = cantidadEquipos >= 3;

  $('#caja-final').hidden = !torneo;
  $('#titulo-rondas').textContent = torneo ? '3. Rondas de cada partido de liga o grupos' : '3. Rondas';
  $('#necesarias').innerHTML = textoNecesarias(cantidadEquipos);
}

async function leerHoja(archivo) {
  const libro = XLSX.read(await archivo.arrayBuffer());
  const hoja = libro.Sheets.Preguntas || libro.Sheets[libro.SheetNames[0]];

  return J.validarFilas(XLSX.utils.sheet_to_json(hoja, { header: 1, defval: '' }));
}

async function subirHoja(evento) {
  const archivo = evento.target.files[0];

  evento.target.value = '';

  if (!archivo) {
    return;
  }

  let resultado;

  try {
    resultado = await leerHoja(archivo);
  } catch {
    $('#banco-errores').innerHTML = `<li>No se pudo leer "${escapar(archivo.name)}". ¿Es un archivo de Excel (.xlsx)?</li>`;
    return;
  }

  // Errores por fila
  $('#banco-errores').innerHTML = resultado.errores.map(texto => `<li>${escapar(texto)}</li>`).join('');

  if (resultado.preguntas.length) {
    app.banco = resultado.preguntas;
    app.origen = archivo.name;
  } else {
    $('#banco-errores').insertAdjacentHTML('afterbegin', '<li>Ninguna pregunta válida; se conservan las anteriores.</li>');
  }

  pintarConfig();
}

function descargarPlantilla() {
  const preguntas = XLSX.utils.aoa_to_sheet(EJEMPLO);
  const instrucciones = XLSX.utils.aoa_to_sheet(INSTRUCCIONES);
  const libro = XLSX.utils.book_new();

  preguntas['!cols'] = J.ENCABEZADOS.map((_, i) => ({ wch: i === 0 ? 60 : 28 }));
  instrucciones['!cols'] = [{ wch: 110 }];

  XLSX.utils.book_append_sheet(libro, preguntas, 'Preguntas');
  XLSX.utils.book_append_sheet(libro, instrucciones, 'Instrucciones');
  XLSX.writeFile(libro, 'plantilla-preguntas.xlsx');
}

function problemaAlEmpezar(equipos) {
  if (equipos.length < 2) {
    return 'Escribe al menos 2 equipos.';
  }

  if (new Set(equipos.map(nombre => nombre.toLowerCase())).size !== equipos.length) {
    return 'Hay nombres de equipo repetidos.';
  }

  if (!app.banco.length) {
    return 'Sube tu hoja de preguntas antes de empezar.';
  }

  return '';
}

function iniciarJuego() {
  const equipos = nombres();
  const problema = problemaAlEmpezar(equipos);

  $('#config-error').textContent = problema;

  if (problema) {
    return;
  }

  const liga = app.rondas.liga.slice();
  const final = app.rondas.final.slice();

  if (equipos.length === 2) {
    empezar(J.nuevaSesion(app.banco, equipos, liga));
  } else {
    empezar(J.nuevoTorneo(app.banco, equipos, liga, final));
  }
}

function cambiarRondas(evento) {
  const { clave, r } = evento.target.dataset;
  const valor = Math.round(Number(evento.target.value));

  if (clave && valor >= 1) {
    app.rondas[clave][Number(r)] = valor;
  }

  if (evento.target.type === 'number') {
    pintarConfig();
  }
}

export function iniciarConfiguracion() {
  $('#equipos').addEventListener('input', pintarConfig);
  $('#config').addEventListener('change', cambiarRondas);
  $('#subir').addEventListener('click', () => $('#archivo').click());
  $('#archivo').addEventListener('change', subirHoja);
  $('#plantilla').addEventListener('click', descargarPlantilla);
  $('#iniciar').addEventListener('click', iniciarJuego);
}
