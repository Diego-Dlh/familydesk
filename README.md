# Pendientes de casa (FamilyDesk)

Sistema de tickets tipo mesa de ayuda, adaptado a la familia. Pensado para usarse
en iPhone como app agregada a la pantalla de inicio, por personas no técnicas.

- **Stack:** Next.js 16 · TypeScript · Tailwind 4 · Prisma 7 · PostgreSQL
- **Acceso:** `http://IP-DEL-SERVIDOR:8085` (en casa) y por Tailscale fuera de casa. Sin HTTPS.
- **Avisos:** bot de Telegram, con botones para responder sin abrir la app.
- **Login:** tocar tu foto + PIN de 4 dígitos. Sesión de 1 año. Todos son administradores.

## Pantallas

| Pantalla | Para qué |
|---|---|
| **Lo mío** (`/`) | Lo que me toca, agrupado por urgencia. Círculo para marcar ¡Listo! |
| **Todos** (`/todos`) | Todo lo abierto, con filtros: sin dueño, por persona, esperando, listos |
| **+ Nuevo** (`/nuevo`) | ¿Qué pasa? → urgencia → ¿quién? → Crear. Fotos y "Más opciones" opcionales |
| **Detalle** (`/p/:id`) | Estado, responsable, urgencia, "esperando", fotos, comentarios e historial |
| **Mercado** (`/mercado`) | Lo que falta comprar (por pasillo) y lo que hay en casa: Hay · Queda poco · Se acabó |
| **Familia** (`/familia`) | Integrantes, PIN, conectar Telegram, cerrar sesión |

## Desarrollo local (Windows, sin Docker)

```powershell
npm install
npm run db:start      # Postgres local en :5433 (déjalo corriendo en otra terminal)
npx prisma migrate dev
npm run dev           # http://localhost:3000
```

La primera vez se abre **Bienvenida** para crear el primer perfil.

## Despliegue en el homelab

1. En el Postgres del homelab, crear la base `familydesk` y un usuario propio (por ejemplo, con Adminer).
2. Copiar `.env.example` a `.env.homelab` y llenarlo: `DATABASE_URL`, `SESSION_PASSWORD` (el token de Telegram se pone después, ver abajo).
3. En el servidor, desde la carpeta del proyecto:
   ```bash
   docker compose --env-file .env.homelab up -d --build
   ```
   Primero corre `migrate` (aplica migraciones) y luego `app` en el puerto **8085**.
4. Agregarla a Homepage y a Uptime Kuma (`http://IP-DEL-SERVIDOR:8085/login`).

Las fotos se guardan en el volumen `familydesk_uploads`. Para respaldar: `pg_dump` de la base y ese volumen.

## Mercado

- **Anotar:** escribir uno o varios productos separados por comas («leche, pan y huevos»). El pasillo se adivina solo y no se repiten productos (ni por tildes, mayúsculas o plural).
- **En casa:** cada producto tiene tres botones: ✅ Hay · 🟡 Poco · 🔴 Se acabó. Lo que no está en «Hay» aparece en la lista de compras y en el contador de la pestaña.
- **En la tienda:** tocar el círculo de lo que se echa al carrito y al final **Ya compré**: todo vuelve a «Hay».
- **Para empezar:** botón «Cargar productos comunes» (30 productos típicos).
- **Enviar lista:** la manda por WhatsApp, agrupada por pasillo.
- **Por Telegram:** escribir `falta leche, pan` para anotar, y `lista` (o `/lista`) para ver lo que falta con un botón por producto para marcarlo comprado.

## Cambios y despliegue automático

El código vive en git. El servidor tiene un repositorio propio (`~/repos/familydesk.git`):
cada `push` a `main` respalda la base y vuelve a compilar la app (~10 min).

```powershell
git add -A
git commit -m "Lo que cambió"
git push
```

`git push` sube el código a GitHub y al homelab a la vez.

- Ver el avance: `ssh usuario@servidor tail -f apps/familydesk/deploy.log`
- Si la compilación falla, sigue funcionando la versión anterior.
- Respaldos de la base: `~/backups` en el servidor (quedan los 30 más recientes).
- Instalación inicial del servidor (una sola vez): `bash scripts/instalar-git-servidor.sh`.

## Avisos con Telegram

La app consulta a Telegram (long polling), así que no hace falta HTTPS ni abrir puertos.

1. En Telegram, hablar con **@BotFather** → `/newbot` → copiar el token.
2. En el servidor: `bash ~/apps/familydesk/scripts/poner-token-telegram.sh`. Valida el token, lo guarda en `.env.homelab` y reinicia la app.
3. Cada persona, desde su iPhone: **Familia → Conectar Telegram → Iniciar**.

| Evento | Quién recibe aviso | Botones |
|---|---|---|
| Te asignan un pendiente | La persona asignada | Ya estoy en eso · ¡Listo! |
| Urgente creado sin dueño | Los demás | Yo me encargo · ¡Listo! |
| Un pendiente pasa a urgente | La persona asignada | Ya estoy en eso · ¡Listo! |
| Alguien comenta | Responsable y quien lo creó (sin sonido) | — |
| Alguien lo termina | Quien lo creó (sin sonido) | — |
| 🔴 sin empezar tras 30 min | Responsable, o todos si no tiene dueño. Máx. 3 veces, nunca de 9 p. m. a 7 a. m. | Según el caso |

Salvo en los recordatorios, nunca se avisa a quien hizo la acción. El título y los comentarios pasan por los servidores de Telegram.
Solo una copia de la app puede usar el token a la vez: para desarrollo, crear otro bot.

## Licencia

[MIT](LICENSE): úsalo, cámbialo y compártelo libremente.
