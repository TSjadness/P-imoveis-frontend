// Envia os dados locais (.data/db.json + .data/uploads) para o Supabase.
// Node puro (type stripping nativo do Node >= 22.18). Uso no CMD:
//   npm run db:supabase                  -> tudo (configurações, imóveis, depoimentos, mensagens, captações, fotos)
//   npm run db:supabase -- --so-config   -> só as configurações do site (e a foto do corretor/logo), SEM os exemplos
//   npm run db:supabase -- --seed        -> usa os dados do seed em vez de .data/db.json
// Antes: rode supabase/schema.sql no SQL Editor e preencha SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local.
import { createClient } from "@supabase/supabase-js";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { createSeedDatabase } from "../src/lib/data/mock/seed.ts";
import type { MockDatabase } from "../src/lib/data/mock/seed.ts";

try {
  process.loadEnvFile(path.join(process.cwd(), ".env.local"));
} catch {
  // Sem .env.local: as variáveis podem já estar no ambiente.
}

const url = process.env.SUPABASE_URL?.trim();
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
if (!url || !key) {
  console.error("Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local.");
  process.exit(1);
}

const args = new Set(process.argv.slice(2));
const onlyConfig = args.has("--so-config");
const dbFile = path.join(process.cwd(), ".data", "db.json");
const uploadsDir = path.join(process.cwd(), ".data", "uploads");

const db: MockDatabase =
  !args.has("--seed") && existsSync(dbFile) ? (JSON.parse(await readFile(dbFile, "utf8")) as MockDatabase) : createSeedDatabase();

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

function check(error: { message: string } | null, what: string): void {
  if (error) {
    console.error(`Falhou em ${what}: ${error.message}`);
    process.exit(1);
  }
}

async function upsert(table: string, rows: object[], onConflict = "id"): Promise<void> {
  for (let i = 0; i < rows.length; i += 100) {
    const { error } = await supabase.from(table).upsert(rows.slice(i, i + 100), { onConflict });
    check(error, table);
  }
  console.log(`  ${table}: ${rows.length}`);
}

console.log(`Origem: ${args.has("--seed") || !existsSync(dbFile) ? "seed" : ".data/db.json"} · destino: ${url}`);

// ---- arquivos enviados (só os que existem em .data/uploads; fotos do Unsplash continuam remotas)
const mediaRows: object[] = [];
let uploaded = 0;
for (const meta of db.media) {
  const ext = EXT[meta.contentType];
  const file = path.join(uploadsDir, `${meta.id}.${ext}`);
  if (!ext || !existsSync(file)) continue;
  const objectPath = `${meta.id}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(objectPath, await readFile(file), {
    contentType: meta.contentType,
    upsert: true,
  });
  check(error, `upload de ${objectPath}`);
  uploaded++;
  mediaRows.push({
    id: meta.id,
    file_name: meta.fileName,
    content_type: meta.contentType,
    size: meta.size,
    path: objectPath,
    created_at: meta.createdAt,
  });
}
console.log(`Arquivos enviados ao Storage: ${uploaded}`);

console.log("Tabelas:");
await upsert("media", mediaRows);
await upsert("site_settings", [{ id: 1, data: db.settings, updated_at: db.settings.updatedAt }]);

if (!onlyConfig) {
  await upsert(
    "testimonials",
    db.testimonials.map((t) => ({ id: t.id, data: t })),
  );
  await upsert(
    "properties",
    db.properties.map((p) => {
      const { addressPrivate, ...publicData } = p;
      return {
        id: p.id,
        slug: p.slug,
        code: p.code,
        published: p.published,
        address_private: addressPrivate?.trim() || null,
        data: publicData,
        created_at: p.createdAt,
        updated_at: p.updatedAt,
      };
    }),
  );
  await upsert(
    "leads",
    db.leads.map((l) => ({ id: l.id, status: l.status, created_at: l.createdAt, data: l })),
  );
  await upsert(
    "capture_proposals",
    db.captures.map((c) => ({ id: c.id, status: c.status, created_at: c.createdAt, data: c })),
  );
}

console.log("Pronto. Agora defina DATA_PROVIDER=supabase no .env.local e reinicie o servidor.");
