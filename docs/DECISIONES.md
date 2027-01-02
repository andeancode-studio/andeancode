# Decisiones

Una entrada por decisión. Si algo cambia, se agrega una decisión nueva que nombra la anterior; no se
borra la vieja. Salvo donde se indica, vienen del plan final acordado el 18 de diciembre de 2026.

## D-001. Un repositorio, con dueño por carpeta

Monorepo de pnpm con la página, el panel y los Workers. Cada aplicación se publica por separado.
Cada carpeta tiene un responsable (ver [README](../README.md)); `contracts`, `tokens`, `ui`,
`config` y `.github` son compartidas y necesitan la aprobación del otro socio.

## D-002. Página con Astro, Svelte y Tailwind

Astro 7 estático, islas de Svelte 5 y Tailwind 4. Estilo topográfico con el trazo en SVG, sin 3D en
el MVP. El relieve 3D queda para después.

## D-003. Panel con SvelteKit, por capas

Pantallas, servidor, servicios, repositorios y dominio puro. Cada capa solo llama a la siguiente y
cada cambio de datos queda en la auditoría.

## D-004. Base de datos D1

Es gratis, vive en la misma cuenta de Cloudflare y permite restaurar hasta 7 días. Se descartó
Neon: en el plan gratuito se duerme a los 5 minutos y solo restaura 6 horas. La experiencia con
PostgreSQL se gana en la demo de la veterinaria.

Convenciones: ids ULID, pesos en enteros y fechas en UTC que se muestran en hora de Bogotá.

## D-005. Entrada al panel con Cloudflare Access

Cada socio entra con su cuenta de Google. El panel valida además el token en cada petición, como
segunda cerradura. El modo de desarrollo solo existe en el servidor local.

## D-006. Repositorio público y sin secretos

Da Actions gratis, ramas protegidas y portafolio. Nunca lleva secretos ni datos de personas. GitHub
escanea los secretos y bloquea el push que traiga uno.

## D-007. La página solo escribe, nunca lee

La página y las demos envían datos a la API de captura, que no tiene rutas de lectura. Solo el panel
lee la base. Así, vulnerar la página no expone datos de clientes. ESLint impide importar la base
desde `apps/web`.

## D-008. Contrato compartido y simulación

El formulario y el Worker usan los mismos esquemas de `packages/contracts`. La simulación y el
Worker comparten también el manejador HTTP, para que no puedan responder distinto. Detalle en
[CONTRATO.md](CONTRATO.md).

## D-009. Condiciones para los clientes

Sin permanencia mínima. Mantenimiento opcional, que se cancela con 15 días de aviso. Garantía de 30
días después de publicar, pagos 50/30/20 y 2 rondas de ajustes.

## D-010. Planes de mantenimiento

Reemplazada por D-036.

**Esencial:** responde al siguiente día hábil. **Prioritario:** responde el mismo día.

## D-011. Precios base

Definidos y aprobados por los socios; se guardan en un documento privado de los socios, fuera del
repositorio.

## D-012. WhatsApp en una variable de configuración

El número va en `PUBLIC_WHATSAPP`. El número y el dominio se definen a más tardar el 6 de enero.

## D-013. Pruebas del MVP

Vitest, Playwright con axe y Lighthouse en cada PR, más la lista de chequeo de [PLAN.md](PLAN.md)
antes de publicar. El plan formal llega cuando el panel esté completo.

## D-014. Protección de `main`

Solo se entra a `main` por PR y con el chequeo «Resultado» en verde. Las carpetas compartidas
necesitan la aprobación del otro socio (CODEOWNERS); el resto no exige aprobación, para no frenar a
quien trabaja en su propia carpeta.

## D-015. W6 lo hace Juan Camilo dentro de `apps/web`

Es la única excepción al dueño de la carpeta, para descargar a Samuel.

## D-016. Reglas de las etapas de una empresa

Recorrido: nuevo, contactado, demo vista, reunión, propuesta y cliente. Desde cualquiera se puede
pasar a en pausa o descartada.

**Por confirmar en P1** (detalle agregado en el bloque 0): en el recorrido solo se avanza y se
pueden saltar etapas; desde en pausa o descartada se vuelve a cualquier etapa.

## D-017. Ventas desde el 12 de enero y horario de contacto

El 11 de enero de 2027 es festivo. Por la Ley 2300 solo se contacta a prospectos de lunes a viernes
de 7 a. m. a 7 p. m. y los sábados de 8 a. m. a 3 p. m., nunca en domingos ni festivos.

## D-018. Formón y la veterinaria

Formón termina a más tardar el 21 de diciembre. La demo de la veterinaria empieza el 12 de enero, en
paralelo con las ventas.

## D-019. El primer cliente va antes que P6 y P7

Su proyecto tiene prioridad sobre la operación del panel. Mientras tanto, los proyectos y cobros se
llevan en la hoja de cálculo.

## D-020. Hoja de prospectos privada

Hasta que exista el CRM, los prospectos se anotan en una hoja compartida solo entre los dos socios,
porque tiene datos personales (Ley 1581). Después se pasan al panel.

## D-021. La captura no confirma lo que no guarda

Decidido en el bloque 0. Hasta que P2 conecte la base de datos, el Worker responde 500 a las
solicitudes fuera del modo simulado. Así, publicarlo por error no pierde mensajes de prospectos.

## D-022. D-016 confirmada

Confirmada por Juan Camilo el 19 de diciembre de 2026, en el bloque P1. En el recorrido solo se
avanza y se pueden saltar etapas. Para retroceder se pasa por en pausa, y desde en pausa o
descartada se vuelve a cualquier etapa. La regla vive en `packages/dominio`.

## D-023. Esquema del MVP

Decidido en el bloque P1.

- **La base también valida.** SQLite no tiene enums: cada lista cerrada (etapa, servicio, tipo de
  evento, demo) lleva un `CHECK` con los valores de `packages/contracts` y `packages/dominio`, y
  una solicitud sin correo ni WhatsApp o sin autorización de datos no entra.
- **Borrar una empresa borra a sus personas.** Contactos, actividades y enlaces `?r=` se borran en
  cascada, para atender una solicitud de supresión (Ley 1581) con un solo cambio. Sus solicitudes
  se conservan sin empresa. Al borrar, la auditoría guarda solo los ids.
- **Los eventos no se enlazan con la empresa al guardarse.** Guardan el código `?r=` y se cruzan
  con `enlaces_demo` al leer: la captura hace una sola escritura y no gasta CPU en consultas.
- **El próximo paso vive en la empresa.** `proximo_paso` y `proximo_paso_en` alimentan la pantalla
  Hoy, sin una tabla de tareas en el MVP.
- **Migraciones con drizzle-kit.** El SQL se genera en `packages/db/migraciones` y Wrangler lo
  aplica a D1. Una prueba falla si el esquema cambia sin su migración.

## D-024. Captura real

Decidido en el bloque P2.

- **Límite de envíos con el enlace de Workers.** 5 solicitudes y 60 eventos por minuto por
  dirección IP, cada ruta con su contador, para que las visitas a las demos no gasten los envíos
  del formulario. No agrega tablas ni escrituras. Es aproximado, y basta contra el abuso.
- **Turnstile que no responde cuenta como rechazo.** La persona ve el error 403 y vuelve a intentar.
  Así nunca se guarda una solicitud sin verificar.
- **El modo real exige todo.** Sin la base, el secreto de Turnstile o los dos límites, el Worker
  responde 500 a las solicitudes, como en D-021.
- **Pruebas contra las migraciones reales.** `@andeancode/db/pruebas` ofrece una D1 en memoria
  sobre SQLite de Node, porque el entorno de pruebas de Workers todavía no acepta Vitest 5.

## D-025. Revisión cruzada en todos los PR

Decidido por Juan Camilo el 20 de diciembre de 2026. Cambia D-014: todo PR a `main` necesita la
aprobación del otro socio, no solo los que tocan carpetas compartidas. Samuel revisa los de Juan
Camilo y Juan Camilo los de Samuel. La regla de `main` exige 1 aprobación y sigue pidiendo la de
CODEOWNERS en lo compartido.

## D-026. Ajustes al esquema tras la revisión de P1

Decidido en la revisión de Samuel del 23 de diciembre de 2026. Cambia dos puntos de D-023.

- **`empresas.etapa` sin CHECK.** Agregar una etapa cambiaría el CHECK y drizzle-kit recrearía la
  tabla. D1 no respeta `PRAGMA foreign_keys=OFF`, así que la recreación borra en cascada contactos,
  actividades y enlaces. La regla ya vive en `packages/dominio`. Una prueba rechaza cualquier
  migración que recree o borre `empresas`, `contactos` o `socios`. Como la migración inicial no se
  había aplicado en ninguna base, se volvió a generar.
- **La supresión (Ley 1581) limpia todo en el mismo `batch`.** Al borrar una empresa por solicitud
  de su titular, el servicio de P4 borra también sus `solicitudes` y deja en `auditoria` solo ids,
  sin los valores de antes. El borrado en cascada por sí solo no basta.

## D-027. Base del panel

Decidido en el bloque P3.

- **Los socios se dan de alta al primer ingreso.** Access ya filtra los dos correos; el panel busca
  el correo en `socios` y, si no está, lo crea con su auditoría. Así ningún correo personal va al
  repositorio público. `activo = false` cierra el panel a un socio aunque Access lo deje pasar.
- **Hoy en un solo viaje a D1.** Solicitudes nuevas, próximos pasos que vencen hoy o antes en hora
  de Bogotá (sin en pausa ni descartadas) y visitas a demos de los últimos 7 días, en un `batch`.
- **`cloudflare:workers` en un solo archivo.** Los servicios reciben la base como parámetro y se
  prueban en Node con la D1 en memoria.
- **D1 local compartida.** El panel y la captura usan el mismo `database_id` de relleno hasta la
  unión, para que `pnpm db:local` prepare la base que usa `pnpm dev:panel`.

## D-028. CRM mínimo

Decidido en el bloque P4.

- **Formularios nativos con Zod.** Acciones de SvelteKit y esquemas de Zod en los servicios, sin
  superforms por ahora: funcionan sin JavaScript, pesan menos y no suman dependencias. Si un
  formulario llega a necesitar validación en vivo, se evalúa superforms.
- **La etapa solo avanza desde la ficha** (D-022): el formulario ofrece solo las etapas posibles y
  el servicio rechaza las demás. Cada cambio deja una actividad «cambio de etapa».
- **Convertir una solicitud** crea la empresa y su contacto, con la fecha en que la persona
  autorizó sus datos, y la marca convertida, en un solo `batch`.
- **Suprimir se confirma escribiendo el nombre de la empresa**, sin diálogos de JavaScript. Borra
  la empresa, sus personas, actividades, enlaces y solicitudes, y deja la auditoría solo con ids
  (D-026). Usa subconsultas, porque D1 acepta máximo 100 parámetros por sentencia.

## D-029. Una solicitud se convierte una sola vez

Decidido en la revisión de P4 (Samuel).

- **La base impide la doble conversión.** `empresas.solicitud_origen_id` es única: si dos envíos
  (un doble clic) convierten la misma solicitud a la vez, el `batch` que llega segundo falla
  entero, sin empresa, contacto ni auditoría, y el panel lleva a la empresa que sí se creó. La
  columna se agrega con `ALTER TABLE`, sin recrear `empresas` (D-026).
- **Un formulario con error vuelve abierto y con lo escrito**, para que el error se vea.
- **Un WhatsApp con +57 debe ser un celular**: 10 dígitos que empiezan por 3. El contrato de
  captura (`packages/contracts`) acepta todavía números cortos; se ajusta aparte, por ser carpeta
  compartida.

## D-030. Ajustes del contrato de captura

Decidido en la revisión del bloque 0 (Samuel).

- **Un `ref` dañado se ignora.** En `/v1/solicitud` y `/v1/evento`, un código `?r=` inválido cuenta
  como ausente: la persona no lo ve ni lo puede corregir, y se perdería el prospecto.
- **Un WhatsApp con +57 debe ser un celular**: 10 dígitos que empiezan por 3, igual que en el panel
  (D-029). Los números extranjeros con `+` se siguen aceptando.
- El error de un correo de más de 254 caracteres sale en español.

## D-031. Enlaces `?r=` a las demos

Decidido en el bloque P5.

- **El código se arma solo**, con el nombre del negocio recortado a 24 caracteres y un sufijo de 4
  al azar sin letras confusas (`cafe-de-prueba-x7k2`). No lleva nombres de personas. Si choca con
  uno existente, se prueba otro.
- **Cada enlace es para una demo** y se crea desde la ficha de la empresa, que muestra la dirección
  para copiar, las visitas y la última.
- **Un enlace se desactiva, no se borra**: si se reenvió a otra persona, las visitas que lleguen
  después ya no cuentan para la empresa, ni en la ficha ni en Hoy.
- **Las direcciones de las demos viven en `packages/dominio`** y cambian cuando haya dominio propio.
- **Cada demo envía la señal desde su propio repositorio**, con el fragmento de `docs/CONTRATO.md`.

## D-032. Sistema de diseño «Relieve»

Decidido en el bloque W1 (Samuel). Reemplaza los valores provisionales de los tokens. La guía de uso
está en [DISENO.md](DISENO.md).

- **Colores de montaña:** verdes, papel claro y oro. Los nombres que ya usaba el panel no cambian.
  El oro sobre fondo claro tiene contraste 2,0: ahí solo es adorno, o fondo con letra oscura.
- **Una sola letra, Geologica**, recortada al español y servida desde el repositorio (14 KB, licencia
  OFL). No se llama a Google Fonts. Una letra de respaldo con medidas parecidas reduce el salto
  del texto al cargar.
- **El modo oscuro va en un archivo aparte.** La página lo activa y sigue al dispositivo, sin botón.
  El panel activa el modo oscuro y la letra cuando Juan Camilo quiera, con una línea para cada uno.
  Mientras tanto, sus títulos dejan de ser Georgia y usan la letra del sistema.
- **Cuatro papeles de botón** que sirven como enlace y como `<button>`: principal, dorado, contorno y
  texto.
- **Efecto magnético solo en la acción principal**, con mouse y con el dedo. Son unas 40 líneas propias,
  sin dependencias. Con movimiento reducido no se activa, y sin JavaScript el enlace funciona igual.
- **El botón de WhatsApp aparece solo si hay número** en `PUBLIC_WHATSAPP` (D-012).
- **El logo es el que ya usan las demos.** No se cambia su forma; en el favicon solo se engruesa el
  trazo.

## D-033. Portada: canvas para el movimiento y SVG para la montaña quieta

Decidido en el bloque W2 (Samuel). Precisa D-002, que pedía el trazo solo en SVG. Sigue sin 3D.

- **El canvas dibuja el movimiento.** Se midió la misma escena con las dos técnicas y la CPU frenada 4 y
  6 veces: el canvas ocupa entre 17 y 40 % del hilo principal y el SVG entre 57 y 94 %. El SVG obliga
  al navegador a leer de nuevo 16 trazos en cada cuadro.
- **El SVG muestra la montaña terminada** sin JavaScript, con movimiento reducido o si el canvas falla.
  Se genera al construir la página, así que no se dibuja a mano.
- **Una sola montaña.** Los dos usan las mismas curvas (`relieve.ts`) y la misma caja de CSS, para que
  nunca se vean distintos.
- **Sin GSAP.** Pesa 46 KB comprimido con ScrollTrigger y las curvas habría que calcularlas igual.
- **La portada retiene la pantalla 0,85 alturas como máximo**, y nada si el texto no cabe completo:
  celular acostado, pantallas muy bajas o letra muy grande.
- **La entrada se ve una sola vez.** Al volver con «Atrás» la montaña ya está terminada. Se sabe por el
  tipo de navegación, sin guardar nada en el navegador.
- **En celulares lentos baja la nitidez, no el movimiento.** Si varios cuadros seguidos se demoran, el
  canvas usa menos píxeles y menos puntos.
- **Las páginas de la montaña son capturas de las demos, sin precios.** Cada pantalla descarga solo las
  suyas: de celular en vertical y de computador en horizontal.

## D-034. Suprimir a una persona o una solicitud sola

Decidido tras la revisión de P4 (Samuel), antes de guardar datos reales (Ley 1581).

- **Una persona se suprime desde su contacto** sin borrar la empresa. Se borran el contacto y las
  solicitudes con su mismo correo o WhatsApp que son de esa empresa o que nadie ha convertido, y sus
  datos salen de la auditoría. La ficha muestra esas solicitudes antes de confirmar, por si un
  número es compartido.
- **Lo que tenga en otras empresas no se toca**: la ficha avisa cuántos contactos o solicitudes de
  otras empresas tienen su mismo correo o WhatsApp, para revisarlos allá.
- **Una solicitud se suprime desde su página**, convertida o no. Si ya se convirtió, la empresa y su
  contacto se quedan y la empresa pierde la referencia a su origen.
- **Se confirma escribiendo el nombre de la persona**, como la supresión de la empresa (D-028).
- **Las actividades no se tocan**: son notas del equipo y pueden nombrar a la persona. Si el titular
  pide borrarlo todo, se suprime la empresa.

## D-035. Lista de correos que pueden entrar al panel

Decidido tras la revisión de P3 (Samuel), antes de publicar.

- **La segunda cerradura también revisa el correo.** Además del token de Access, el panel exige que
  el correo esté en `ACCESS_CORREOS`. Si la política de Access queda mal configurada, un extraño
  recibe 403 y no se da de alta como socio.
- **La lista vive en un secreto de Cloudflare**, no en el repositorio (D-006). Sin la lista, el
  panel no deja entrar a nadie.
- Para sumar o quitar a alguien se cambia el secreto; `socios.activo` sigue sirviendo para bloquear
  a alguien sin tocarlo.

## D-036. Página a precio fijo y planes de mantenimiento

Decidido por los socios el 26 de diciembre de 2026. Reemplaza a D-010 y precisa D-009 y D-011.

- **La página se vende aparte, a precio fijo**, y queda a nombre del cliente, con su dominio, cuando
  termina de pagar.
- **El mantenimiento es una suscripción mensual opcional**, sin permanencia y con 15 días de aviso para
  cancelar (D-009).
- **Esencial:** 2 cambios pequeños al mes y respuesta al siguiente día hábil.
- **Prioritario:** 6 cambios pequeños al mes y respuesta el mismo día hábil.
- **Un cambio pequeño** es un texto, una foto, un precio o el horario. Algo más grande, como una sección
  nueva, se cotiza y se cobra aparte.
- **En los dos planes revisamos que la página funcione y avisamos si hay problemas.** No se promete
  vigilancia permanente hasta que exista Vigía (P8); mientras tanto, la revisión es a mano.
- **La página pública muestra rangos de precio, no cifras exactas**, porque cada trabajo es a la medida.
  Los rangos viven en la configuración privada del despliegue, nunca en este repositorio (D-011).
  **Reemplazado por D-039:** ahora hay un solo «desde» por tipo de página. El resto de D-036 sigue vigente.

## D-037. Política de datos e indexación de la página (W6)

Decidido en el bloque W6.

- **La política de tratamiento de datos vive en `/privacidad/`** (Ley 1581 y Decreto 1377): quién
  es el responsable, qué datos se recogen y para qué, el horario de contacto (D-017), Cloudflare
  como encargado, los derechos del titular y los plazos de respuesta (10 días hábiles para
  consultas, 15 para reclamos). Dice que la IP se usa para limitar envíos y para Turnstile, sin
  guardarse, y que Cloudflare usa por su cuenta las señales de Turnstile. El pie la enlaza en todas las páginas; el formulario (W5) debe
  enlazarla junto a la casilla de autorización.
- **Solo se indexa con dominio.** Mientras `PUBLIC_SITIO` esté vacío, todas las páginas llevan
  `noindex` y `robots.txt` no deja indexar nada: así las vistas previas y `workers.dev` no llegan a
  los buscadores. Con dominio salen la dirección canónica, el mapa del sitio y los datos de la
  organización en el inicio. La 404 y `/ejemplos/`, que solo lleva al inicio, nunca se indexan.
- **Imagen para compartir:** `public/compartir.jpg` (1200 × 630), una captura de la portada sin menú ni
  botones. Se anuncia solo con dominio, porque WhatsApp y las redes piden la dirección completa. Si
  cambia la portada, se vuelve a tomar.
- Si cambia lo que se recoge o para qué, se actualizan la política y su fecha de vigencia antes del
  cambio.

## D-038. Ejemplos en celulares y una ficha por negocio

Decidido en el bloque W3 (Samuel) el 30 de diciembre de 2026. La D-037 está reservada para W6.

**Acordado de palabra por los dos socios el 30 de diciembre de 2026:**

- El cliente aprueba el estilo antes de que empecemos a construir.
- Si el cliente prefiere hablar en persona, vamos hasta su negocio.
- Una página como las de los ejemplos toma entre 2 y 4 semanas desde que recibimos sus fotos y textos.

**Ejemplos:**

- **Tocar un celular siempre hace algo.** El del centro es un enlace completo que abre la demo en la misma
  pestaña. Uno de los lados viene al centro. Deslizar a los lados cambia de celular y hacia abajo mueve la
  página. Nada se mueve solo.
- **Las pestañas son botones de opción nativos.** Funcionan sin JavaScript y el navegador recuerda cuál estaba
  marcada al volver con «Atrás», sin guardar nada.
- **El celular siempre tiene la proporción de uno real** (alto = 2,144 veces el ancho). Si no cabe en la
  pantalla, sigue hacia abajo y el botón se pega al borde inferior.
- **El celular viaja a la ficha con transiciones nativas.** Donde no hay soporte, la ficha abre normal.
- **Sin dependencias nuevas.**
- **El CSS va dentro de cada página** (`inlineStylesheets` en `astro.config.ts`). Con los ejemplos, la portada
  esperaba tres archivos más y tardaba 1,5 s en aparecer. Así tarda lo mismo que antes, cerca de 1 s.

**Cambió en D-039:** «La suya sale de su negocio» se quitó y los tipos de página van antes que los ejemplos.

**Cambios a lo que ya estaba aprobado:**

1. **Textos.** Se reescribieron los de Ejemplos y los de «La suya sale de su negocio» para hablarle al dueño del
   negocio. Los títulos siguen iguales.
2. **Cada ficha tiene su propia composición**, no una plantilla. Comparten el celular, el cierre y los datos de
   apoyo.
3. **Las fichas no cambian con el modo oscuro.** Conservan los colores del negocio. El encabezado y el pie siguen
   siendo los de AndeanCode, y el resto del inicio sí cambia.
4. **En las fichas el encabezado lleva fondo sólido**, para leerse sobre las fotos.
5. **Los colores y las letras de cada demo viven fuera de los tokens**, en `apps/web/src/ejemplos/negocios.css`.
   Solo se usan en las piezas de ese negocio. Los tamaños de sus titulares viven en cada ficha. Es la única
   excepción a la regla de los tokens.

**Lo que se afirma se puede comprobar:**

- **La velocidad es la mediana ya publicada en cada demo, con su fecha.** Nácar va sin cifra porque no se ha
  medido.
- **Los negocios son inventados y se dice** en Ejemplos, en «La suya» y en cada ficha.
- **No se publican precios de las demos.** La calculadora de Nácar se muestra con barras.
- **El calendario conectado con Airbnb o Booking se ofrece, no se da por hecho.** Se cotiza según lo que use el
  negocio.
- **Cada foto y cada letra quedan registradas** en `apps/web/CREDITOS.md`. Si la licencia pide nombrar al autor, el
  nombre se ve en la página.

## D-039. Cuatro tipos de página con un precio «desde»

Acordado por los dos socios el 1 de enero de 2027 y construido en el bloque W4 (Samuel). Precisa D-009 y
D-011, y de D-036 reemplaza solo la regla de los rangos. Los cupos y los tiempos del mantenimiento siguen
igual.

**Precios:**

- **Cada tipo de página muestra un solo precio «desde»**, no un rango. El precio exacto se da por escrito antes
  de que el cliente pague.
- **El precio incluye impuestos.** Por ahora la página no lo dice. Cuando haya una frase definida, va en `nota`,
  en `apps/web/src/datos/servicios.ts`.
- **Las cifras viven en la configuración privada del despliegue** (D-011), en variables `PUBLIC_PRECIO_*`. Nunca
  en este repositorio, tampoco en pruebas, commits o PR. Si falta una o está mal escrita, eso sale sin precio y con
  un texto natural.

**Los cuatro tipos:**

| Tipo | Qué hace | Límite |
| --- | --- | --- |
| Para que lo conozcan | Fotos, horario, mapa y botón para escribir o llamar | |
| Para mostrar lo que vende | El cliente escoge y el pedido llega por mensaje | 20 productos |
| Para recibir reservas o citas | El cliente escoge día u hora, la solicitud llega por mensaje y el negocio confirma si hay cupo | |
| Para vender y cobrar en línea | El cliente paga en la página | 20 productos |

- **La tienda incluye la cuenta de pagos y el panel** de productos y pedidos. La cuenta queda a nombre del negocio,
  que paga la comisión de cada venta.
- **El panel se puede sumar** a las páginas de catálogo y de reservas, con su propio «desde». Los ejemplos
  (Formón, Musgo y Nácar) no lo traen, y la página lo dice.
- **Reservas sin panel no marca los días ocupados:** el negocio confirma el cupo al contestar. Con panel, los días
  ocupados salen tachados.
- **Cobrar la cita o un abono al reservar se puede sumar a reservas, siempre con el panel.** Se cotiza, y el negocio
  paga la comisión de cada pago. **Pendiente entre los dos socios: el precio.** Mientras tanto, la página lo ofrece
  sin cifra.
- **Catálogo no cobra en línea.** Quien lo necesite va al tipo de vender y cobrar en línea.

**Condiciones:**

- **Dominio:** el primer año va incluido y queda a nombre del cliente. Después, la renovación la paga el cliente.
- **Alojamiento:** incluido mientras el uso sea normal. En tiendas y en páginas con panel lo paga el cliente desde
  el comienzo. Si la página crece mucho, ese costo también lo paga el cliente.
- **Copias de seguridad:** una diaria en tiendas y páginas con panel. En las demás van con el mantenimiento: una al
  mes con Esencial y una a la semana con Prioritario. No incluyen restaurar rápido
  ante una caída: eso es para quien paga mantenimiento. No se promete cuánto tarda una restauración.
- **Pagos:** 50 % para empezar, 30 % al ver el avance y 20 % antes de publicar (D-009). El primer pago va antes de
  mostrar el estilo.
- **Tiempo:** de 2 a 4 semanas en páginas como las de los ejemplos (D-038). En tiendas y páginas con panel, la fecha
  va en la propuesta.

**En la página:**

- **Los tipos y los precios van antes que los ejemplos**, y el botón principal de la portada lleva a ellos. La
  sección se llama «Páginas y precios». Cambia el orden de D-038.
- **Se quita «La suya sale de su negocio»** (D-038), con sus piezas y sus pruebas.
- **En el celular, cada tipo abre una hoja** que cubre la pantalla. «Atrás» la cierra y la página queda donde
  estaba. Lo mismo hacen el buscador y el menú (`apps/web/src/capas.ts`).
- **El buscador responde con dos o tres tipos**, cada uno con lo que el dueño logra. Ninguno sale como el correcto.
- **Las pantallas de celular de cada tipo son HTML con fotos reales**, sin imágenes generadas con IA ni negocios
  inventados, y dicen «Así se vería».
- **«2027» acompaña la montaña de la portada solo en enero.** Desaparece el 1 de febrero, hora de Colombia, sin
  mover nada.
