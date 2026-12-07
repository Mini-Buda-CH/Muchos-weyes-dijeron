// Estado del panel: partida, historial para deshacer, banco de preguntas y rondas
import { CLAVE, CLAVE_HISTORIAL, leer, escribir, borrar } from '../shared/almacenamiento.js';

// Descarta partidas guardadas con un formato anterior
function leerPartida() {
  const s = leer(CLAVE);
  const valida = s && s.pts && s.banco && s.banco[0] && s.banco[0].opciones;

  return valida ? s : null;
}

const partida = leerPartida();

export const app = {
  s: partida,
  hist: partida ? leer(CLAVE_HISTORIAL) || [] : [],
  banco: [],
  origen: '',
  rondas: { liga: [], final: [] },
};

let pintar = () => {};

export function alCambiar(funcion) {
  pintar = funcion;
}

function guardar() {
  try {
    escribir(CLAVE, app.s);
    escribir(CLAVE_HISTORIAL, app.hist);
  } catch (e) {
    alert(`No se pudo guardar la partida en este navegador; si recargas se perderá. (${e.message})`);
  }
}

function actualizar() {
  guardar();
  pintar();
}

export function empezar(s) {
  app.s = s;
  app.hist = [];
  actualizar();
}

// El historial guarda copias sin el banco para no llenar el navegador
function copia() {
  return JSON.stringify({ ...app.s, banco: null });
}

export function accion(funcion, ...args) {
  const antes = copia();

  funcion(app.s, ...args);

  // Si nada cambió, la acción no aplicaba en ese momento
  if (copia() === antes) {
    return;
  }

  app.hist.push(antes);

  if (app.hist.length > 100) {
    app.hist.shift();
  }

  actualizar();
}

export function deshacer() {
  if (!app.hist.length) {
    return;
  }

  const banco = app.s.banco;

  app.s = JSON.parse(app.hist.pop());
  app.s.banco = banco;
  actualizar();
}

export function terminar() {
  app.s = null;
  app.hist = [];
  borrar(CLAVE);
  borrar(CLAVE_HISTORIAL);
  pintar();
}
