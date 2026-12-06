// Datos y atajos que comparten las pruebas
import * as J from '../src/core/juego.js';

// Una fila de la hoja: pregunta y hasta 6 opciones
export function fila(pregunta, opciones) {
  const celdas = [0, 1, 2, 3, 4, 5].map(k => opciones[k] || '');

  return [pregunta, ...celdas];
}

// Banco de n preguntas con 3 opciones cada una
export function banco(n) {
  const filas = Array.from({ length: n }, (_, i) => fila(`P${i}`, ['uno', 'dos', 'tres']));

  return J.validarFilas([J.ENCABEZADOS, ...filas]).preguntas;
}

// Números al azar repetibles para que las pruebas den siempre lo mismo
export function semilla(valor = 7) {
  let x = valor;

  return () => {
    x = (x * 16807) % 2147483647;

    return x / 2147483647;
  };
}

// Juega al azar hasta que se cumpla la condición de fin
export function jugarHasta(s, rng, termino, limite) {
  for (let pasos = 0; !termino(); pasos++) {
    if (pasos >= limite) {
      throw new Error('el juego no termina');
    }

    J.siguiente(s, rng);

    while (s.q && s.q.fase !== 'cerrada') {
      J.elegirTurno(s, rng() < 0.5 ? 'a' : 'b');

      const ocultas = s.q.rev
        .map((revelada, k) => (revelada ? -1 : k))
        .filter(k => k >= 0);

      if (rng() < 0.5) {
        J.error(s);
      } else {
        J.revelar(s, ocultas[Math.floor(rng() * ocultas.length)]);
      }
    }
  }
}
