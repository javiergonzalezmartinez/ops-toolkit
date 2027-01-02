# Kit: cómo está hecho y cómo reutilizarlo

`docs/pack/` y la portada (`docs/index.html`) se generan. No se editan a mano: se edita `kit/` y se ejecuta

```
python3 kit/build.py
```

Sin dependencias. Cada página sale como un solo archivo, sin peticiones externas.

| Archivo | Qué es |
|---|---|
| `kit/pages/` | Las calculadoras: entradas, fórmulas (`CALC` o `HPModels`) y textos de método. **Las fórmulas se tocan aquí.** |
| `kit/catalog.py` | Título, pregunta, familia, palabras de búsqueda y recorridos. Una línea por herramienta. |
| `kit/kit.css` | Colores, tipografía y composición. |
| `kit/viz.js` | Dibuja cualquier gráfico a partir de una escena (`rect`, `line`, `poly`, `circ`, `text`) con colores por función: `ok`, `amber`, `red`, `ink`… |
| `kit/shell.js` | Lo común: cifras, casos, enlace, marca, exportación, presentación, inserción. |
| `kit/home.html`, `kit/home.css`, `kit/home.js` | La portada: el turno minuto a minuto, el coste hora y el buscador. Los problemas que lista están en `PROBLEMS`, en `kit/catalog.py`. |
| `kit/plant.html`, `kit/plant.css`, `kit/plant.js`, `kit/plant-page.js` | `docs/planta.html`: reparte entre las calculadoras la planta que llega de line-sim en el enlace. Si cambias los controles de B02, B03, X09, X21 o X50, revisa `plant.js`. |
| `kit/plant.html`, `kit/plant.css`, `kit/plant.js`, `kit/plant-page.js` | `docs/planta.html`: reparte entre las calculadoras la planta que llega de line-sim en el enlace. Si cambias los controles de B02, B03, X09, X21 o X50, revisa `plant.js`. |
| `kit/search.js` | El buscador, común a la portada y al índice. |
| `kit/engine.js`, `kit/heroes.js` | Motor de las páginas A–H y el visual propio de cada una. |
| `kit/xpage.js`, `kit/retrace.js`, `kit/extras.js` | Visten las páginas X: recolocan sus controles, redibujan su SVG a cualquier ancho y añaden visuales propios. |
| `kit/make_thumbs.js` | Opcional (Node y Playwright): rehace las miniaturas del índice con los gráficos reales. |

## Añadir la herramienta 92

1. Crea `kit/pages/X64_Nombre.html` copiando una página X sencilla (`X52_OEE.html` es la más corta). Necesita tres cosas: controles con `id`, una función `calc()` y dos huecos: `<div class="kpis" id="kp">` y `<svg id="ch" width="860" height="300">`.
2. Dibuja en el SVG con `rect`, `line`, `polyline`, `circle` y `text`. El kit lo adapta a móvil, le pone lectura al pasar el dedo y lo exporta.
3. Añade su línea en `kit/catalog.py`. `k=2` elige qué cifra va en grande.
4. `python3 kit/build.py` y `pytest`. Actualiza el número de páginas en `test_pack.py`.

Con eso ya tiene mandos deslizantes, casos, enlace, marca, presentación, PNG, SVG, CSV e impresión.

## Regla de color

El amarillo solo significa «esto se puede tocar». No se usa para nada más.

## Tipografía

Barlow (SIL Open Font License 1.1, `kit/fonts/OFL-Barlow.txt`), recortada al alfabeto que usan las páginas.
