// Migra SÓ as 3 cores do tema em .data/db.json para o redesign (Tinta/Sol/Papel), sem apagar mais nada.
// Só troca se as cores atuais ainda forem as PADRÃO ANTIGAS (cores que você personalizou no admin são mantidas).
// Alternativa mais radical (apaga TODAS as edições do painel): npm run db:reset
// Node puro (type stripping nativo do Node >= 22.18). Uso no CMD: npm run db:migrate-theme
import { copyFile, readFile, rename, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const dbFile = path.join(process.cwd(), ".data", "db.json");
const OLD = { primary: "#0f3b3a", accent: "#c0603a", background: "#f5f0e8" };
const NEXT = { primary: "#111113", accent: "#ff5b2e", background: "#f7f5f0" };

if (!existsSync(dbFile)) {
  console.log("Não há .data/db.json: o banco será criado já com as cores novas na próxima visita.");
  process.exit(0);
}

const db = JSON.parse(await readFile(dbFile, "utf8")) as { settings: { theme: { primary: string; accent: string; background: string } } };
const theme = db.settings.theme;
const isOld = (Object.keys(OLD) as (keyof typeof OLD)[]).every((key) => theme[key]?.toLowerCase() === OLD[key]);

if (!isOld) {
  console.log(`Tema já personalizado ou já migrado (${theme.primary} / ${theme.accent} / ${theme.background}): nada a fazer.`);
  process.exit(0);
}

await copyFile(dbFile, `${dbFile}.antes-do-redesign.bak`);
db.settings.theme = { ...NEXT };
const tmp = `${dbFile}.tmp`;
await writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
await rename(tmp, dbFile);
console.log("Cores migradas para Tinta #111113 / Sol #FF5B2E / Papel #F7F5F0. Cópia de segurança: .data/db.json.antes-do-redesign.bak");
console.log("Reinicie o servidor (npm run dev) ou salve algo em /admin/site para limpar o cache das configurações.");
