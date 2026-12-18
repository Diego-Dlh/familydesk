// Postgres local para desarrollo, sin Docker. En el homelab se usa el Postgres real.
// Uso: npm run db:start  (déjalo corriendo en una terminal)
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";

const dir = "./.devdb";
const pg = new EmbeddedPostgres({
  databaseDir: dir,
  user: "postgres",
  password: "postgres",
  port: 5433,
  persistent: true,
  autoRehydrateSymlinks: true,
  // UTF-8 para poder guardar emojis (en Windows initdb usaría WIN1252)
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
});

if (!existsSync(dir)) await pg.initialise();
await pg.start();
try {
  await pg.createDatabase("familydesk");
} catch {
  /* ya existe */
}
console.log("Postgres de desarrollo listo en localhost:5433 (base familydesk). Ctrl+C para detener.");

const stop = async () => {
  await pg.stop();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
