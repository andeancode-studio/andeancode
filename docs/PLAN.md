# Plan

Fechas clave: **19 de diciembre de 2026** arranca el trabajo, **10 de enero de 2027** se publica la
página con el CRM mínimo y **12 de enero** empiezan las ventas.

## Bloque 0: base (19 a 21 de diciembre)

Juan Camilo. Estructura del repositorio, CI, marca provisional, contrato con simulación y `docs/`.
Samuel lo revisa y lo fusiona. En paralelo, Samuel termina Formón y adelanta textos y fotos.

## MVP (22 de diciembre a 5 de enero)

Los dos carriles avanzan sin esperarse: el contrato y la simulación los separan.

### Samuel: página pública

| Bloque | Contenido |
| --- | --- |
| W1 | Sistema de diseño: tokens definitivos, tipografía y modo oscuro |
| W2 | Portada con el trazo topográfico animado en canvas, sin 3D, con la montaña quieta en SVG para movimiento reducido (D-033). Encabezado, menú del celular, pie de página y página 404 |
| W3 | Ejemplos en celulares, «La suya sale de su negocio» y las fichas de Musgo, Nácar y Formón (D-038) |
| W4 | Servicios (planes Esencial y Prioritario), Proceso y Nosotros |
| W5 | Formulario de contacto y botón de WhatsApp, probados contra la simulación |

### Juan Camilo: datos, captura y CRM

| Bloque | Contenido |
| --- | --- |
| P1 | Esquema del MVP, 8 tablas: `solicitudes`, `eventos`, `empresas`, `contactos`, `actividades`, `enlaces_demo`, `socios` y `auditoria` |
| P2 | Worker de captura real, con Turnstile, límite de envíos y D1 |
| P3 | Base del panel: Access, auditoría en el mismo `batch` de D1 y pantalla Hoy |
| P4 | CRM: bandeja de solicitudes, empresas, contactos y actividades |
| P5 | Enlaces `?r=` y señal de visita en las demos |
| W6 | Legales y SEO, dentro de `apps/web` (D-015) |

### Fechas de control

- **2 de enero:** si W4 no ha empezado, Proceso y Nosotros pasan a ser secciones de Inicio y las
  arma Juan Camilo.
- **6 de enero:** límite para definir el número de WhatsApp y el dominio.

## Unión (7 a 9 de enero)

Los dos. Se cambia la simulación por el Worker real, se corren las pruebas y se completa esta lista:

- [ ] Una solicitud enviada desde la página publicada aparece en el panel.
- [ ] Una visita a una demo con `?r=` aparece en la empresa correcta.
- [ ] Fallan bien, con un mensaje claro: campos vacíos, Turnstile, límite de envíos y error del servidor.
- [ ] El panel rechaza una petición sin token de Access y otra cuenta de Google.
- [ ] Política de datos publicada y casilla de autorización en el formulario (Ley 1581).
- [ ] WhatsApp abre el número correcto.
- [ ] Sin `noindex` en la página y con `noindex` en el panel.
- [ ] Probada en un celular real, con datos móviles y solo con teclado en el computador.
- [ ] Pruebas, axe y Lighthouse en verde.
- [ ] Juan Camilo recorre la página como si fuera un prospecto.
- [ ] Imagen para compartir (`og:image`), porque el enlace se va a mandar por WhatsApp.
- [ ] Los socios acuerdan qué datos del responsable publica la política (domicilio, dirección,
      teléfono; artículo 13 del Decreto 1377 de 2013). No se escriben hasta acordarlo.

## Publicación y ventas

- **10 de enero:** publicación.
- **Desde el 12 de enero:** ventas, con visitas lunes y viernes. Samuel arranca la demo de la
  veterinaria, con PostgreSQL.

## Después, con el primer cliente firmado

El proyecto del cliente va primero. Lo demás se hace en paralelo.

| Bloque | Contenido | Responsable |
| --- | --- | --- |
| P6 y P7 | Operación del panel: propuestas, proyectos con fases, documentos, mantenimientos, cobros y activos | Samuel |
| P8 | Vigía: aviso cuando se cae la página de un cliente | Juan Camilo |
| P9 | Reportes | Juan Camilo |
| W7 | Relieve 3D en la portada | Juan Camilo |

También quedan para después el blog, el diagnóstico gratuito y el plan formal de pruebas.
