# @andeancode/tokens

Colores, letra, movimiento y espaciado como tema de Tailwind 4. **Compartido:** los cambios necesitan
la aprobación del otro socio. Cuándo usar cada valor: [docs/DISENO.md](../../docs/DISENO.md).

```css
@import "tailwindcss";
@import "@andeancode/tokens/tema.css";
@import "@andeancode/tokens/geologica.css"; /* opcional: la letra de la marca */
@import "@andeancode/tokens/oscuro.css"; /* opcional: sigue el modo oscuro del dispositivo */
```

Los componentes usan los nombres del tema (`bg-papel`, `text-tinta`), nunca colores sueltos.

## Geologica

`src/fuentes/geologica-es.woff2` sale de [googlefonts/geologica](https://github.com/googlefonts/geologica),
con licencia OFL 1.1 ([OFL.txt](src/fuentes/OFL.txt)). Trae los pesos de 400 a 700 y solo los
caracteres del español, así que pesa 14 KB. Si un texto usa un carácter que no está (por ejemplo `→`
o `€`), ese carácter se ve con la letra del sistema.

Para volver a generarlo, con Python y `pip install fonttools brotli`:

```sh
fonttools varLib.instancer Geologica.ttf wght=400:700 CRSV=0 SHRP=0 slnt=0 -o recorte.ttf
pyftsubset recorte.ttf --flavor=woff2 --output-file=geologica-es.woff2 \
  --layout-features=kern,liga,mark,mkmk,ccmp,locl,tnum,lnum \
  --unicodes="20-7E,A0,A1,AA,AB,B0,B7,BA,BB,BF,C1,C9,CD,D1,D3,DA,DC,E1,E9,ED,F1,F3,FA,FC,2013,2014,2018,2019,201C,201D,2026"
```

Las medidas del respaldo salen de comparar el ancho medio de los textos de la página en Geologica y en
la letra del dispositivo: `size-adjust` es esa división, y `ascent-override` y `descent-override` son
los de Geologica (97,5 % y 27,5 %) divididos por `size-adjust`.
