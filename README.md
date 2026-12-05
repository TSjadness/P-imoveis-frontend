# Site + Admin de Corretor de Imóveis

Site público e painel administrativo de **um** corretor de imóveis autônomo, com conteúdo fictício de Caruaru e do
agreste pernambucano (corretor de exemplo "Lucas Ferraz", CRECI-PE 00000 = placeholder).

- **Site público:** home editável, catálogo com filtros e facetas, página do imóvel com galeria em tela cheia, Sobre,
  Anuncie seu imóvel (com fotos), Contato, Política de privacidade (LGPD), 404 e páginas de erro.
- **Conversão:** busca por frase no hero ("casa 3 quartos na Boa Vista até 500 mil"), favoritos salvos no aparelho com
  comparação lado a lado e envio da lista pelo WhatsApp, simulador de financiamento e pedido de visita no detalhe do
  imóvel, e o formulário "Anuncie" em 4 passos com rascunho automático.
- **Produtividade no painel:** paleta de comandos (Ctrl+K), mensagens e captações também em quadro kanban (arrastar ou escolher a coluna),
  gráficos de contatos e de imóveis por situação no dashboard (com tabela alternativa) e autosave no editor de imóveis.
- **Painel `/admin`:** dashboard, CRUD de imóveis com upload e ordenação de fotos, configurações do site (identidade,
  cores, corretor, contatos, seções da home, FAQ, depoimentos, SEO, política), mensagens e captações, com a opção
  "Converter em imóvel".
- **Dados:** dois provedores atrás das mesmas interfaces de repositório: `mock` (JSON local em `.data/`, ótimo para
  desenvolver) e `supabase` (Postgres + Storage, para publicar). Troca por `DATA_PROVIDER`.

## Requisitos

- **Node.js 22.18 ou mais novo** (o `db:reset` usa o suporte nativo do Node a TypeScript).
- npm (vem com o Node). Os comandos abaixo funcionam no **CMD do Windows**, no PowerShell e em terminais Unix.

## Como rodar

```
npm install
copy .env.example .env.local
```

Abra o `.env.local` e preencha (no macOS/Linux, use `cp` em vez de `copy`):

| Variável | Para que serve |
|---|---|
| `DATA_PROVIDER` | `mock` (padrão). `supabase` só depois de implementar os stubs (ver abaixo). |
| `NEXT_PUBLIC_SITE_URL` | URL pública, sem barra no fim. Usada em metadata, sitemap, OG e links de compartilhamento. |
| `DEMO_MODE` | Ausente = liga sozinho só se `ADMIN_PASSWORD` também estiver ausente (preview na Vercel sem variáveis; usa o segredo de sessão público da demo). `false` desliga sempre. `true` liga o modo demonstração (ver "Modo demonstração" abaixo). Em site de cliente real: `false` ou ausente. |

A demonstração usa uma conta EXCLUSIVA (`DEMO_EMAIL` / `DEMO_PASSWORD`, padrões `corretor@example.com` / `admin1234`), distinta do admin real; o botão "Acessar demonstração" do login entra com um clique.
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Login do painel. **Troque a senha.** |
| `ADMIN_NAME` | Nome exibido no painel (opcional; padrão = nome do corretor). |
| `SESSION_SECRET` | Segredo do JWT da sessão, com pelo menos 32 caracteres. Para gerar: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` |

Depois:

```
npm run db:reset
npm run dev
```

- Site: http://localhost:3000
- Painel: http://localhost:3000/admin (use o e-mail e a senha do `.env.local`)

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento. |
| `npm run build` | Build de produção (inclui a checagem de tipos). |
| `npm start` | Sobe o build de produção. |
| `npm run lint` | ESLint. |
| `npm run typecheck` | `next typegen` + `tsc --noEmit`. |
| `npm run db:reset` | Recria `.data/db.json` a partir do seed. **Apaga o que foi editado no painel.** |
| `npm run db:migrate-theme` | Troca só as 3 cores do tema em `.data/db.json` pelas do redesign (Tinta/Sol/Papel), sem apagar edições. |
| `npm run db:supabase` | Envia `.data/db.json` e as fotos para o Supabase (`-- --so-config` envia só as configurações). |
| `npm run preflight` | Confere variáveis de ambiente e dados de exemplo antes de publicar. |
| `npx license-checker --production --summary` | Resumo das licenças das dependências. |

## Stack

| Peça | Uso | Licença |
|---|---|---|
| Next.js 16 (App Router, Cache Components) + React 19 + TypeScript strict | Base | MIT |
| Tailwind CSS v4 | Estilo e tokens da marca | MIT |
| PrimeReact 10 (unstyled + Pass Through com Tailwind) | Dropdown, Slider, Sidebar, Carousel, Galleria, DataTable, Accordion… | MIT |
| @supabase/supabase-js | Provedor de dados `supabase` (só no servidor) | MIT |
| Skeleton UI 5 (`@skeletonlabs/skeleton` + `skeleton-react`) | Abas do admin, avisos (Toast) e paginação do catálogo, com tema da marca (`src/styles/skeleton-theme.css`) | MIT |
| motion (`motion/react`) | Animações (respeitam `prefers-reduced-motion`) | MIT |
| @phosphor-icons/react | Ícones | MIT |
| react-hook-form + zod + @hookform/resolvers | Formulários; os mesmos schemas validam na Server Action | MIT |
| jose | JWT da sessão do admin | MIT |
| Bricolage Grotesque + Geist + Geist Mono (`next/font/google`) | Tipografia | OFL |

Regra do projeto: **só dependências com licença permissiva** (MIT, Apache-2.0, ISC, BSD) e fontes OFL. Nada que
exija chave, cadastro ou versão paga. Os componentes copiados de bibliotecas abertas (Magic UI, Motion Primitives,
React Bits) ficam em `src/components/fx/` e registram a origem e a licença no topo de cada arquivo.

## Estrutura

```
src/
  app/
    (public)/            site: home, imoveis, imoveis/[slug], sobre, anuncie, contato, privacidade
    admin/login/         login do painel
    admin/(panel)/       dashboard, imoveis, site, mensagens, captacoes
    api/media/[id]/      serve as imagens enviadas
    sitemap.ts, robots.ts, opengraph-image.tsx
  components/            public/, property/, catalog/, forms/, admin/, ui/, fx/
  lib/
    data/                tipos, interfaces de repositório, mock (JSON) e stubs do Supabase
    validation/          schemas zod compartilhados entre o form e a Server Action
    auth/, security/     sessão JWT, rate limit, conferência das imagens pelos magic bytes
    seo/, utils/, prime/ JSON-LD, formatação pt-BR, link de WhatsApp, tema da PrimeReact
  proxy.ts               protege /admin/** (antigo middleware)
.data/                   db.json + uploads/ (gerados localmente, fora do git)
```

Convenções detalhadas e decisões de arquitetura: `CLAUDE.md`. Escopo completo: `docs/ESPECIFICACAO.md`.

## Dados e imagens

- Com `DATA_PROVIDER=mock`, os dados ficam em `.data/db.json` e os uploads em `.data/uploads/` (pasta fora do git).
- **Preview na Vercel (mock):** no painel da Vercel, Storage → Create → Blob e conecte ao projeto (isso cria `BLOB_READ_WRITE_TOKEN`; faça um novo deploy). Aí o `db.json` e as fotos ficam no Blob e as edições persistem e aparecem no site. Sem o Blob, a Vercel usa `/tmp` (as edições somem em cold start). Para voltar aos dados de exemplo, apague `corretor-demo/db.json` no Blob. Limites: o Blob não tem transações (a última escrita vence após algumas retentativas) e a Vercel limita o corpo de cada requisição a ~4,5 MB (fotos grandes falham).
  Com `supabase`, ficam no Postgres e no bucket privado `media` (ver `src/lib/data/supabase/README.md`).
- As fotos do seed vêm do Unsplash (`images.unsplash.com`, já liberado em `next.config.ts`).
- O seed é **fictício**. Os depoimentos de exemplo entram marcados como EXEMPLO e ocultos, e só aparecem no site
  depois de marcados como autorizados e visíveis no painel.
- O endereço completo de um imóvel ou captação é **privado**: as rotas públicas recebem uma projeção sem esse campo.

## Segurança (resumo)

- `/admin/**` é protegido no `proxy.ts`, e cada página e Server Action do painel confere a sessão de novo
  (`requireSession()`).
- O cookie de sessão é `httpOnly`, `sameSite=lax` e `secure` em produção, com validade de 8 h.
- Com o Supabase, a service role key fica só no servidor (nunca com prefixo `NEXT_PUBLIC`) e as tabelas têm RLS sem
  políticas: a chave anônima não lê nada. O endereço privado fica fora dos dados públicos.
- Formulários públicos: honeypot, rate limit por IP (em memória, por instância do servidor), validação zod no servidor e, nas fotos, conferência do tipo real
  (até 6 fotos de 8 MB cada).

## Modo demonstração

Para apresentar o site a um cliente, ponha `DEMO_MODE=true` no `.env.local` (ou nas variáveis da hospedagem). Ele liga três coisas:

1. **Barra "Painel de gestão"** acima do header de todo o site público, com um botão para `/admin/login`. Rola junto com a página; o header continua
   grudado no topo. No celular a barra fica compacta.
2. **Card "Acesso de demonstração"** em `/admin/login`, com o e-mail e a senha (cada um com botão "Copiar") e o botão "Preencher automaticamente",
   que preenche o formulário e leva o foco ao "Entrar".
3. **Aviso "Modo demonstração — os dados podem ser reiniciados"** no topo do painel.

Cuidados:
- As credenciais exibidas são as de `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Com o modo ligado a senha é **pública**: use uma senha exclusiva da demonstração.
- Com `DEMO_MODE` ausente ou `false`, nada disso existe no HTML (nem a senha).
- O site público e o login são páginas estáticas: a variável é lida no **build** (`npm run build`); em `npm run dev`, ao reiniciar. Mudou o valor? Rode o build de novo.
- O limite de tentativas de login (8 por 15 minutos, em memória) continua valendo no modo demonstração. Apresentando para várias pessoas, o
  "Preencher automaticamente" ajuda, mas cada clique em "Entrar" conta como uma tentativa.
- O `npm run preflight` avisa quando o modo demonstração está ligado.
- Para recomeçar a demo com dados limpos: `npm run db:reset` (apaga as edições do painel).

## Publicação

Há dois caminhos. Em qualquer um, o login do painel é o de `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

**A. Hospedagem serverless (Vercel e similares) — use o Supabase.** O disco dessas plataformas é temporário, então o
modo `mock` perderia as edições do painel. Passo a passo do banco: `src/lib/data/supabase/README.md`.

**B. Servidor próprio (VPS ou container) — pode usar o `mock`**, desde que `.data/` fique em disco persistente
(volume) e entre no seu backup.

Roteiro:

1. **Dados reais.** Rode o site, entre em `/admin` e preencha em **Site**: nome, corretor (foto, CRECI, bio), contatos,
   logo, favicon, SEO e a política de privacidade (revise com quem entende de LGPD). Cadastre os imóveis reais em
   **Imóveis** e apague os 12 de exemplo.
2. **Variáveis de produção** (no painel da hospedagem, nunca no git): `DATA_PROVIDER`, `NEXT_PUBLIC_SITE_URL` (https, sem
   barra no fim), `ADMIN_EMAIL`, `ADMIN_PASSWORD` (forte), `SESSION_SECRET` (novo, 32+ caracteres) e, no caminho A,
   `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`.
3. **Confira**: `npm run preflight` lista o que ainda é exemplo e os erros de configuração (sai com código 1 se
   houver erro). O build também precisa das variáveis, porque as páginas são geradas lendo o banco.
4. `npm run build` e `npm start` (ou o deploy da plataforma).
5. **Depois de publicar**: abra o site no celular, envie uma mensagem de teste pelo Contato e uma proposta pelo
   Anuncie (e apague-as no painel), confira `/sitemap.xml` e `/robots.txt` e compartilhe um imóvel no WhatsApp para
   ver a prévia (imagem OG).

## Qualidade

- Lighthouse (mobile, build de produção, servidor local): Acessibilidade, Boas Práticas e SEO em 100 nas páginas
  públicas (exceto `/favoritos`, que é `noindex` de propósito: SEO 66). Desempenho: 97–100 na maioria; o catálogo
  (`/imoveis`) oscila entre 86 e 93 (mediana ~89) e o detalhe do imóvel fica em ~93. No catálogo, a 1ª foto precisa ficar
  dentro da dobra no celular (412×823), senão o LCP vira texto e a nota cai.
- Painel: tema claro/escuro (botão sol/lua na barra superior, salvo no navegador), paginação padrão de 10 itens e
  conta exclusiva de demonstração (`DEMO_EMAIL`/`DEMO_PASSWORD`, só com `DEMO_MODE=true`).
- Acessibilidade: link "Pular para o conteúdo", foco visível, navegação por teclado, rótulos em todos os campos,
  contraste AA e animações desligadas com `prefers-reduced-motion`.
- SEO: metadata por página, sitemap e robots dinâmicos (sem `/admin`), imagem OG por imóvel e JSON-LD
  (`RealEstateAgent` na home e anúncio na página do imóvel).
"# P-imoveis-frontend" 
"# P-imoveis-frontend" 
"# P-imoveis-frontend" 
