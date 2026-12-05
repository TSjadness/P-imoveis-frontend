// Verificação antes de publicar: variáveis de ambiente + dados que ainda são exemplo (seed).
// Node puro (type stripping nativo do Node >= 22.18). Uso no CMD: npm run preflight
// Lê o .env.local (ou as variáveis do ambiente). Sai com código 1 se houver ERRO; AVISO não bloqueia.
import { createClient } from "@supabase/supabase-js";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { isDemoMode } from "../src/lib/demo-mode.ts";
import { createSeedDatabase } from "../src/lib/data/mock/seed.ts";
import type { MockDatabase } from "../src/lib/data/mock/seed.ts";

try {
  process.loadEnvFile(path.join(process.cwd(), ".env.local"));
} catch {
  // Sem .env.local: usa o ambiente como está.
}

const errors: string[] = [];
const warnings: string[] = [];
const ok: string[] = [];
const env = (name: string) => process.env[name]?.trim() ?? "";

// ---------------------------------------------------------------- variáveis de ambiente
const provider = env("DATA_PROVIDER") || "mock";
if (provider !== "mock" && provider !== "supabase") errors.push(`DATA_PROVIDER inválido: "${provider}" (use mock ou supabase).`);
else ok.push(`DATA_PROVIDER = ${provider}`);

if (provider === "supabase") {
  if (!env("SUPABASE_URL")) errors.push("SUPABASE_URL não definida.");
  if (!env("SUPABASE_SERVICE_ROLE_KEY")) errors.push("SUPABASE_SERVICE_ROLE_KEY não definida.");
} else {
  warnings.push(
    "DATA_PROVIDER=mock: local grava em .data/; na Vercel só persiste com o Vercel Blob conectado (BLOB_READ_WRITE_TOKEN). Para produção real use supabase.",
  );
}

if (isDemoMode()) {
  warnings.push(
    "MODO DEMO ATIVO (DEMO_MODE=true, ou DEMO_MODE ausente sem ADMIN_PASSWORD): o site mostra a barra \"Painel de gestão\" e o login EXIBE e-mail e senha publicamente. Use uma senha só da demo e desligue (false) em site de cliente real. Vale a partir do próximo build.",
  );
} else {
  ok.push("DEMO_MODE desligado (sem barra de demonstração e sem credenciais no login)");
}

const siteUrl = env("NEXT_PUBLIC_SITE_URL");
if (!siteUrl) errors.push("NEXT_PUBLIC_SITE_URL não definida.");
else if (/localhost|127\.0\.0\.1/.test(siteUrl)) errors.push(`NEXT_PUBLIC_SITE_URL aponta para a máquina local (${siteUrl}). Use o domínio real.`);
else if (!siteUrl.startsWith("https://")) warnings.push(`NEXT_PUBLIC_SITE_URL não usa https (${siteUrl}).`);
else if (siteUrl.endsWith("/")) errors.push("NEXT_PUBLIC_SITE_URL não pode terminar com barra.");
else ok.push(`NEXT_PUBLIC_SITE_URL = ${siteUrl}`);

const secret = env("SESSION_SECRET");
if (secret.length < 32) errors.push("SESSION_SECRET ausente ou com menos de 32 caracteres.");
else ok.push("SESSION_SECRET definido (≥ 32 caracteres)");

const adminEmail = env("ADMIN_EMAIL");
const adminPassword = process.env.ADMIN_PASSWORD ?? "";
if (!adminEmail) errors.push("ADMIN_EMAIL não definido.");
else if (adminEmail.endsWith("@example.com")) errors.push(`ADMIN_EMAIL é de exemplo (${adminEmail}).`);
if (!adminPassword) errors.push("ADMIN_PASSWORD não definida.");
else if (adminPassword === "troque-esta-senha") errors.push("ADMIN_PASSWORD ainda é a senha de exemplo.");
else if (adminPassword.length < 12) warnings.push("ADMIN_PASSWORD tem menos de 12 caracteres.");
else ok.push("ADMIN_PASSWORD definida");

// ---------------------------------------------------------------- dados do site
const seed = createSeedDatabase();
let db: MockDatabase | null = null;

if (provider === "mock") {
  const dbFile = path.join(process.cwd(), ".data", "db.json");
  if (existsSync(dbFile)) db = JSON.parse(await readFile(dbFile, "utf8")) as MockDatabase;
  else warnings.push(".data/db.json não existe ainda (será criado do seed na primeira visita).");
} else if (env("SUPABASE_URL") && env("SUPABASE_SERVICE_ROLE_KEY")) {
  try {
    const supabase = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
    const [settings, properties, testimonials] = await Promise.all([
      supabase.from("site_settings").select("data").eq("id", 1).maybeSingle(),
      supabase.from("properties").select("data"),
      supabase.from("testimonials").select("data"),
    ]);
    const failure = settings.error ?? properties.error ?? testimonials.error;
    if (failure) errors.push(`Não consegui ler o Supabase: ${failure.message} (rodou supabase/schema.sql?)`);
    else {
      db = {
        ...seed,
        settings: (settings.data?.data as MockDatabase["settings"] | undefined) ?? seed.settings,
        properties: (properties.data ?? []).map((r) => r.data as MockDatabase["properties"][number]),
        testimonials: (testimonials.data ?? []).map((r) => r.data as MockDatabase["testimonials"][number]),
        leads: [],
        captures: [],
      };
      if (!settings.data) warnings.push("Supabase sem configurações do site ainda: o site usará os valores de exemplo.");
    }
  } catch (error) {
    errors.push(`Falha ao conectar no Supabase: ${error instanceof Error ? error.message : String(error)}`);
  }
}

if (db) {
  const s = db.settings;
  const base = seed.settings;
  const placeholder = (label: string, current: string | undefined, example: string | undefined) => {
    if (!current?.trim()) errors.push(`${label} está vazio.`);
    else if (current === example) {
      const short = current.replace(/\s+/g, " ");
      warnings.push(`${label} ainda é o valor de exemplo (${short.length > 50 ? `${short.slice(0, 47)}…` : short}). Edite em /admin/site.`);
    }
  };

  placeholder("Nome do site", s.siteName, base.siteName);
  placeholder("Nome do corretor", s.broker.name, base.broker.name);
  placeholder("CRECI", s.broker.creci, base.broker.creci);
  placeholder("WhatsApp", s.contacts.whatsapp, base.contacts.whatsapp);
  placeholder("Telefone", s.contacts.phone, base.contacts.phone);
  placeholder("E-mail de contato", s.contacts.email, base.contacts.email);
  placeholder("Instagram", s.contacts.instagram, base.contacts.instagram);
  placeholder("Biografia do corretor", s.broker.bio, base.broker.bio);
  placeholder("Título de SEO", s.seo.title, base.seo.title);
  if (s.broker.photo?.url.includes("unsplash.com")) warnings.push("A foto do corretor é uma foto ilustrativa do Unsplash. Envie a foto real em /admin/site > Corretor.");
  if (!s.logo) warnings.push("Sem logo enviado: o site usa só o nome em texto (tudo bem, se for essa a intenção).");
  if (!s.favicon) warnings.push("Sem favicon enviado em /admin/site > Identidade.");
  if (s.privacyPolicy.content === base.privacyPolicy.content) {
    warnings.push("A política de privacidade ainda é o texto inicial. Revise com quem entende de LGPD e ajuste em /admin/site > Privacidade.");
  }

  const exampleProps = db.properties.filter((p) => seed.properties.some((e) => e.id === p.id));
  if (exampleProps.length > 0) {
    warnings.push(`${exampleProps.length} imóvel(is) de exemplo do seed ainda cadastrado(s) (códigos ${exampleProps.map((p) => p.code).join(", ")}). Exclua em /admin/imoveis.`);
  }
  const unsplash = db.properties.filter((p) => !exampleProps.includes(p) && p.media.some((m) => m.url.includes("unsplash.com")));
  if (unsplash.length > 0) warnings.push(`${unsplash.length} imóvel(is) seu(s) usam fotos do Unsplash em vez das fotos reais.`);
  if (db.properties.filter((p) => p.published).length === 0) warnings.push("Nenhum imóvel publicado: o catálogo e a home ficarão vazios.");

  const examples = db.testimonials.filter((t) => t.isExample);
  if (examples.length > 0) ok.push(`${examples.length} depoimento(s) de exemplo (ocultos no site: só aparecem os marcados como reais).`);
  if (!db.settings.faq.length) warnings.push("FAQ vazio.");
}

// ---------------------------------------------------------------- relatório
const print = (icon: string, list: string[]) => list.forEach((line) => console.log(`  ${icon} ${line}`));
console.log("\nVerificação de publicação\n");
print("OK   ", ok);
print("AVISO", warnings);
print("ERRO ", errors);
console.log(`\n${errors.length} erro(s), ${warnings.length} aviso(s).`);
if (errors.length > 0) {
  console.log("Corrija os ERROS antes de publicar.");
  process.exit(1);
}
console.log(warnings.length > 0 ? "Pode publicar, mas revise os AVISOS." : "Tudo certo para publicar.");
