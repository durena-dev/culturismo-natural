# Guía de instalación: Culturismo Natural

Esta guía sirve para que cualquier integrante del grupo, o el profesor, deje el proyecto funcionando en su computadora. Pensada para Windows con PowerShell; en macOS o Linux los pasos son los mismos salvo donde se indica.

Responde al requisito **RNF-11** (entorno reproducible, 5 comandos o menos, con base de datos en Docker y dependencias con pnpm).

## 1. Qué necesitas instalado

| Herramienta | Para qué | Cómo comprobarla |
| --- | --- | --- |
| Git | Descargar y versionar el código | `git --version` |
| Node.js | Ejecutar la API y la web (el proyecto se probó con v24) | `node --version` |
| pnpm | Instalar las dependencias del monorepo | `pnpm --version` |
| Docker Desktop | Levantar la base de datos PostgreSQL | `docker --version` |

Si te falta pnpm:

```
npm install -g pnpm
```

Docker Desktop debe estar **abierto y ya iniciado** antes de levantar la base de datos.

También necesitas acceso al repositorio de GitHub. Si no lo ves, pide a quien administra el repositorio que te agregue como colaborador (Settings, Collaborators).

## 2. Instalar y levantar el proyecto

Son cinco comandos. Reemplaza `USUARIO` por el usuario de GitHub dueño del repositorio.

```
git clone https://github.com/USUARIO/culturismo-natural.git
cd culturismo-natural
pnpm install
Copy-Item .env.example .env
pnpm db:up
```

En macOS o Linux, el cuarto comando es `cp .env.example .env`.

Antes de seguir, abre el archivo `.env` y:

1. Cambia `cambiar_esta_clave` por una clave tuya, **en las dos líneas** donde aparece (`POSTGRES_PASSWORD` y `DATABASE_URL`). Usa solo letras y números. Esa clave es solo de tu computadora.
2. Llena las claves de **Clerk** (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_PUBLISHABLE_KEY` y `CLERK_SECRET_KEY`). Pídelas a quien administra la aplicación de Clerk del grupo, o cópialas de dashboard.clerk.com → **Configure → API keys**. La publishable key (`pk_test_...`) va en las dos primeras; la secret key (`sk_test_...`) en la tercera. **No las compartas por chat público ni las subas al repo.**

Crea las tablas en tu base aplicando las migraciones de Prisma:

```
pnpm db:migrate
```

Debe terminar con `Your database is now in sync with your schema` (o `Already in sync` si ya estaban aplicadas).

Carga los catálogos de ejercicios y alimentos (se puede repetir sin duplicar):

```
pnpm db:seed
```

Debe decir que hay 30 ejercicios y 49 alimentos.

Después arranca la API y la web a la vez:

```
pnpm dev
```

La terminal queda ocupada mostrando los mensajes de los dos servicios. Es normal.

## 3. Comprobar que funciona

| Qué | Dirección | Resultado esperado |
| --- | --- | --- |
| Web | http://localhost:3000 | Portada de Culturismo Natural |
| API | http://localhost:4000/health | `{"status":"ok","timestamp":"..."}` |
| Base de datos | Puerto 5433 de tu computadora | Contenedor `culturismo_db` en estado `Up` |

Para comprobar la base de datos:

```
docker ps
docker exec culturismo_db psql -U culturismo -d culturismo -c "select version();"
```

Debe responder una línea que empieza con `PostgreSQL 16`.

Para comprobar las tablas y sus restricciones:

```
pnpm db:test
```

Todas las líneas deben decir `OK` (ninguna `FALLA`). La prueba no deja datos en la base. Para ver las tablas en el navegador: `pnpm db:studio`.

Para entrar a la parte privada (`/app`):

1. Abre http://localhost:3000/sign-in y entra. El registro es solo por invitación (`/registro`), así que la primera cuenta se crea desde el panel de Clerk (**Users → Create user**) o se usan las cuentas de prueba (ver más abajo).
2. La primera vez, `/app` dirá "Acceso denegado" y mostrará tu **Id de Clerk** (`user_...`): todavía no tienes perfil en tu base local.
3. Créalo con el rol que quieras probar (`CLIENT`, `COACH`, `NUTRITIONIST` o `ADMIN`):

```
pnpm dev:profile user_TuIdDeClerk ADMIN
```

4. Recarga `/app`: te lleva al panel de ese rol. Para probar otro rol, repite el comando con otro rol.

Cuentas de prueba: `pnpm dev:reset --confirmar` borra clientes y profesionales de tu base (conserva los ADMIN y los catálogos) y crea 5 cuentas `+clerk_test`: Laura y Mario (clientes), Andrés y Beatriz (coaches) y Natalia (nutricionista). Define su contraseña con `pnpm dev:password "<clave>"`.

Con la API encendida, `pnpm dev:check-access` comprueba con esas cuentas que cada ruta privada rechace a quien no tiene permiso (246 comprobaciones).

Para probar el registro por invitación (`/aplicar` → aprobar en `/app/admin/solicitudes` → abrir el enlace) necesitas un correo distinto al de tu cuenta. Usa un correo temporal o uno inventado con `+clerk_test` (por ejemplo `cliente+clerk_test@example.com`): en modo desarrollo Clerk acepta siempre el código `424242`. Abre el enlace en una ventana de incógnito.

### Correos (aviso de solicitud nueva)

Cuando alguien envía una solicitud en `/aplicar`, la API manda un correo a los administradores activos.

- **Sin configurar nada** (desarrollo): el correo va a una cuenta de prueba de Ethereal y no le llega a nadie. La consola de `pnpm dev` muestra `[correo] Vista previa: https://ethereal.email/message/...`; abre ese enlace para verlo. Cualquiera con ese enlace puede ver el correo: no lo compartas.
- **Para que llegue de verdad**, agrega al `.env` los datos de un servidor SMTP y reinicia `pnpm dev`. Con Gmail hace falta activar la verificación en dos pasos y crear una "contraseña de aplicación" (Cuenta de Google → Seguridad):

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu_correo@gmail.com
SMTP_PASS=la_contraseña_de_aplicación
MAIL_FROM="Culturismo Natural <tu_correo@gmail.com>"
```

El destinatario es el correo de cada `Profile` con rol `ADMIN` activo. Si el envío falla, la solicitud igual se guarda y la consola muestra el error.

### Pagos con Stripe (modo de prueba)

Para probar la suscripción del cliente (`/app/client/billing`) hacen falta, además de lo anterior:

1. En `.env`: `STRIPE_SECRET_KEY` (de la cuenta de Stripe del grupo, sandbox → Developers → API keys) y `WEB_URL=http://localhost:3000`.
2. Cargar el plan en tu base, una vez: `pnpm dev:plan <price_id>` (pide el Price ID a quien administra Stripe).
3. Instalar la **Stripe CLI**: descarga `stripe_<versión>_windows_x86_64.zip` de https://github.com/stripe/stripe-cli/releases/latest, extráelo en `C:\Tools\stripe` y ejecuta `C:\Tools\stripe\stripe.exe login`.
4. Mientras pruebas pagos, en una ventana aparte:

```
C:\Tools\stripe\stripe.exe listen --events checkout.session.completed,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted --forward-to localhost:4000/stripe/webhook
```

La primera vez copia el `whsec_...` que muestra a tu `.env` como `STRIPE_WEBHOOK_SECRET` y reinicia `pnpm dev`.

5. Paga con la tarjeta de prueba `4242 4242 4242 4242`, cualquier fecha futura y CVC `123`. No se cobra dinero real.

Sin `stripe listen` corriendo, el pago se hace en Stripe pero tu base no se entera y la suscripción queda "inactiva".

Los coaches y nutricionistas los crea el ADMIN en `/app/admin/profesionales`. Para entrar como uno de ellos, ve a `/sign-in`, escribe su correo y usa **"¿Olvidaste tu contraseña?"** para definir una contraseña (con un correo `+clerk_test`, el código es `424242`).

`http://localhost:4000/` sin `/health` muestra `Cannot GET /`. No es un error: esa ruta no existe.

## 4. Detener todo

1. En la terminal donde corre `pnpm dev`, presiona `Ctrl + C`.
2. Para apagar la base de datos:

```
pnpm db:down
```

Esto **no borra los datos**: quedan guardados en el volumen `db_data` y vuelven al ejecutar `pnpm db:up`.

## 5. Uso diario

Cada día que trabajes:

```
git pull
pnpm install
pnpm db:up
pnpm db:migrate
pnpm dev
```

- `git pull` trae los cambios de tus compañeros.
- `pnpm install` solo hace algo si alguien agregó dependencias.
- `pnpm db:migrate` solo hace algo si alguien agregó una migración nueva.
- Las pruebas de tipos y de estilo se ejecutan con `pnpm --filter @culturismo/api typecheck` y `pnpm --filter @culturismo/web lint`.

Reglas básicas del repositorio:

- **Nunca** subas el archivo `.env`; contiene tu clave. El `.gitignore` ya lo excluye.
- Si cambias o agregas una variable de entorno, actualiza también `.env.example`, sin poner valores reales.
- Usa **pnpm**, no npm ni yarn, para no generar otro archivo de bloqueo de versiones.
- Los cambios de un documento de `docs/` (requerimientos, casos de uso, modelo de datos, plan) deben ir en el mismo cambio que el código que los afecta.

## 6. Qué contiene el proyecto

| Carpeta | Contenido |
| --- | --- |
| `apps/api` | API con Express y TypeScript (puerto 4000) |
| `apps/web` | Sitio web con Next.js y Tailwind (puerto 3000) |
| `packages/shared` | Código compartido entre web y API (todavía vacío) |
| `backups/` | Respaldos de la base (`pnpm db:backup`); no se sube a Git |
| `docs/` | Requerimientos, casos de uso, modelo de datos, plan de desarrollo y esta guía |
| `CLAUDE.md` | Contexto del proyecto para Claude Code |

## 7. Problemas frecuentes

| Qué ves | Qué significa | Qué hacer |
| --- | --- | --- |
| `pnpm` no se reconoce | pnpm no está instalado | `npm install -g pnpm`; cierra y vuelve a abrir la terminal |
| `ERR_PNPM_IGNORED_BUILDS` al instalar | pnpm bloquea scripts de instalación que no están autorizados | Ejecuta `pnpm approve-builds`, marca con la barra espaciadora el paquete que aparezca, confirma con Enter y repite `pnpm install`. Avísale al grupo, porque el cambio queda en `pnpm-workspace.yaml` |
| `docker compose up` falla con "port is already allocated" en el 5433 | Otro programa usa ese puerto | En `docker-compose.yml` cambia el primer número de `"5433:5432"` por uno libre (por ejemplo `5434`) y usa el mismo número en `DATABASE_URL` de tu `.env` |
| `culturismo_db` aparece como `Restarting` | El contenedor no recibe la contraseña | `docker logs culturismo_db`; si dice "superuser password is not specified", revisa que el archivo se llame exactamente `.env`, esté en la raíz y tenga `POSTGRES_PASSWORD` con valor. Luego `pnpm db:down` y `pnpm db:up` |
| Cambié la clave en `.env` y la base sigue con la anterior | PostgreSQL guarda la clave dentro del volumen la primera vez | Si no hay datos que conservar: `docker compose down -v` y luego `pnpm db:up`. El `-v` **borra los datos** |
| `Cannot GET /` en el puerto 4000 | Estás en la raíz de la API, que no tiene ruta | Entra a `/health` |
| Avisos `LF will be replaced by CRLF` al hacer `git add` | Git en Windows convierte saltos de línea | Son informativos; no hacen falta cambios |
| Los commits salen con otro nombre | La identidad global de Git de la computadora es de otra persona | Dentro del repo: `git config user.name "Tu Nombre"` y `git config user.email "tu-correo@ejemplo.com"` (sin `--global`) |
| `P1001: Can't reach database server` al correr `pnpm db:migrate` | La base no está levantada o `DATABASE_URL` tiene otro puerto | `pnpm db:up` y revisa que `DATABASE_URL` en `.env` use `localhost:5433` |
| `P1000: Authentication failed` | La clave de `DATABASE_URL` no coincide con `POSTGRES_PASSWORD` | Usa la misma clave en las dos líneas del `.env` |
| `Clerk keys are missing from your environment` | Faltan las claves de Clerk en `.env` | Revisa las tres variables `..._CLERK_...` del `.env` de la raíz |
| Pagaste y la suscripción sigue "inactiva" | No está corriendo `stripe listen`, o falta `STRIPE_WEBHOOK_SECRET` | Arranca `stripe listen` (sección 3), revisa el `.env` y reinicia `pnpm dev`. Ese pago no se recupera solo: cancélalo en el panel de Stripe y vuelve a suscribirte |
| `[correo] No se pudo enviar` en la consola | Datos SMTP incorrectos o el servidor rechaza la conexión | Revisa `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` y `SMTP_PASS`; con Gmail usa una contraseña de aplicación, no la de tu cuenta |
| `Falta STRIPE_SECRET_KEY` al pagar o al correr `pnpm dev:plan` | No está la clave en `.env` | Agrégala y reinicia |
| `/app` muestra "Acceso denegado" | Tu usuario de Clerk no tiene `Profile` en tu base local | `pnpm dev:profile <tu Id de Clerk> <ROL>` (ver sección 3) |
| Error al arrancar por puerto 3000 o 4000 ocupado | Hay otro programa o una copia anterior corriendo | Cierra la terminal anterior con `Ctrl + C` o cambia el puerto con la variable `PORT` |

Si algo no aparece en esta tabla, copia el mensaje de error completo y compártelo con el grupo.

## 8. Respaldo y restauración de la base (RNF-13)

Con el contenedor encendido (`pnpm db:up`):

```
pnpm db:backup
```

Ejecuta `pg_dump` dentro del contenedor `culturismo_db` (formato personalizado, comprimido) y deja el archivo en la carpeta `backups/` de la raíz con la fecha y la hora, por ejemplo `backups/culturismo_2026-12-03_182946.dump`. La carpeta `backups/` está en `.gitignore`: los respaldos tienen datos personales y **nunca se suben**.

Para comprobar un respaldo sin tocar la base principal, restáuralo en una base aparte (el script la crea si no existe):

```
pnpm db:restore culturismo_2026-12-03_182946.dump --db culturismo_prueba
```

Debe terminar con `Listo: la base "culturismo_prueba" tiene 28 tablas`. Al terminar, bórrala:

```
docker exec culturismo_db dropdb -U culturismo culturismo_prueba
```

Para recuperar la base principal desde un respaldo (por ejemplo, después de borrar datos por error):

1. Detén `pnpm dev` (`Ctrl + C`).
2. Haz un respaldo del estado actual, por si acaso: `pnpm db:backup`.
3. Restaura: `pnpm db:restore <archivo> --confirmar`.

El script usa `pg_restore --clean --if-exists --single-transaction`: borra y vuelve a crear cada tabla del respaldo, y si algo falla no cambia nada. Lo que se haya guardado después del respaldo se pierde; por eso la base principal exige `--confirmar`. Sin él, el script se niega y explica qué haría.

Notas:

- El archivo se puede indicar por su nombre (se busca en `backups/`) o con una ruta.
- Las **fotos de los check-ins** no están en la base sino en `apps/api/uploads/`. Para un respaldo completo, copia también esa carpeta.
- El requisito pide un respaldo diario. En desarrollo basta con correr `pnpm db:backup` al terminar el día; en un servidor se programaría la misma orden (Programador de tareas de Windows o `cron`). Ese despliegue no está definido.
- Probado el 3/12/2026: se respaldó la base local (68 KB), se restauró en una base temporal, las 28 tablas tenían la misma cantidad de filas que la original y las pruebas de restricciones (`modulo-a` a `modulo-d`) dieron `OK` sin ninguna `FALLA`.

## 9. Cómo validar esta guía (RNF-11)

La forma de comprobar que esta guía cumple el requisito es seguirla en un equipo limpio, o en una carpeta nueva de la misma computadora:

1. Clonar el repositorio en una carpeta distinta (por ejemplo `C:\Temp\prueba-clone`).
2. Seguir las secciones 2 y 3 sin ayuda extra.
3. Anotar cuántos comandos hicieron falta, si apareció algún error y cuánto tardó.
4. Corregir esta guía con lo que no estuviera claro.

Resultado del 3/12/2026 (P18): se clonó el repositorio desde GitHub en una carpeta temporal de la misma computadora. `pnpm install --frozen-lockfile`, `prisma generate`, las pruebas de tipos, el lint y la compilación terminaron sin errores en 39 segundos. La creación de la base desde cero (migraciones y `db:test`) la prueba el CI en cada PR. Falta que otra persona siga la guía en su propio equipo.
