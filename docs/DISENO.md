# Guía de diseño

Sistema «Relieve» (D-032). Los valores viven en `packages/tokens`; aquí se explica cuándo usar cada
uno.

## Colores

| Nombre | Claro | Oscuro | Para qué |
| --- | --- | --- | --- |
| `papel` | `#F2F5F0` | `#0E1D16` | Fondo general |
| `papel-alto` | `#FFFFFF` | `#172B21` | Secciones que resaltan y campos |
| `mesa` | `#E4EAE1` | `#14271E` | Fondo de apoyo |
| `tinta` | `#14261D` | `#E9EDE6` | Texto |
| `tinta-suave` | `#465A4D` | `#A9B8AD` | Texto secundario |
| `monte` | `#1F3D2E` | `#A8CDB4` | Títulos pequeños y enlaces |
| `monte-oscuro` | `#14291F` | `#C4DFCC` | `monte` con el mouse encima |
| `accion` | `#1F3D2E` | `#D9A54A` | Fondo del botón principal; su letra es `accion-letra` |
| `accion-fuerte` | `#2F5A45` | `#E6B965` | `accion` con el mouse encima |
| `arcilla` | `#9A4826` | `#F0A080` | Solo errores y fechas vencidas |
| `curva` | `#C6D0C6` | `#31473B` | Solo adorno: curvas de nivel y divisiones |
| `foco` | `#14261D` | `#E9EDE6` | Contorno de lo que tiene el foco |
| `logo` | `#1F3D2E` | `#E9EDE6` | Trazo del logo |
| `oro` | `#D9A54A` | igual | Cima del logo y botón dorado; su letra es `oro-letra` |
| `noche` | `#0F2119` | igual | Portada, encabezado, menú y pie, con la clase `fondo-noche` |
| `ladera` | `#466E54` | igual | Solo adorno: las curvas más cercanas de la montaña |
| `amanecer` | `#FFE09A` | igual | Solo adorno: la luz detrás de la montaña |

- **El oro sobre fondo claro tiene contraste 2,0.** Ahí no sirve para texto, íconos con significado ni
  foco: solo adorno, o fondo con letra oscura.
- **`fondo-noche`** pinta una sección oscura en cualquier modo. Adentro, `tinta`, `tinta-suave`,
  `curva`, `foco` y `logo` toman solos sus tonos claros.
- Todo texto cumple AA (4,5 o más). Si agrega un color, mida su contraste en los dos modos.

## Letra

Geologica para títulos y texto. Tamaños: `text-portada`, `text-titulo`, `text-subtitulo` y
`text-entrada` (el párrafo que sigue al titular). El resto usa los de Tailwind.

El peso es 600 en la portada, los títulos, los subtítulos y los botones. La portada y los títulos de
sección llevan además un espaciado entre letras de -0,03em. Los dos valores ya vienen en
`text-portada` y `text-titulo`: no agregue `font-bold`.

## Botones

| Papel | Dónde |
| --- | --- |
| `principal` | La acción más importante sobre fondo claro |
| `dorado` | La acción más importante sobre `fondo-noche` |
| `contorno` | Solo en el encabezado |
| `texto` | La segunda acción, al lado de la principal |

Con `href` es un enlace; sin él, un `<button>`. Todos miden al menos 44 px de alto. El radio es de
10 px (`rounded-boton`).

`magnetico` se pone solo en la acción principal. Con mouse, el botón se corre hasta 5 px y se inclina
hasta 5 grados hacia el cursor. Con el dedo son 7,5 px y 7,5 grados, y si la persona empieza a desplazar
la página, vuelve a su sitio.

## Movimiento

| Duración | Para qué |
| --- | --- |
| `--duracion-rapida`, 160 ms | Color y presión |
| `--duracion-media`, 420 ms | Adornos, como el subrayado, y cambios grandes de lugar: abrir el menú (W2) o cambiar de celular en los ejemplos (W3) |
| 260 y 520 ms | Lo que va de un lugar a otro como una sola pieza: el borde de adelante tarda 260 y el de atrás 520 |
| `--duracion-lenta`, 760 ms | Reservada para un cambio grande de la portada; la montaña tiene su propia línea de tiempo |
| `--duracion-regreso`, 500 ms | Solo el regreso del botón magnético |

Curvas: `ease-suave` para lo que responde a la persona, `ease-viaje` para lo que va de un lugar a otro
y `ease-rebote` solo para el regreso del botón. Con movimiento reducido quedan los cambios de color y
se quita lo que se desplaza.

Las pestañas de los ejemplos, las tarjetas de los tipos de página y «¿Quién cambia después…?» se mueven como una
sola pieza: el borde de adelante sale primero y el de atrás lo alcanza. Hacia atrás, al revés.

**`@property` es global**, aunque esté dentro de un componente. Un nombre registrado cambia esa variable en toda la
página: antes de registrar uno, búsquelo en `apps/web/src`.

**Un solo momento automático por página.** En el inicio es la montaña y dura menos de 5 segundos. Todo lo
demás responde a la persona. Nada va en bucle.

## Portada

La línea del logo se dibuja, se abre en curvas de nivel, la cima se enciende y una onda recorre las
curvas. Al bajar, el texto se va con la página, las curvas caen y la montaña se acerca hasta mostrar
páginas reales.

- El titular y los botones se leen y se tocan desde el primer instante: nunca esperan la animación.
- **La luz es un amanecer:** sale por detrás del filo, baja y ancha, y la montaña la tapa. Pasa del dorado
  al verde. Con naranja sobre verde se vuelve café.
- Las curvas toman su color al abrirse. Antes de eso no se ve un bloque plano.
- La cima y las curvas no tocan el texto ni los botones.
- **Las curvas responden solo con la portada arriba:** al mouse, y al dedo cuando se mueve de lado. Un dedo
  que baja o sube la página no las levanta: la cima rebotaría.
- La posición de la montaña sale de la caja `.montana` en CSS. El canvas la lee; no la calcula aparte.

## Lo que responde al desplazamiento

Use `alDesplazar` de `apps/web/src/desplazamiento.ts`, no `scrollY`. En el celular, la barra del navegador
cambia `scrollY` al esconderse y al volver, y parece que la persona cambió de dirección. La portada y el
encabezado ya la usan.

## Encabezado, menú y pie

- Las secciones salen de `apps/web/src/datos/secciones.ts`. Una sección se publica cuando `lista` es
  `true`; entonces aparece a la vez en el encabezado, el menú y el pie.
- El encabezado se vuelve vidrio al bajar 40 px, se esconde al bajar y vuelve al subir. No se esconde
  mientras el teclado esté en él. El vidrio lleva 80 % de `noche`: el texto se lee aunque pase por una
  sección blanca.
- El menú del celular es un `<dialog>` que cubre la pantalla desde su botón. «Cerrar» queda donde estaba «Menú».
  Cada sección dice qué hay en ella, la actual va marcada y el botón para escribirnos queda siempre abajo.
- El pie repite todas las secciones en letra grande. Sin JavaScript, «Menú» lleva al pie.

## Lo que se abre encima

El menú, los tipos de página en el celular y el buscador son `<dialog>` que se abren con `abrirCapa`, de
`apps/web/src/capas.ts`. «Atrás» cierra la de encima, la página queda donde estaba y el foco vuelve a su botón.

**Tocar algo nunca mueve la página.** Lo que se cambia ocupa el mismo lugar que lo anterior, y los botones de opción
ocultos no la hacen saltar (`apps/web/src/sin-salto.ts`).

## Páginas y precios

- **El mensaje dorado sale de la pantalla del celular.** La pantalla y las miniaturas son la misma pieza
  (`servicios/Pantalla.astro`), hecha con HTML y fotos reales.
- **La tarjeta sigue al dedo.** Con más de un 28 % del ancho, o un gesto rápido, cambia; si no, vuelve. Mientras se
  desliza, el botón y los enlaces no sienten el dedo. Con «Anterior» y «Siguiente» se hace lo mismo.
- **Las curvas del fondo se acomodan** al cambiar de tipo y al dedo o el mouse (`servicios/curvas-vivas.ts`). Detrás
  del texto van más suaves. Cuando nada cambia, no dibujan.
- **Incluye y No incluye siempre están a la vista**, con lo que el cliente paga después.

## Ejemplos y fichas

- **El marco del celular** es `apps/web/src/componentes/Marco.astro` y lo usan los ejemplos y los tipos de página.
- **El celular de los ejemplos** es `apps/web/src/ejemplos/Celular.astro`. Su ancho es `--w` y el alto siempre es 2,144 veces el
  ancho: no lo acorte para que quepa. El botón se pega al borde inferior cuando ya se ve buena parte del
  celular. Por eso ningún contenedor suyo puede llevar `overflow: hidden`; use `overflow: clip`.
- **La página de adentro se queda quieta.** Es una captura de la primera pantalla de la demo, sin precios ni
  teléfonos.
- **Las fichas usan los colores y la letra de su negocio** (`negocios.css`), también en modo oscuro. Cada una
  tiene una composición distinta. El encabezado, el pie y los botones son de AndeanCode.
- **Un punto sobre una foto señala algo que se ve en ella.** Lo que alguien dice se muestra como un mensaje.
- **Las piezas de las demos se hacen con HTML**, no con capturas pequeñas: el calendario, la medida, el implante.
- **Primero lo que le sirve al dueño y al final los datos de apoyo**, en letra pequeña: la velocidad y las fotos.

## Logo

`apps/web/src/componentes/Logo.astro`. No se redibuja ni se le cambia el color de la cima. En el
favicon va sobre un cuadrado verde, con el trazo más grueso para que se lea a 16 px.

## Qué evitamos

Fondo crema, etiquetas sobre los títulos, flechas en los botones, puntos medios, una palabra en
cursiva, brillos borrosos, todo en tarjetas, tres tarjetas con ícono, bordes de color a la izquierda,
secciones numeradas sin ser pasos, secciones que aparecen al bajar, emojis como íconos, un subtítulo
que repite el titular y frases «no es X, es Y».
