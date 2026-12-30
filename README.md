# BattleChord

Juego arcade para aprender a tocar acordes de teclado y enlazarlos en progresiones, contra el reloj. Web estática, sin backend ni compilación: HTML, CSS y módulos JavaScript.

## Probarlo en local

```sh
npm start        # sirve la carpeta en http://localhost:8080
npm test         # pruebas de la lógica (Node 18 o posterior)
```

Hay que servirlo por HTTP: abrir `index.html` como archivo no carga los módulos.

## Publicar en GitHub Pages

Sube el repositorio y activa *Settings → Pages → Deploy from a branch* (rama `main`, carpeta raíz). Todas las rutas son relativas.

## Controles

- **MIDI**: pulsa «Conectar MIDI». Requiere un navegador con Web MIDI (Chrome, Edge o Firefox) y HTTPS o `localhost`.
- **Teclado del ordenador** (posiciones físicas, también en teclado español):
  - Octava grave desde do4: blancas `Z X C V B N M`, negras `S D G H J`.
  - Octava aguda desde do5: blancas `Q W E R T Y U`, negras `2 3 5 6 7`.
- `Esc`: pausa.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `js/core/` | Acordes, detección, fases, secuencias, tiempo y guardado. Sin DOM; cubierto por las pruebas. |
| `js/input/` | MIDI, teclado del ordenador y unión de notas pulsadas. |
| `js/audio/` | Motor, metrónomo y un archivo por skin en `patches/`. |
| `js/ui/` | Vistas, piano guía, fondos y efectos. |
| `css/skins.css` | Colores, tipografías y teclas de cada skin. |

## Ajustar durante las pruebas de juego

- Tiempos, recompensas, ventana de pulso y tempo: `js/config.js`.
- Fases y progresiones: `js/core/levels.js`.
- Volumen de cada skin: `trim` (instrumento) y `sfxTrim` (efectos) en `js/audio/patches/`.

## Tipografías

Archivo, Archivo Narrow, Archivo Black, Barlow, Barlow Condensed, IBM Plex Mono y Space Grotesk, incluidas en `assets/fonts/` bajo la SIL Open Font License (ver `assets/fonts/licenses/`).
