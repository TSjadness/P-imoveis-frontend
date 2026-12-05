// Recria .data/db.json a partir do seed e limpa .data/uploads.
// Node puro (type stripping nativo do Node >= 22.18). Uso no CMD: npm run db:reset
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { createSeedDatabase } from "../src/lib/data/mock/seed.ts";

const dataDir = path.join(process.cwd(), ".data");
const uploadsDir = path.join(dataDir, "uploads");
const dbFile = path.join(dataDir, "db.json");

await rm(uploadsDir, { recursive: true, force: true });
await mkdir(uploadsDir, { recursive: true });

const db = createSeedDatabase();
await writeFile(dbFile, JSON.stringify(db, null, 2), "utf8");

console.log(`Banco recriado em ${path.relative(process.cwd(), dbFile)}`);
console.log(`  ${db.properties.length} imóveis · ${db.leads.length} mensagens · ${db.captures.length} captações (exemplos)`);
console.log("  Uploads apagados. Reinicie o servidor (npm run dev) para limpar o cache.");
