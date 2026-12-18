// Ayudas para la página
import { tabla } from '../core/torneo.js';

export function $(selector) {
  return document.querySelector(selector);
}

const ENTIDADES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

// Evita que un nombre o pregunta se lea como HTML
export function escapar(texto) {
  return String(texto ?? '').replace(/[&<>"]/g, c => ENTIDADES[c]);
}

// Tabla de posiciones; nombre(id) devuelve el nombre ya escapado
export function htmlTabla(T, g, nombre) {
  const titulo = T.grupos.length > 1 ? `Grupo ${'AB'[g]}` : 'Tabla';

  const filas = tabla(T, g).map((fila, i) => {
    return `<tr>
      <td>${i + 1}</td>
      <td>${nombre(fila.id)}</td>
      <td>${fila.pj}</td>
      <td>${fila.pg}</td>
      <td>${fila.pts}</td>
    </tr>`;
  });

  return `<table class="tabla">
    <caption>${titulo}</caption>
    <tr>
      <th>#</th>
      <th>Equipo</th>
      <th>PJ</th>
      <th>PG</th>
      <th>Pts</th>
    </tr>
    ${filas.join('')}
  </table>`;
}
