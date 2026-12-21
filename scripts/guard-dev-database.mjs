/**
 * Runs before `npm run db:migrate` (prisma migrate dev). That command may offer
 * to reset the database, which deletes every row, so it must never reach
 * production. It stops if the database it is about to use (DIRECT_URL, else
 * DATABASE_URL, from .env.local) is the one in .env.prod.
 *
 * Databases are compared by host and user: on Supabase the user carries the
 * project ref (postgres.<ref>), so pooler and direct URLs of one project match.
 * Without a .env.prod there is nothing to compare, and it lets the command run.
 */
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

function identity(raw) {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const user = decodeURIComponent(url.username);
    // Supabase: postgres.<project-ref>; the ref alone identifies the project.
    const ref = user.match(/^postgres\.([a-z0-9]+)$/)?.[1];
    return ref ? `supabase:${ref}` : `${url.hostname}:${url.port || 5432}/${url.pathname.slice(1)}:${user}`;
  } catch {
    return null;
  }
}

const target = [process.env.DIRECT_URL, process.env.DATABASE_URL].map(identity).filter(Boolean);
if (target.length === 0) {
  console.error("guard-dev-database: no DIRECT_URL or DATABASE_URL in .env.local, so there is no database to migrate.");
  process.exit(1);
}

if (!existsSync(".env.prod")) process.exit(0);
const prod = parseEnv(readFileSync(".env.prod", "utf8"));
const production = new Set([prod.DIRECT_URL, prod.DATABASE_URL].map(identity).filter(Boolean));

if (target.some((id) => production.has(id))) {
  console.error(`
guard-dev-database: stopped. .env.local points at the PRODUCTION database.

\`prisma migrate dev\` can offer to reset the database, which deletes all its data.
To change the schema while .env.local uses production:
  1. Edit prisma/schema.prisma.
  2. Write the migration without touching any database:
       npx prisma migrate diff --from-migrations prisma/migrations --to-schema prisma/schema.prisma --script
     and save it as prisma/migrations/<timestamp>_<name>/migration.sql
     (or diff from a copy of the old schema with --from-schema, as the app-orders migration did).
  3. Apply it: npm run db:deploy
`);
  process.exit(1);
}
