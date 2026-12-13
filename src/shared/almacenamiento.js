// Partida guardada en el navegador; el tablero la lee para sincronizarse

export const CLAVE = 'mpd';
export const CLAVE_HISTORIAL = 'mpd-hist';

export function leer(clave) {
  try {
    return JSON.parse(localStorage.getItem(clave));
  } catch {
    return null;
  }
}

// Lanza un error si el navegador no deja guardar
export function escribir(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

export function borrar(clave) {
  localStorage.removeItem(clave);
}
