// Punto de entrada de la lógica del juego
// Las acciones cambian el estado en su lugar; el panel guarda una copia antes para poder deshacer
import { siguienteEnSesion } from './sesion.js';
import { siguientePartido } from './torneo.js';

export { ENCABEZADOS, validarFilas, repartir100 } from './preguntas.js';

export {
  nuevaSesion,
  mult,
  puedeElegirTurno,
  elegirTurno,
  revelar,
  error,
  revelarResto,
} from './sesion.js';

export { nuevoTorneo, formato, tabla, etiquetaPartido } from './torneo.js';

// Un solo botón Siguiente para la sesión y para el torneo
export function siguiente(s, rng = Math.random) {
  if (s.fin && s.torneo && !s.torneo.podio) {
    siguientePartido(s);
    return;
  }

  siguienteEnSesion(s, rng);
}
