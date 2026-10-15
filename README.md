# Culturismo Natural

Plataforma web de asesoría personalizada en entrenamiento y nutrición.
Proyecto del curso Programación de Aplicaciones y Servicios Web (ULACIT).

## Requisitos

- Git
- Node.js
- pnpm (`npm install -g pnpm`)
- Docker Desktop

## Levantar el entorno

```
git clone https://github.com/TU-USUARIO/culturismo-natural.git
cd culturismo-natural
pnpm install
Copy-Item .env.example .env
pnpm db:up
pnpm db:migrate
pnpm dev
```

Después de copiar `.env.example` a `.env`, cambia `cambiar_esta_clave` por una clave tuya en las dos líneas donde aparece. El archivo `.env` nunca se sube a Git.

## Servicios

| Servicio | Dirección |
| --- | --- |
| Web | http://localhost:3000 |
| API (salud) | http://localhost:4000/health |
| PostgreSQL | localhost:5433 |

## Estructura

- `apps/api`: Express + TypeScript + Prisma 6 (`prisma/schema.prisma` y migraciones)
- `apps/web`: Next.js + Tailwind
- `packages/shared`: código compartido (pendiente)
- `docs/`: requerimientos, casos de uso, modelo de datos y plan de desarrollo