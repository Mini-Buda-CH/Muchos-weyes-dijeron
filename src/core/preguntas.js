// Banco de preguntas

export const ENCABEZADOS = [
  'Pregunta',
  'Opción 1',
  'Opción 2',
  'Opción 3',
  'Opción 4',
  'Opción 5',
  'Opción 6',
];

// Revisa las filas de la hoja; la fila 0 son los encabezados
export function validarFilas(filas) {
  const preguntas = [];
  const errores = [];

  filas.slice(1).forEach((fila, i) => {
    const celdas = Array.from({ length: 7 }, (_, k) => {
      return fila[k] == null ? '' : String(fila[k]).trim();
    });

    if (celdas.every(valor => valor === '')) {
      return;
    }

    const pregunta = celdas[0];
    const opciones = celdas.slice(1).filter(Boolean);
    const problemas = [];

    if (!pregunta) {
      problemas.push('falta la pregunta');
    }

    if (opciones.length < 2) {
      problemas.push('necesita al menos 2 opciones');
    }

    const repetidas = buscarRepetidas(opciones);

    if (repetidas.length) {
      problemas.push(`opciones repetidas: ${repetidas.join(', ')}`);
    }

    if (problemas.length) {
      errores.push(`Fila ${i + 2}: ${problemas.join('; ')}`);
    } else {
      preguntas.push({ pregunta, opciones });
    }
  });

  return { preguntas, errores };
}

function buscarRepetidas(opciones) {
  const minusculas = opciones.map(opcion => opcion.toLowerCase());
  const repetidas = opciones.filter((opcion, j) => minusculas.indexOf(opcion.toLowerCase()) !== j);

  return [...new Set(repetidas)];
}

// Reparte 100 puntos en n valores enteros distintos, de mayor a menor
export function repartir100(n, rng) {
  for (;;) {
    const cortes = new Set();

    while (cortes.size < n - 1) {
      cortes.add(1 + Math.floor(rng() * 99));
    }

    const limites = [0, ...[...cortes].sort((a, b) => a - b), 100];
    const valores = limites.slice(1).map((limite, i) => limite - limites[i]);

    valores.sort((a, b) => b - a);

    if (new Set(valores).size === n) {
      return valores;
    }
  }
}

export function barajar(lista, rng) {
  const copia = lista.slice();

  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));

    [copia[i], copia[j]] = [copia[j], copia[i]];
  }

  return copia;
}
