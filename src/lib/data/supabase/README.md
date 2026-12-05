# Provedor Supabase

Com `DATA_PROVIDER=supabase` os dados vão para o Postgres do Supabase e as fotos para o Storage. As telas, as Server
Actions e o cache (`../queries.ts`) são os mesmos do mock: só os repositórios (esta pasta) mudam.

## Decisões

- **Acesso só pelo servidor, com a service role key.** O navegador nunca fala com o Supabase. As tabelas têm RLS ligado
  e **nenhuma política**: a chave anônima (que é pública) não lê nem escreve nada.
- **O login do painel continua sendo o de `ADMIN_EMAIL` / `ADMIN_PASSWORD`** (JWT em cookie httpOnly, `src/proxy.ts` e
  `requireSession()`). O Supabase Auth não é usado: o site tem um único usuário, e assim a proteção do `/admin` é a
  mesma nos dois provedores.
- **Documentos em `jsonb`.** Cada tabela guarda o objeto de domínio inteiro em `data` e só as colunas necessárias para
  filtrar e ordenar. O endereço privado do imóvel fica em `properties.address_private`, **fora** do jsonb: as leituras
  públicas só selecionam `data`.
- **Busca e facetas continuam em `query/property-query.ts`** (em memória, sobre os imóveis publicados). Os resultados
  são idênticos aos do mock, e o catálogo de um corretor cabe com folga (o PostgREST devolve até 1000 linhas por
  consulta). O cache do Next evita ir ao banco a cada visita.
- **Fotos no bucket privado `media`**, servidas por `/api/media/<id>` (a rota baixa o arquivo com a service role e o
  devolve com cache imutável). Por isso o `next.config.ts` não precisa de domínio novo.

## Passo a passo

1. Crie um projeto em https://supabase.com (plano gratuito basta) e espere ele terminar de provisionar.
2. **SQL Editor** > cole o conteúdo de `supabase/schema.sql` (na raiz do projeto) > **Run**. Isso cria as tabelas, liga o
   RLS e cria o bucket `media`.
3. **Project Settings > API**: copie a **Project URL** e a **service_role key** (a secreta, nunca a `anon`).
4. No `.env.local`:

   ```
   DATA_PROVIDER=supabase
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=...   # só no servidor; não use o prefixo NEXT_PUBLIC
   ```

5. Envie os dados que você já tem (no CMD):

   ```
   npm run db:supabase -- --so-config    # só as configurações do site (recomendado para publicar: catálogo vazio)
   npm run db:supabase                   # tudo de .data/db.json, inclusive os imóveis de exemplo e as fotos enviadas
   npm run db:supabase -- --seed         # usa os dados do seed em vez de .data/db.json
   ```

   O script é seguro para rodar de novo (faz `upsert`). Em um banco novo, as configurações iniciais (nome, cores, FAQ…)
   são criadas sozinhas na primeira visita, mesmo sem rodar o script.
6. `npm run build` e `npm start`. O build **precisa** das variáveis acima, porque o Next gera páginas lendo o banco.

## Voltar para o mock

`DATA_PROVIDER=mock` (ou remova a variável). Os arquivos de `.data/` não são tocados pelo provedor Supabase.

## Tabelas

| Tabela | Conteúdo |
|---|---|
| `site_settings` | Uma linha (`id = 1`) com o `SiteSettings` em `data`. |
| `testimonials` | `id`, `position` (ordem) e o depoimento em `data`. |
| `properties` | `id`, `slug`, `code`, `published`, `address_private`, `data` (imóvel público), `created_at`, `updated_at`. |
| `leads` | `id`, `status`, `created_at`, `data` (mensagem). |
| `capture_proposals` | `id`, `status`, `created_at`, `data` (proposta; o endereço fica aqui dentro, então a tabela é privada). |
| `media` | Metadados de cada arquivo do Storage (`path`, `content_type`, `size`…). |

## Limites conhecidos

- Duas pessoas editando o mesmo imóvel ao mesmo tempo: vale a última gravação (como no mock).
- A conferência de `slug` e `code` únicos é feita pelo banco (`unique`); o código `LF-xxxx` do próximo imóvel é
  calculado pelo maior existente.
- O Supabase pausa projetos gratuitos sem uso por muito tempo; o primeiro acesso depois disso demora um pouco.
