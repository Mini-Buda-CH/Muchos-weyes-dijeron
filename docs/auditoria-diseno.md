# Auditoría de diseño

Fecha: diciembre de 2026.
Páginas revisadas: `index.html` (panel del profesor) y `tablero.html` (proyector).

## Herramientas

| Skill | Qué se usó | Resultado |
|---|---|---|
| impeccable | `detect` sobre HTML, CSS y JS | Sin hallazgos en el código |
| ui-ux-pro-max | Guía de foco visible y contraste en tema oscuro | Contraste y foco correctos |
| hallmark | `sloplint --scope app` | 12 FAIL antes, 7 después (ver decisiones) |
| taste-skill | `copy-lint` de los textos | 0 FAIL, 0 WARN en ambas páginas |

Además se revisó la página renderizada con Playwright en 1280×900, 375×800 (celular), 1920×1080 y 1280×720:
contraste de cada texto, tamaño de cada control, desborde horizontal y orden del foco con teclado.

## Puntaje

| Dimensión | Puntaje | Hallazgo principal |
|---|---|---|
| Accesibilidad | 4 | Contraste AA en todo el texto, foco visible, controles de 44 px o más |
| Rendimiento | 3 | SheetJS pesa 860 KB; se carga solo en el panel |
| Tokens de diseño | 4 | Todos los colores salen de `tokens.css` |
| Adaptación a pantallas | 4 | Sin desborde a 375 px; el tablero escala con el ancho |
| Integridad | 4 | Un solo sistema visual, fiel a la guía DESIGN.md |
| **Total** | **19/20** | Excelente |

## Corregido

1. **Respuestas largas cortadas en el tablero.** Las fichas cortaban el texto con puntos suspensivos;
   ahora bajan a un segundo renglón. Probado con respuestas de más de 50 letras.
2. **Equis fija con movimiento reducido.** Con esa preferencia del sistema la equis de error se quedaba
   en pantalla; ahora aparece y desaparece sin animación.
3. **Botones deshabilitados solo con opacidad.** Ahora cambian relleno, texto, borde y cursor.
4. **Títulos en mayúsculas encimados.** El interlineado de 0.95 se subió a 1 y los títulos reparten
   mejor el texto entre renglones.

## Decisiones (no se cambian)

| Hallazgo | Razón |
|---|---|
| Blanco puro en textos y fichas | Lo pide la guía DESIGN.md (Snow #ffffff) |
| Etiquetas en mayúsculas ("BOLSA", "RONDA 1", título de tabla) | Lo pide la guía; en el proyector miden 18 px o más |
| Guion en "1–6" | Es un rango numérico bien escrito |
| Punto medio en la línea de teclas | Ayuda corta; no es un dato que se lea en columnas |
| Sello Hallmark en el CSS | Requisito interno de esa skill, no de calidad |
| `overflow-x: clip` en html y body | No hay desborde medido en ningún tamaño |
| Números sin cifras tabulares | La fuente DSEG7 ya tiene todos los dígitos del mismo ancho |

## Pendiente

- Atribución de medallas y trofeo si son de Flaticon.
- SheetJS 0.18.5 es la última versión en npm; la oficial más nueva vive en su propio CDN.
