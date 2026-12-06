// Pruebas del banco de preguntas
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../src/core/juego.js';
import { fila, semilla } from './ayudas.js';

test('validación: acepta filas buenas, ignora vacías y huecos entre opciones', () => {
  const { preguntas, errores } = J.validarFilas([J.ENCABEZADOS, fila('P', ['a', '', 'b']), []]);

  assert.deepEqual(errores, []);
  assert.deepEqual(preguntas, [{ pregunta: 'P', opciones: ['a', 'b'] }]);
});

test('validación: mensajes por fila', () => {
  const filas = [
    J.ENCABEZADOS,
    fila('Una', ['a']),
    fila('', ['a', 'b']),
    fila('Rep', ['Oxxo', 'oxxo ', 'c']),
  ];

  const { preguntas, errores } = J.validarFilas(filas);

  assert.equal(preguntas.length, 0);
  assert.match(errores[0], /^Fila 2: necesita al menos 2 opciones/);
  assert.match(errores[1], /^Fila 3: falta la pregunta/);
  assert.match(errores[2], /^Fila 4: opciones repetidas: oxxo/);
});

test('repartir100: enteros distintos de al menos 1, de mayor a menor, que suman 100', () => {
  const rng = semilla(3);

  for (let n = 2; n <= 6; n++) {
    for (let i = 0; i < 300; i++) {
      const valores = J.repartir100(n, rng);

      assert.equal(valores.length, n);
      assert.equal(valores.reduce((a, b) => a + b, 0), 100);
      assert.equal(new Set(valores).size, n);

      valores.forEach((valor, k) => {
        assert.ok(Number.isInteger(valor) && valor >= 1);

        if (k) {
          assert.ok(valores[k - 1] > valor);
        }
      });
    }
  }
});
