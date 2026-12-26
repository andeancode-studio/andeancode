# Panel privado

El CRM y, más adelante, la operación con los clientes. SvelteKit sobre Cloudflare Workers.
**Dueño: Juan Camilo**; los módulos de P6 y P7 serán de Samuel.

Para verlo en su computador copie `.env.example` como `.env` y, desde la raíz, corra `pnpm db:local`
(crea las tablas en la D1 local, la primera vez y después de cada migración nueva) y
`pnpm dev:panel`.

## Pantallas

- **Hoy** (`/`, P3): solicitudes sin revisar, próximos pasos que vencen hoy o antes y visitas a las
  demos de los últimos 7 días. Las tres listas salen de un solo `batch` a D1.
- **Solicitudes** (`/solicitudes`, P4): bandeja con filtro por estado. Cada solicitud se marca
  revisada, se descarta o se convierte en empresa con su contacto.
- **Empresas** (`/empresas`, P4): directorio con filtro por etapa y ficha con etapa, próximo paso,
  datos, contactos, actividades, enlaces `?r=` a las demos con sus visitas (D-031) y la supresión
  de datos (Ley 1581).

Los formularios son de HTML nativo con las acciones de SvelteKit: funcionan sin JavaScript.

## Capas (D-003)

Cada capa solo llama a la siguiente:

1. `src/routes/*.svelte`: pantallas, sin lógica de negocio.
2. `src/routes/+page.server.ts`: recibe la petición y llama a un servicio.
3. `src/lib/server/servicios/`: casos de uso. Usan las reglas de `packages/dominio`.
4. `packages/db`: repositorios, el único lugar con consultas a D1 (desde P1). Todo cambio usa
   `conAuditoria`, que guarda el cambio y su registro en el mismo `batch`.

`src/lib/server/base.ts` es el único archivo que importa `cloudflare:workers`; así los servicios se
prueban en Node con la D1 en memoria de `@andeancode/db/pruebas`.

## Acceso (D-005)

Cloudflare Access deja entrar solo a los dos socios. Además, `src/hooks.server.ts` valida el token
de cada petición: firma, emisor, aplicación y vigencia, y que su correo esté en `ACCESS_CORREOS`
(D-033). Sin `ACCESS_EQUIPO`, `ACCESS_AUD` y `ACCESS_CORREOS`, nadie entra.
`ACCESS_MODO_DESARROLLO=true` solo funciona con el servidor de desarrollo.

`ACCESS_CORREOS` lleva los correos de los socios, separados por comas. Se carga como secreto en
Cloudflare al publicar, igual que `ACCESS_EQUIPO` y `ACCESS_AUD`.

El correo permitido se busca en la tabla `socios`; la primera vez se da de alta, con su auditoría.
Así ningún correo personal queda en el repositorio. Un socio con `activo = false` recibe
403 aunque Access lo deje pasar.
