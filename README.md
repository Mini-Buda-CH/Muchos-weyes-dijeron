# Muchas Personas Dijieron

Juego de repaso para el salón al estilo de los concursos de encuestas: los equipos adivinan las respuestas
más populares. Funciona en el navegador, sin instalar nada.

## Publicarlo con GitHub Pages
1. Crea un repositorio **público** en GitHub.
2. Sube **el contenido** de esta carpeta a la raíz del repositorio (que `index.html` quede en la raíz, no dentro de otra carpeta).
3. En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch**, elige la rama `main`
   y la carpeta `/ (root)`, y guarda.
4. En unos minutos tu página queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Cómo se usa
1. Abre la página (es el panel del profesor) y pulsa **Descargar plantilla**.
2. Llena la hoja: una pregunta por renglón con `Pregunta | Opción 1 … Opción 6`, de la respuesta más popular a la menos
   popular (de 2 a 6 opciones, sin repetir). No escribas puntos: la página reparte 100 puntos al azar cada vez que sale una pregunta.
3. Sube tu hoja, escribe los equipos (uno por renglón), el número de rondas y las preguntas de cada ronda, y pulsa **Empezar**.
   Con 2 equipos es una sesión; con 3 o más se arma un torneo (liga o grupos y luego final).
4. Pulsa **Abrir tablero** y lleva esa ventana al proyector. Haz clic en el tablero para activar el sonido y la pantalla completa.

Teclas en el panel: `A`/`B` quién contestó primero · `1`–`6` revelar · `X` error · `N` siguiente · `Z` deshacer.
La partida se guarda sola en el navegador. Usa Chrome o Edge y abre el panel y el tablero en el mismo navegador.

## Reglas
- Cada pregunta empieza con cara a cara: la respuesta #1 gana el control de inmediato; si no, contesta el otro equipo y gana la más alta.
- Al revelar todas las respuestas, la bolsa es del equipo que contesta. Con 3 errores, el otro equipo puede robar con una respuesta.
- Gana el equipo con más puntos; si hay empate, se juega una pregunta de desempate.

## Créditos
SheetJS (Apache 2.0) y las fuentes DSEG7, Nunito e Inter (SIL Open Font License); sus licencias están en `vendor/` y `fonts/`.
