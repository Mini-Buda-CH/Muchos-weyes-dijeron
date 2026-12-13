# Diseño

## Guía visual
Basada en la guía DESIGN.md del autor: fondo índigo profundo, un solo color de acento (blurple)
para la acción principal y el equipo activo, títulos gruesos en mayúsculas y números en display digital.
Todas las variables viven en `src/styles/tokens.css`.

| Uso | Variable | Valor |
|---|---|---|
| Fondo | `--cosmos` | #0e0f2d |
| Tarjetas | `--chrome` | #23272a |
| Campos y fichas ocultas | `--superficie` | #2c2f33 |
| Acción principal y equipo activo | `--blurple` | #5865f2 |
| Números del marcador | `--naranja` | #fda220 |
| Errores | `--rojo` | #de2761 |
| Correcto | `--verde` | #57f287 |
| Texto de apoyo | `--niebla` | #babcd9 |

## Tipografía
- **Nunito 900** en mayúsculas para títulos (sustituto de ABC Ginto Nord).
- **Inter** para el texto (sustituto de ABC Ginto).
- **DSEG7** para los números del marcador y la bolsa.

## Formas
- Botones con radio de 12 px y al menos 44 px de alto.
- Tarjetas con radio de 16 px y sin sombras.

## Pantallas
- **Panel (`index.html`):** configuración (preguntas, equipos, rondas) y juego (marcador, estado,
  botones, teclas y rol del torneo).
- **Tablero (`tablero.html`):** presentación del partido, pregunta con 6 fichas que giran al revelarse,
  marcador, bolsa, equis de error, ganador y podio.

## Arquitectura
- `src/core/`: reglas del juego sin DOM. Se prueban en Node.
- `src/shared/`: guardado en el navegador y ayudas de HTML que usan panel y tablero.
- `src/panel/` y `src/tablero/`: cada vista con su lógica de pantalla.
- `src/styles/`: variables, estilos comunes y uno por vista.
- El panel escribe la partida en `localStorage`; el tablero la lee con el evento `storage`.

La auditoría de diseño está en [auditoria-diseno.md](auditoria-diseno.md).
