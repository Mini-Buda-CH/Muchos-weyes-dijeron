# Muchas Personas Dijieron

Juego de repaso para el salón al estilo de los concursos de encuestas. El profesor carga sus preguntas
desde Excel, dirige el juego desde un panel y proyecta un tablero para el grupo. Es una página estática:
no necesita servidor, base de datos ni instalación.

## Tecnologías
- HTML, CSS y JavaScript con módulos ES, sin frameworks ni compilación.
- [SheetJS](https://sheetjs.com) 0.18.5 para leer y escribir Excel (incluido en `assets/vendor/`).
- Fuentes Nunito, Inter y DSEG7 incluidas en `assets/fonts/`.
- Pruebas con el corredor nativo de Node (`node --test`), sin dependencias.
- Publicación con GitHub Pages, sin GitHub Actions.

## Publicar con GitHub Pages
1. Crea un repositorio **público** y sube el contenido del proyecto a la raíz (`index.html` en la raíz).
2. En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch**.
3. Elige la rama `main` y la carpeta `/ (root)`, y guarda.
4. En unos minutos queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Ejecutar en tu computadora
Los módulos ES necesitan un servidor local; abrir el archivo con doble clic no funciona.

En Windows (PowerShell), con Python o con Node instalado:
```powershell
git clone https://github.com/TU-USUARIO/NOMBRE-DEL-REPO.git
cd NOMBRE-DEL-REPO
py -m http.server 8000
```
```powershell
npx --yes serve -l 8000
```
Abre `http://localhost:8000` y deja la ventana de PowerShell abierta mientras juegas.

## Cómo se usa
1. Pulsa **Descargar plantilla** y llena la hoja: una pregunta por renglón con `Pregunta | Opción 1 … Opción 6`,
   de la respuesta más popular a la menos popular. No escribas puntos; la página los reparte.
2. Sube tu hoja, escribe los equipos (uno por renglón) y configura las rondas.
   Con 2 equipos es una sesión; con 3 o más se arma un torneo.
3. Pulsa **Empezar** y luego **Abrir tablero**; lleva esa ventana al proyector y haz clic en ella
   para activar el sonido y la pantalla completa.

Teclas del panel: `A` y `B` quién contestó primero, `1` a `6` revelar, `X` error, `N` siguiente, `Z` deshacer.
La partida se guarda sola en el navegador.

Las reglas completas están en [docs/01-requisitos.md](docs/01-requisitos.md).

## Estructura
```
index.html            panel del profesor
tablero.html          tablero del proyector
src/
  core/               reglas del juego sin DOM: preguntas, sesión, torneo
  shared/             guardado en el navegador y ayudas de HTML
  panel/              estado, configuración y pantalla de juego del panel
  tablero/            dibujo del tablero y sonidos
  styles/             variables de diseño, estilos comunes, panel y tablero
assets/               fuentes, imágenes y SheetJS, con sus licencias
tests/                pruebas de preguntas, sesión y torneo
docs/                 requisitos, diseño, fases y auditoría de diseño
```

## Desarrollo
```bash
npm test
```
```bash
npm run zip
```
`npm run zip` crea `dist/muchas-personas-dijieron.zip` con todo el proyecto listo para un repo público,
sin las herramientas de IA (`.claude/`) ni la carpeta `dist/`.

## Fases y pendientes
El avance por fases (requisitos, diseño, codificación, pruebas y mantenimiento) y las tareas pendientes
están en [docs/03-fases.md](docs/03-fases.md). El diseño está en [docs/02-diseno.md](docs/02-diseno.md)
y la auditoría en [docs/auditoria-diseno.md](docs/auditoria-diseno.md).

## Créditos
- SheetJS (Apache 2.0), fuentes DSEG7, Nunito e Inter (SIL Open Font License); licencias junto a cada archivo.
- Medallas y trofeo del Excel original; confirmar su atribución antes de publicar.
