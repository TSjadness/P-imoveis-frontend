# CLAUDE.md — Site + Admin de Corretor de Imóveis

Escopo completo: `docs/ESPECIFICACAO.md`. Este arquivo traz as convenções e as decisões que a ajustam.
Regras do Next.js 16 para agentes: @AGENTS.md (ler a doc em `node_modules/next/dist/docs/` antes de usar APIs do Next).

## Fluxo de trabalho
- Trabalhamos em fases (0 a 8, ver especificação §11). Ao fim de cada fase: `npm run lint` e `npm run build`
  sem erros, resumo curto (incluindo dependências novas e por quê) e PARAR até o usuário dizer "Siga para a próxima fase".
- Fases 0–8 e os pacotes extras (Supabase, Skeleton, transições, vitrine, conversão, painel) estão entregues.
- **REDESIGN VISUAL EM ANDAMENTO — fases R0 a R6 (especificação §11.1).** Fase atual: **R6 concluída (polimento final) — redesign ENCERRADO**; antes: **R4 concluída + repaginação A–D** (console de busca, tipos, bairros em sanfona, oportunidades, FAB, filtros, Anuncie; ver `docs/PROXIMAS_TAREFAS.md`);
  segunda rodada de repaginação concluída (filtros do catálogo em barra + gaveta, Contato, login com "Acesso demo" de conta exclusiva, paginação padrão de 10, lista de imóveis/mensagens/captações/configurações do admin). Tema Light/Dark do admin e estilo do editor de imóveis entregues (ver `docs/PROXIMAS_TAREFAS.md`). Dashboard e gráficos APROVADOS, não mudar. Mesma regra: ao fim de cada fase, lint + build limpos, resumo curto e PARAR até o usuário dizer
  "Siga para a próxima fase". O redesign muda SÓ a camada visual (ver "Direção visual" abaixo); nada de lógica, dados ou rotas.
  - R1 fundação (tokens, fontes, Prime, seed do tema; exige `npm run db:reset`) · R2 barra "Painel de gestão" + login demo + `DEMO_MODE`
  - R3 layout público + Home · R4 catálogo, detalhe, favoritos, Sobre, Anuncie, Contato, Privacidade, 404/erro
  - R5 painel /admin · R6 polimento (responsivo, a11y, Lighthouse ≥ 90 em 5 rodadas, README e CLAUDE.md)

## Ambiente (Windows / CMD)
- Comandos que o usuário roda precisam funcionar no CMD: `npm`, `npx`, scripts do package.json.
  Nada de `rm -rf`, `export`, `cp -r`. Apagar pasta: `npx rimraf <pasta>`. Variáveis: `.env.local`.
- `package.json` tem `"type": "module"`. O `db:reset` (`scripts/db-reset.mts`) roda com o type stripping nativo do
  Node (>= 22.18) e importa `seed.ts` direto: por isso o seed só pode ter `import type` e sintaxe TS apagável.
- Scripts Node do projeto usam `node:path`/`node:fs`, nunca shell.
- No código, caminhos sempre com `path.join(process.cwd(), ...)`.

## Comandos
| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run lint` | ESLint (CLI direto — o Next 16 removeu `next lint`) |
| `npm run typecheck` | `next typegen` + `tsc --noEmit` |
| `npm run build` | build de produção (roda o typecheck) |
| `npm run db:reset` | recria `.data/db.json` a partir do seed (apaga TODAS as edições do painel) |
| `npm run db:migrate-theme` | troca só as 3 cores do tema em `.data/db.json` pelas do redesign (cirúrgico; mantém cores personalizadas) |
| `npm run db:supabase` | envia os dados locais ao Supabase |
| `npm run preflight` | confere env e dados de exemplo antes de publicar |
| `npx license-checker --production --summary` | auditoria de licenças das dependências |

## Regra permanente de dependências (licenças)
- **Permitido:** só licenças open source permissivas — MIT, Apache-2.0, ISC, BSD (0BSD / 2-Clause / 3-Clause) — e
  fontes OFL (Google Fonts via `next/font`). Conferir a licença no npm/repositório ANTES de instalar ou copiar.
- **Proibido:** qualquer coisa que exija chave de licença, cadastro, login, assinatura, versão "Pro"/"Premium",
  templates pagos ou que mostre aviso de licença. (Por isso saímos da PrimeReact 11, que exige chave PrimeUI.)
- Componentes copiados (Escape the Slop): só os gratuitos/open source (React Bits, Motion Primitives, Magic UI free,
  Animate UI, Cult UI). Ignorar qualquer item Pro/Premium/pago. Registrar origem + licença no topo do arquivo.
- Ao fim de cada fase com dependência nova: `npx license-checker --production --summary` e mostrar o resumo.

## Stack (versões conferidas no npm)
- Next.js 16.5 (App Router, `src/`), React 19, TypeScript strict. Sem `any`.
- **PrimeReact 10** (`primereact@^10.9.9`, MIT) em modo **unstyled + Pass Through com Tailwind**. Fixada em `^10`:
  não atualizar para a 11.
- Tailwind CSS v4. Utilitários de marca: `bg-brand`/`text-ink` (ambos = Tinta, a cor primária), `bg-sand` (fundo Papel), `bg-paper` (superfície
  elevada: cards e campos), `text-paper` (texto claro sobre Tinta), `bg-accent` (Sol; texto TINTA), `text-accent-strong` (Sol forte, texto sobre
  claro), `text-accent-light` (texto sobre escuro), `bg-cacto`/`text-cacto-strong`, `bg-ipe`, `font-display` (Bricolage), `font-mono` (Geist Mono),
  `text-muted-color`, escalas `primary-*` e `surface-*`, `container-editorial`, `.grain`, `.hairline`.
- `motion` (MIT, `motion/react`), `@phosphor-icons/react` (MIT, única lib de ícones), `react-hook-form` + `zod` (v4) +
  `@hookform/resolvers`, `jose`, `clsx` + `tailwind-merge`, `server-only`.

## Skeleton UI (skeleton.dev) — em uso: abas, avisos e paginação
- `@skeletonlabs/skeleton` + `@skeletonlabs/skeleton-react` **5.0.7** (MIT; a lib React usa Zag.js, também MIT).
  Docs: https://www.skeleton.dev. Não confundir com o `Skeleton` de carregamento (`components/ui/skeleton.tsx`, Prime).
- Em uso (wrappers em `components/ui/`): **Tabs** → `tabs.tsx` (`AppTabs` + `AppTabPanel`, no editor de imóveis e em
  /admin/site); **Toast** → `toast.tsx` (API `toast.success/info/error`) + `toast-host.tsx` (parte pesada, carregada
  quando o navegador fica ocioso, com fila); **Pagination** → `catalog/catalog-pagination.tsx`.
  Continuam na PrimeReact: Dropdown, Slider, Sidebar, Carousel, Galleria, DataTable, Accordion, Chips, ConfirmDialog.
- `globals.css` importa: `tailwindcss` → `@skeletonlabs/skeleton` → CSS **só** de tabs/toast/pagination (caminho relativo
  em `node_modules/@skeletonlabs/skeleton-common/src/components/`, `layer(base)`; o pacote não exporta subcaminhos e o
  `skeleton-react` inteiro custa ~+10 KB gz) → `styles/skeleton-theme.css` → `styles/theme.css`. O nosso `theme.css` vem
  por último (as duas libs usam os nomes `primary-*`/`surface-*`). Ao usar outro componente do Skeleton, adicione o CSS dele.
- Tema `data-theme="corretor"` no `<html>`: paletas do Skeleton apontam para os tokens da marca. Todo
  `preset-filled-<cor>-500` passa AA com texto claro (conferido). Presets só no tom 500 ou em pares (`-600-400`).
- Componentes React são estilizados por `[data-scope]` (não colidem com a Prime). Pagination: o item sai como `<a>` sem
  href (sem papel para leitores de tela) → `element={...<button>}`. Tabs: todos os painéis ficam montados (`hidden`).
- Custo medido: +6,6 KB gz de CSS; catálogo (/imoveis) no Lighthouse mobile oscila 88–92 (antes ~92–95).

## PrimeReact 10 — como está montada (não inventar API: conferir os `.d.ts` em `node_modules/primereact/<comp>/`)
- Doc oficial: https://v10.primereact.org (guias `/tailwind`, `/passthrough`, `/unstyled`). Imports por componente:
  `primereact/dropdown`, `primereact/slider`, `primereact/sidebar`, `primereact/datatable`… NÃO usar a API da v11
  (`primereact/config`, `Slider.Root`, registry `primereact.dev/r`).
- Provider (`src/components/providers/prime-provider.tsx`): `PrimeReactProvider` de `primereact/api` com
  `{ unstyled: true, pt: brandPassThrough, ptOptions: { mergeSections: true, mergeProps: true, classNameMergeFunction: twMerge }, locale: "pt-BR" }`.
  Locale pt-BR registrado com `addLocale` (`src/lib/prime/locale-pt-br.ts`).
- Tema (`src/lib/prime/brand-pt.ts`): preset oficial `primereact/passthrough/tailwind` + ajustes de marca via
  `usePassThrough` (importado como `mergePassThrough`: é função pura, não hook). Seções no formato `{ className }`
  (helper `cls()`). Estilo pontual: `pt={{ secao: { className } }}` no próprio componente (soma-se ao global; twMerge resolve).
- O preset usa as paletas `blue`/`gray` do Tailwind; `src/styles/theme.css` as **remapeia** para `--primary-*` e
  `--surface-*` da marca. Nosso código não usa blue/gray diretamente. O `@source` em `globals.css` inclui o arquivo do
  preset (o Tailwind v4 ignora node_modules).
- `dark:` só ativa com a classe `.dark` (nunca aplicada): o site é só claro.
- Wrappers nossos em `src/components/ui/`: `toast.tsx`/`toast-host.tsx` (Skeleton; `<Toaster />` + `toast.success/info/error({ title, description })`),
  `tabs.tsx` (Skeleton), `range-slider.tsx` (Slider `range`; `onCommit` = `onSlideEnd`), `skeleton.tsx` (tamanho no contêiner, porque o
  Skeleton usa estilo inline).
- Em uso: Dropdown (`FieldSelect`), Slider range, Sidebar (menu e filtros, com `content`, `role="dialog"`, `aria-modal`,
  `aria-label` e `blockScroll`), Carousel (`responsiveOptions`), Accordion/AccordionTab, Galleria `fullScreen` (lightbox; setas via listener próprio), Skeleton (carregamento).
- Para o admin (fases 5–7), todos existem na v10: DataTable, Dialog, ConfirmDialog, InputNumber
  (`mode="currency" currency="BRL" locale="pt-BR"`), MultiSelect, FileUpload, ColorPicker, Checkbox,
  InputText, InputTextarea.

## Formulários públicos (Fase 4)
- Schemas em `src/lib/validation/` (`contact.ts`, `capture.ts`, `common.ts`). Os campos numéricos entram como texto e saem
  como número; o cliente envia `getValues()` (entrada crua) e a Server Action valida de novo com o mesmo schema.
- Server Actions ficam ao lado da página (`(public)/contato/actions.ts`, `(public)/anuncie/actions.ts`) e devolvem
  `FormActionResult` (`fieldErrors` com caminho "a.b" para o `setError`). Honeypot = campo `website` (`<Honeypot />`).
- Rate limit em memória por IP (por instância: em serverless cada instância conta separado): `src/lib/security/rate-limit.ts` (`consumeRateLimit("contact" | "capture" | "login")`).
- Fotos do "Anuncie": até 6, 8 MB, tipo conferido pelos magic bytes (`security/image-signature.ts`).
- Peças de form: `components/forms/form-field.tsx` (`FormField`, `inputClass`, `describedBy`, `Honeypot`),
  `consent-checkbox.tsx`, `form-success.tsx`. Inputs são nativos com visual de marca; Dropdown/escolhas via Prime/ChoiceGroup.
- 404: `app/not-found.tsx` (monta `PublicShell`) e `(public)/not-found.tsx`. Erros: `(public)/error.tsx` (`retry`) e
  `app/global-error.tsx`. Admin: `admin/(panel)/error.tsx` e `not-found.tsx`.
- `/imoveis/[slug]` lê `params` DENTRO do Suspense (exigência do Partial Prefetching para slugs fora do
  generateStaticParams, ex.: imóveis criados depois do build). Slug inexistente = 200 + `noindex` (404 "suave").
- `usePathname()` em Client Components do layout (header, FAB, menu do admin) SEMPRE dentro de `<Suspense>` com
  fallback neutro; fora dele quebra o prerender de rotas com parâmetros novos (erro CLIENT_HOOK_DYNAMIC → 500).
- SEO: `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx` (site) e `imoveis/[slug]/opengraph-image.tsx`
  (fotos via `imageAsDataUrl` em `lib/seo/og-image.ts`). Não declarar `openGraph.images` em metadata: o arquivo manda.
  JSON-LD `RealEstateAgent` na home (`realEstateAgentJsonLd`). Markdown da política: `components/ui/simple-markdown.tsx`.
- Capturas de página inteira (Playwright) não disparam o `InView`: role a página antes de avaliar o visual.

## Admin (Fase 5)
- Auth mock: `getData().auth` (`src/lib/data/mock/auth-service.ts`), credenciais `ADMIN_EMAIL`/`ADMIN_PASSWORD`
  (+ `ADMIN_NAME` opcional; padrão = nome do corretor). JWT HS256 em `src/lib/auth/token.ts` (cookie `lf_session`,
  httpOnly, sameSite lax, secure em produção, 8 h). Esse módulo não usa `server-only` porque o proxy importa.
- `src/proxy.ts` protege `/admin/**` (redirect para `/admin/login?next=`). Segunda barreira: `requireSession()`
  (`src/lib/auth/session.ts`) em todo componente do admin que lê dados e no INÍCIO de toda Server Action do admin.
- Login: `app/admin/login/` (`actions.ts` com `login`/`logout`, rate limit "login"; `safeAdminPath` evita open redirect).
- Painel: `app/admin/(panel)/layout.tsx` + `components/admin/admin-shell.tsx` (sidebar recolhível com preferência no
  localStorage, drawer Prime no mobile, topbar com "Ver site", Toaster `top-right`). Itens em `admin-nav.ts`.
- Leituras do admin: `getData()` direto (sem cache), sempre dentro de `<Suspense>` e depois de `requireSession()`.
- `StatusTag` (`components/admin/status-tag.tsx`) para status de lead/captação/imóvel.
- Next 16 mantém a rota anterior oculta (Activity): em testes, filtre `h1` visíveis.

## Admin — CRUD e conteúdo (Fases 6–7)
- Imóveis: `app/admin/(panel)/imoveis/` (lista com DataTable em `components/admin/properties/property-table.tsx`;
  editor com `AppTabs` (Skeleton) de 6 abas em `property-editor.tsx`; schema/abas/mapeamento em `lib/validation/property.ts`).
  `[id]/page.tsx` tem `generateStaticParams` com `{ id: "shell" }` (Cache Components exige ao menos um).
- Fotos/imagens do admin: `components/admin/media-manager.tsx` (upload 1 arquivo por requisição via
  `app/admin/actions/media.ts` → `uploadImage`; arrastar para reordenar; capa = 1ª; `single` para logo/foto).
  Ao trocar/excluir, `removeUnusedMedia()` (`lib/admin/media-cleanup.ts`) só apaga uploads sem nenhum uso.
- Configurações: `/admin/site` (`components/admin/site/*`, uma aba = um form = `saveSettings(section, values)` em
  `site/actions.ts`; schemas em `lib/validation/settings.ts`). `updateTag(settings)` + `revalidatePath("/", "layout")`.
  Listas com `useFieldArray` usam `keyName: "key"` (os itens têm `id` próprio).
- Depoimentos: só aparecem no /sobre se `authorized` (isExample=false) e visíveis.
- Mensagens/Captações: `components/admin/inbox/*` (lista + detalhe). "Converter em imóvel" cria rascunho não publicado
  compartilhando as fotos da captação e marca a captação como convertida.
- `usePathname()` no shell do admin fica dentro de `<Suspense>` (senão bloqueia o prerender de IDs novos).
- Pass-through da Prime: Dropdown, Slider, Accordion, Carousel, Chips, InputText, Password (IconField) ajustados em `brand-pt.ts`;
  `ConfirmHost` (`components/admin/confirm-host.tsx`) monta o `confirmDialog()` com o visual da marca.

## Polimento (Fase 8) — armadilhas já resolvidas
- `next/image`: `priority` está depreciado no Next 16. Use `loading="eager"` + `fetchPriority="high"` só na imagem
  do LCP (`PropertyImage`/`PropertyCard` mantêm a prop `priority` nossa e convertem).
- URLs do Unsplash sempre com `w=` (seed: `w=1600`; retrato: `w=1200`). Sem isso o original de ~4 MB estoura o
  tempo do otimizador (504).
- Modo unstyled: o CSS base da Prime só é injetado no cliente. `.p-hidden-accessible` está copiada em `globals.css`
  (evita CLS) (o Toast e o TabView da Prime foram trocados pelos do Skeleton; não restou pass-through deles).
- Hydration mismatch (Prime): `localeOption` lê o GLOBAL `PrimeReact.locale`, que o provider só define depois do 1º render →
  servidor em inglês, navegador em pt-BR. `prime-provider.tsx` define `PrimeReact.locale = "pt-BR"` no nível do módulo.
  `addLocale` troca o objeto `aria` INTEIRO: toda chave que faltar em `locale-pt-br.ts` vira `undefined` (as que o tipo
  `LocaleOptions` não declara ficam em `extraAria`). Ao usar um componente novo da Prime, confira as chaves `aria` dele.
- Skeleton + React 19 (dev): NÃO passe `key` direto em `Tabs.Trigger/Content`, `Pagination.Item`, `Toast`; ponha a `key`
  num `<Fragment key>` em volta (o Skeleton lê `props.key` e o React avisa). `<html data-scroll-behavior="smooth">` é exigido
  pelo Next por causa do `scroll-behavior` do globals.css.
- Para ver avisos de hydration/React de verdade, teste em `next dev` (o build de produção os esconde). Não derrube o dev
  do usuário (porta 3000); teste nele com Playwright.
- A11y da Prime: `FieldSelect` usa `<label htmlFor={inputId}>`; o `<select>` espelho do Dropdown é `aria-hidden`;
  o Slider recebe o atributo cru `aria-labelledby` (a prop `ariaLabelledBy` não chega às alças); a máscara da
  Galleria precisa de `aria-label` via pt; os slides ocultos do Carousel ganham `inert` (MutationObserver), assim
  como as cópias do Marquee.
- Itens de grid com texto `truncate` precisam de `min-w-0`, senão estouram a largura no mobile.
- Auditoria: Lighthouse e Playwright ficam no scratchpad da sessão, NÃO no projeto. Meta: ≥ 90 nas 4 categorias
  (mobile) e nenhum overflow horizontal em 360/390/768/1280 px.

## Transições de navegação (View Transitions) — site público
- `<ViewTransition>` do React 19.3 (sem config no Next 16; doc: `node_modules/next/dist/docs/app/guides/view-transitions.md`).
  Todas as regras e os tokens de duração (`--vt-fast/base/slow`) estão no fim de `globals.css`; só opacity/transform.
- `components/ui/page-transition.tsx` (`<PageTransition className>`) envolve o conteúdo de CADA `page.tsx` público
  (não vai no layout: layout persiste, enter/exit não disparam). Classes: `.page-in/.page-out`, `.reveal-in/.reveal-out`
  (skeleton → conteúdo), `.morph` (foto do card → capa do detalhe, nome `property-<id>`), `.card-in/.card-out/.card-move`
  (catálogo ao filtrar/paginar). Header (`site-header`) e FAB (`site-fab`) têm nome próprio e ficam parados.
- REGRA: nomes de `<ViewTransition name>` precisam ser ÚNICOS na página (duplicado cancela a transição). O nome
  `property-<id>` só é usado em PropertyCard/PropertyListItem e na capa do detalhe; não use `PropertyCard` duas vezes
  com o mesmo imóvel na mesma página.
- O Voltar do navegador NÃO anima (decisão do React); links/router sim. Sem suporte do navegador, nada anima e tudo funciona.
- `prefers-reduced-motion`: durações zeradas no CSS. Para testar a olho, injete `::view-transition-*{animation-duration:4s!important}`
  e capture no meio (Playwright); `document.getAnimations()` com `effect.pseudoElement` confirma os grupos.
- Admin ainda sem transições (só o site público).

## Vitrine (home) — pacote 2
- Bairros: `neighborhoods-explorer.tsx` (client) liga o título, o esquema `neighborhood-map.tsx` (SVG "constelação": espiral
  áurea com desvio por nome, ligações ao vizinho mais próximo, sem Math.random) e a lista `neighborhoods-list.tsx`; o bairro em
  foco é compartilhado (`active`). O esquema é ILUSTRATIVO e diz "fora de escala" na legenda: nunca apresentar como mapa real.
  Só aparece de `lg` para cima e é `aria-hidden` (a lista tem os mesmos links).
- CSS scroll-driven (fim de `globals.css`): `.rule-draw` (linha de acento sob os títulos de seção, em `SectionHeading`) e
  `.scroll-cue` (linha que escorre no hero). Dentro de `@media (prefers-reduced-motion: no-preference)` e, no caso do
  `.rule-draw`, de `@supports (animation-timeline: view())`: sem suporte ou com movimento reduzido ficam no estado final.
- `PropertyCard`: seta que sobe no hover/foco e sublinhado que se desenha no título.
- LIÇÃO de desempenho: envolver as 5 fotos da galeria em `<ViewTransition>` fazia o detalhe oscilar 88↔94 no Lighthouse (atraso
  de render da capa). Envolva SÓ a capa (o destino do morph). Meça com 5 rodadas, não 1: o Lighthouse local oscila.

## Conversão (pacote 3) — site público
- **Busca por frase** (hero): `lib/search/nl-query.ts` (`parseNaturalQuery`, puro, só `import type` → testável no Node com
  type stripping; use caminho `file:///` no import). Entende finalidade, tipo, quartos, área, preço mín/máx, bairro/cidade
  (acento-insensível; bairro repetido em duas cidades só fixa a cidade se ela for dita); o resto vira `q`. `SearchConsole`
  mostra "chips" do que entendeu. Mudou o parser → rode os testes de exemplo (frases em pt-BR) antes.
- **Favoritos**: `lib/favorites.ts` (localStorage `lf:favoritos`, só ids, máx. 30, `useSyncExternalStore`; `ready` evita
  piscar "vazio"). `FavoriteButton` (cards, lista, detalhe), `FavoritesLink` (cabeçalho, contador), página `/favoritos`
  (noindex de propósito: Lighthouse SEO ~66 é esperado; título e texto vêm do SERVIDOR para o LCP ser rápido; o client
  `FavoritesView` tem altura mínima reservada p/ não dar CLS). Compara lado a lado e monta a lista para o WhatsApp (≤10 itens).
- **Detalhe**: `FinancingSimulator` (venda; `lib/finance.ts`, Tabela Price; taxa de EXEMPLO 11% a.a. editável, com aviso de que
  não é proposta) e `VisitScheduler` (7 próximos dias sem domingo + horários → mensagem de WhatsApp; é preferência, quem
  confirma é o corretor; datas só no cliente via `useSyncExternalStore`, pois a página é cacheada). Atalhos `#visita` e
  `#financiamento` no card de contato.
- **Anuncie em 4 passos** (`capture-form.tsx`): todos os painéis ficam montados (`hidden`) e `trigger()` valida só os campos do passo;
  erro no envio leva ao 1º passo com erro; foco vai ao título do passo. Rascunho em localStorage `lf:anuncie-rascunho`
  (SEM consentimentos nem fotos), com banner "Continuar/Descartar" que só aparece ANTES da primeira edição; apagado ao enviar.
- Lições: `<a>` sem `href` (ex.: botão desabilitado feito com `<a>`) derruba o SEO do Lighthouse → use `<button disabled>`;
  `sr-only` dentro de contêiner com `overflow-x-auto` precisa de `relative` no contêiner (senão alarga a página); `react-hooks/refs`
  reclama de ref lida em callbacks passados ao `handleSubmit` (use `getElementById`); imagens acima da dobra: `priority`.
- Teste manual completo: Playwright contra `next start` E contra o `next dev` do usuário (porta 3000) para ver avisos de hydration.

## Painel (pacote 4)
- **Transições**: `PageTransition` em toda página do admin; sidebar e topbar têm nome próprio (`admin-sidebar`, `admin-topbar`) e
  ficam parados (regras no fim de `globals.css`, junto das do site).
- **Paleta de comandos** (`components/admin/command-palette.tsx`, Ctrl/⌘+K, botão "Buscar…" no topo): `<dialog>` nativo + ARIA de
  combobox; navega para seções, "Novo imóvel", "Sair" e busca imóveis/mensagens/captações pelo Server Action
  `app/admin/actions/search.ts` (exige sessão). Resultados de mensagem/captação abrem `?abrir=<id>` (as páginas leem `searchParams`
  e passam `initialSelectedId` ao inbox). Lint `react-hooks/refs`: não leia `ref.current` dentro de função criada no render (por isso o
  `close()` roda em `activate()`, não em `run`).
- **Quadro kanban** (`inbox/kanban-board.tsx`, genérico; `useViewPreference` guarda Lista/Quadro no localStorage): arrastar (HTML5 DnD,
  só mouse) OU o seletor "Mover para" de cada cartão (teclado/celular). Otimista: guarda `{from,to}` por id e some sozinho quando o
  servidor devolve outro status; `onMove` devolve `false` para reverter. Captações: a coluna "Convertida" é travada (só pela ação
  "Converter em imóvel"). Detalhe do cartão abre na gaveta `DetailDrawer` (Prime Sidebar).
- **Gráficos do painel** (`components/admin/dashboard-charts.tsx`, dados em `lib/admin/dashboard-stats.ts`, testável no Node; fuso
  America/Recife): guia dataviz seguido. Séries FIXAS validadas com `validate_palette.js`: #13948C (mensagens) + #C0603A (captações),
  CVD ΔE 11,9. O petróleo da marca (#0F3B3A) REPROVA como série (escuro/cinza demais): não use a cor do tema em gráficos. Todo gráfico:
  legenda (≥2 séries), tooltip por mouse E teclado (setas), tabela alternativa, SVG desenhado na largura real (ResizeObserver) para o
  texto do eixo ficar em 11px no celular.
- **Autosave do editor de imóveis** (`property-editor.tsx`): rascunho em localStorage `lf:admin-imovel-rascunho:<id|novo>` 0,8 s após a
  última edição; o aviso "Restaurar/Descartar" aparece ao reabrir. O rascunho só é apagado quando o formulário DEIXA de estar alterado
  (ref `wasDirty`): apagar na montagem destruía o rascunho antes do aviso. `beforeunload` avisa antes de fechar com alterações.
- **Testes manuais no dev do usuário**: o limite de login é 8 por 15 min (em memória); muitos logins de teste o esgotam e bloqueiam o
  próprio usuário por até ~15 min. Faça UM login por rodada (ou reaproveite a sessão) e prefira o `next start` próprio (porta 3123).
- **Conhecido, só em `next dev`**: navegando (client-side) para `/admin/imoveis/<id>` o terminal mostra "Route '/admin/imoveis/[id]':
  Next.js encountered the unstable value `new Date()` while prerendering". Persiste com a página trocada por `<p>`, sem a paleta e sem
  `PageTransition`, então não vem deles; o build de produção e a navegação funcionam. Origem ainda não achada (instrumentar `Date` com
  `src/instrumentation.ts` DERRUBA o dev server; não repita).

## Next.js 16 — pontos de atenção
- **Cache Components está ligado** (`cacheComponents: true`, `partialPrefetching: true`). Leituras públicas ficam em
  `src/lib/data/queries.ts` com `"use cache"` + `cacheLife("max")` + `cacheTag` (`CACHE_TAGS`). Toda Server Action
  que muta dados chama `updateTag(CACHE_TAGS.x)` (e `revalidatePath` quando fizer sentido). Leitura não cacheada
  ou que usa `cookies()`/`searchParams` precisa de `<Suspense>`. Não existe `export const dynamic`.
- `next/image`: `qualities` permitidas = 60, 75, 85; `localPatterns` só libera `/api/media/**` e `/images/**`.
- A proteção do `/admin` fica em `src/proxy.ts` (o Next 16 renomeou `middleware` para `proxy`; função `proxy`, `config.matcher`).
- `params` e `searchParams` são Promises: sempre `await`.
- Server Components por padrão; `"use client"` só em folhas interativas.
- Mutações via Server Actions (`"use server"`), validadas com zod e seguidas de `revalidatePath`.

## Arquitetura de dados
- **Mock — onde os dados ficam (`mock/db.ts`, escolhido sozinho):** `BLOB_READ_WRITE_TOKEN` → Vercel Blob (`corretor-demo/db.json` + `corretor-demo/uploads/`; escrita otimista com `ifMatch`/etag e retentativa, então o `fn` de `mutateDb` só pode transformar o `db`, sem efeitos externos; cache de leitura de 1,5 s); senão `VERCEL` → pasta temporária do SO (some em cold start); senão `.data/`. `@vercel/blob` (Apache-2.0). Na Vercel, upload por Server Action tem teto de ~4,5 MB por requisição.
- As telas importam de `@/lib/data/queries` (leituras públicas com cache) ou `getData()` de `@/lib/data`
  (admin e Server Actions). Nunca de `mock/`. Tipos: `@/lib/data/types`. Rótulos pt-BR: `@/lib/labels`.
- Busca/filtros/facetas: lógica pura em `src/lib/data/query/property-query.ts` (facetas disjuntivas; vendidos e
  alugados vão para o fim da lista).
- `MediaStorage` (repositório extra) cuida dos uploads; ids `media-<uuid>` validados por regex na leitura.
- `src/lib/data/types.ts` traz os tipos de domínio. `repositories/` traz as interfaces. `mock/` traz a implementação
  (JSON em `.data/db.json` + `.data/uploads/`, módulos com `import "server-only"`). `supabase/` traz o provedor Supabase (ver abaixo).
- **Provedor Supabase** (`DATA_PROVIDER=supabase`, `src/lib/data/supabase/`, README ali): acesso SÓ pelo servidor com a
  service role key (`SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`); RLS ligado SEM políticas (a anon key não lê nada).
  Tabelas em `supabase/schema.sql` (raiz): documentos `jsonb` + colunas para filtrar; `properties.address_private` fica
  FORA do jsonb. Busca/facetas seguem em `query/property-query.ts` (em memória). Uploads no bucket privado `media`,
  servidos por `/api/media/<id>`. Login do painel é o mesmo nos dois provedores (`env-auth-service.ts`, ADMIN_EMAIL/PASSWORD;
  Supabase Auth NÃO é usado). `NotFoundError` em `data/errors.ts`; tipos de imagem em `data/media-types.ts`.
  **Nunca foi testado contra um projeto Supabase real** (sem credenciais na sessão): ao receber as chaves, rodar
  `npm run db:supabase`, subir com DATA_PROVIDER=supabase e testar CRUD, upload e as páginas públicas.
- Scripts: `npm run db:supabase` (envia .data/ ao Supabase; `-- --so-config`, `-- --seed`) e `npm run preflight`
  (confere env + dados de exemplo antes de publicar).
- Projeção pública: os repositórios expõem `PublicProperty` (sem `addressPrivate`) para as rotas públicas; o tipo
  `Property` completo só existe no admin.
- Mídia: `/api/media/[id]` serve os uploads (valida o id, define content-type e cache).
- Seed: 12 imóveis fictícios em Caruaru e região (PE); corretor fictício "Lucas Ferraz", CRECI-PE 00000 (placeholder);
  depoimentos marcados como EXEMPLO e `visible=false`.

## Direção visual — REDESIGN "Moderno vibrante + cinematográfico + arquitetônico" (detalhe: especificação §4)
**Estado:** redesign EM ANDAMENTO (fases R0–R6). Até a Fase R1 o código ainda usa os tokens/fontes antigos (petróleo/terracota,
Fraunces/Manrope); as seções "Vitrine (pacote 2)", "Conversão (pacote 3)" e "Painel (pacote 4)" descrevem comportamento (continua
valendo) e o visual antigo (muda nas fases R3–R5). Regra de ouro: mudar SÓ a camada visual; lógica, dados, validações, SEO, auth,
rate limit, busca/facetas, parser de frase, favoritos, simulador, agendamento, kanban, paleta de comandos e autosave NÃO mudam
(se exigir, explicar e pedir antes).
- **Tokens (3 editáveis no admin):** primária = Tinta `#111113`, acento = Sol `#FF5B2E`, fundo = Papel `#F7F5F0`. FIXOS: Cacto
  `#00A67E` (secundária) e Ipê `#FFC83D` (marcações). Variantes "forte" para TEXTO sobre Papel, derivadas por `color-mix` (sRGB) com 33% de
  preto: Sol forte `#AB3D1F` (5,64:1 no Papel; 4,79 em `surface-100`) e Cacto forte `#006F54` (5,67; 4,81). Texto colorido nunca sobre `surface-200`+.
- **Contraste (calculado):** Sol sobre Papel 2,84 ✗ → texto sobre Papel usa Sol forte; **branco sobre Sol 3,09 ✗** → botões/selos Sol
  levam texto TINTA (6,10); Ipê só como preenchimento (texto Tinta 12,2; Ipê sobre Papel 1,42 ✗); texto secundário = degrau 62% do
  neutro (5,12), o degrau 50% (3,47) só serve a ícones/linhas.
- **Fontes (next/font, OFL):** títulos **Bricolage Grotesque** (variável; peso 700–800, tracking −0,03 a −0,045em, `wdth` condensado
  nos gigantes), texto **Geist**, números/códigos/preços em destaque/marcações **Geist Mono**. Fraunces e Manrope saem (R1).
- **R3 entregue (layout público + Home):** header Tinta sempre escuro (`BrandMark tone="paper"`, `FavoritesLink onDark`, menu mobile com links gigantes numerados), FAB Sol com sombra dura, footer com nome gigante. `SectionHeading` recebe `total` ("01 / 08") e `tone` (ink/paper/accent; sobre Sol o `/ 08` usa `opacity-85` por contraste). Hero = fotos dos destaques em tela cheia com Ken Burns (`animate-kenburns` em `globals.css`, só transform), console de busca em bloco Sol com painéis Papel (lógica intacta). Marquee Sol com texto cheio/contorno alternados (`-webkit-text-fill-color`; cor do texto continua Tinta). Bento de destaques (`featured-card.tsx`, hover = zoom + véu Sol + 2ª foto + painel de dados). Tipos/oportunidades/como-funciona = Tinta; captação = bloco Sol; `FinalCta` aceita `image`. Medido: Home Lighthouse mobile 97–98 / a11y 100; sem overflow em 360/390/768/1280.
- **R4 entregue (páginas públicas):** `PageIntro` = faixa Tinta de ponta a ponta (rótulo mono, título gigante 800, barra Sol `.rule-draw`); usado em Contato, Anuncie, Privacidade, Favoritos; Catálogo e Sobre têm faixa própria. Cards: cantos retos, rótulo mono, título 800, preço em Geist Mono, véu Sol no hover; selos retos (Reduzido = Sol, Destaque = Ipê, texto Tinta). Detalhe: título gigante, painel de preço com barra Sol, CTA principal Sol/Tinta, números do simulador em mono (tamanho contido para não cortar). Contato/Anuncie: blocos Sol com texto Tinta. 404/erro: tela Tinta com 404 em Sol. Inputs com borda `surface-500`. Medido: Lighthouse mobile — detalhe 92, catálogo 91, demais 97–100; a11y 100; sem overflow em 360/390/768/1280.
- **Paginação:** `components/ui/app-pagination.tsx` (`PAGE_SIZE = 10`, Skeleton Pagination, compacta no celular) é o padrão de toda listagem paginada; `DEFAULT_PAGE_SIZE` do catálogo = 10. **Conta demo:** `DEMO_EMAIL`/`DEMO_PASSWORD` (só com `DEMO_MODE=true`) — distinta do admin; o login aceita as duas. **Catálogo:** a 1ª foto precisa ficar dentro da dobra no celular (412×823), senão o LCP vira texto e o Lighthouse cai para ~80.
- **Tema escuro do admin:** `data-admin-theme="dark"` no `<body>` (não no `<html>`, que leva as cores do admin em style inline; o body é ancestral dos overlays da Prime). Tokens derivados são REDECLARADOS em `styles/theme.css` (var() resolve onde é declarado): mexeu na derivação em `:root`, mexa também no bloco `[data-admin-theme="dark"], .tokens-light`. Menu lateral/gaveta usam `.tokens-light` (sempre Tinta). Sobre `.bg-accent/.bg-ipe/.bg-cacto` (sem hover) o `--brand-ink` volta a Tinta. Preferência em `localStorage admin:theme`, aplicada por `<script>` no layout do painel.
- **Arredondamento (pós-R4):** novo cartão/botão deve herdar das regras base; fotos dentro de cartão precisam de `overflow-hidden rounded-xl` no contêiner; contêiner com filhos preenchidos (barra segmentada) precisa de `overflow-hidden`. Bordas de cartão: `border-ink/25` (nunca `border-ink` cheio); campos: `border-surface-400`.
- **Estrutura "arquitetônica":** grade de 12 colunas com fios de 1px, numeração de seção em mono ("01 / 08" = posição entre as
  seções numeradas visíveis), cantos LEVEMENTE arredondados (controles 6px, cartões 10px, fotos de cartão 12px; seções de ponta a ponta ficam retas), bordas finas e suaves (`border-ink/25`), muito respiro.
- **Ritmo "cinematográfico":** hero 100svh com slideshow Ken Burns, seções alternando Tinta/Papel/Sol, fotos full-bleed, tipografia
  gigante, revelações on-scroll. Nada bloqueia o LCP; tudo desligado com `prefers-reduced-motion`.
- **Proibido (continua):** gradiente roxo/azul neon, glassmorphism genérico, 3 cards idênticos em toda seção, emoji como ícone,
  sombras pesadas, cara de template SaaS.
- **Gráficos do painel (R5):** séries Cacto + Sol (validadas: CVD ΔE 11,9), seguindo as regras de dataviz.
- **Demo (R2, entregue):** `DEMO_MODE=true` (só o valor "true") liga: `components/public/demo-bar.tsx` (faixa Sol de 36px acima do header, renderizada em
  `PublicShell`, nome de transição `demo-bar`), `components/admin/demo-access-card.tsx` (card em `/admin/login`: copiar e-mail/senha com Clipboard API +
  plano B `execCommand` + aviso, e "Preencher automaticamente" via `setValue` do RHF com foco no `#login-submit`) e o aviso "Modo demonstração" no
  `AdminShell`. Helpers em `lib/demo.ts` (`isDemoMode` vive em `lib/demo-mode.ts`: `DEMO_MODE` explícito manda; ausente = ligado só se `ADMIN_PASSWORD` ausente, e então `SESSION_SECRET` cai num segredo público da demo; padrões da demo `corretor@example.com`/`admin1234`; o card tem "Preencher automaticamente" + "Acessar demonstração". `demoCredentials`: a ÚNICA função que manda a senha ao navegador, null com o modo desligado).
  **O site público e o login são estáticos: DEMO_MODE é lido no BUILD** (no `dev`, ao reiniciar); mudou o valor → novo `npm run build`. Verificado: com o
  modo desligado não há "Painel de gestão", "Acesso de demonstração" nem a senha em nenhuma rota nem em `.next`. `npm run preflight` avisa se estiver
  ligado. NÃO mexer no limite de login (8 por 15 min): cada "Entrar" conta, o "Preencher" não. Lição: o form do login só aparece após o JS
  (`useSearchParams` em Suspense) e dava CLS 0,36; o contêiner reserva a altura medida (15,8rem; 35,6rem com o card). Texto da barra é caixa-alta por CSS
  (`innerText` volta em maiúsculas: compare sem diferenciar caixa nos testes).
- Movimento: `m.*` (nunca `motion.*`), `useReducedMotion`, efeitos pesados carregados sob demanda.
- **Fundação entregue (R1) — o que saber:** todos os derivados usam `color-mix(in srgb, …)` (a MESMA matemática de `lib/theme/contrast.ts`, que
  alimenta os avisos de contraste do admin; mexeu em um, mexa no outro). `--brand-ink` = `--brand-primary` (a tinta do texto É a cor
  primária). `--brand-paper` (cards/campos) = Papel + 55% de branco. Neutros `surface-*` = % de Tinta sobre o Papel (100=8, 200=16,
  300=30, 400=50, 500=62, 600=70, 700=78, 800=87, 900=94): texto só do 500 em diante; o 400 é só ícone/fio. Raios: `--radius-sm` 6px · `md` 8 · `lg` 10 · `xl` 12 (`--radius-control` 6px e `--radius-card` 10px; regras base em `globals.css` arredondam `button/input/select/textarea`, `.border` e links-botão que nasceram retos; `rounded-*` explícito sempre vence; `rounded-full`
  segue valendo). Bricolage NÃO tem itálico: `font-synthesis: none` nos títulos, então `italic` neles não faz efeito (use cor/peso).
  `h1–h4.font-normal` vira peso 700 (override em `@layer utilities`). Skeleton: secondary = Sol, tertiary = Cacto, success = Cacto forte,
  warning = Ipê, error = #b3261e, e o texto sobre Sol/Cacto/Ipê é TINTA. As cores do banco sobrescrevem as do CSS: após mudar o padrão,
  rode `npm run db:migrate-theme` (cirúrgico) ou `npm run db:reset`.

## Componentes copiados (`src/components/fx/`)
- Em uso: `marquee` (Magic UI), `number-ticker` (Magic UI), `in-view` (Motion Primitives), `blur-text` (React Bits,
  reduzido). `motion-provider` envolve o site público com `LazyMotion strict` + `MotionConfig reducedMotion="user"`:
  **use `m.*`, nunca `motion.*`** (o modo strict quebra).
- Cada arquivo começa com um comentário: origem (lib + URL do componente) + licença + "adaptado".
- Adaptar ao TS strict, ao `motion/react` e aos tokens; remover dependências extras (ex.: GSAP) quando o efeito puder
  ser feito com motion. Se não der, justificar no resumo da fase.

## Organização de componentes
- `components/public/`: header, footer, FAB, `site-nav.ts`; `components/public/home/`: uma seção por arquivo.
  A Home renderiza `settings.homeSections` na ordem e visibilidade do admin (mapa `render` em `(public)/page.tsx`).
- `components/property/`: card, selos, preço, specs, imagem (`PropertyImage` com placeholder).
- `components/forms/field-select.tsx`: Dropdown da Prime com rótulo, opção "todos" e contagem.
  `components/forms/choice-group.tsx`: radiogroup segmentado ou em lista.
- URL do catálogo: `src/lib/search-params.ts` (`parseSearchParams`, `toSearchParams`, `catalogHref`), com chaves
  em pt (`finalidade`, `tipo`, `cidade`, `bairro`, `quartos`, `precoMin`, `precoMax`, `areaMin`, `areaMax`, `ordem`, `pagina`).
- Ícones em Server Components: `@phosphor-icons/react/ssr`; em Client Components: `@phosphor-icons/react`.

## Catálogo e detalhe
- `/imoveis`: o shell é estático; `CatalogContent` lê `searchParams` dentro de `<Suspense>`. Estado na URL via
  `CatalogStateProvider` (`components/catalog/catalog-state.tsx`): `useOptimistic` + `router.replace` em transição.
  Filtros/toolbar/chips usam `useCatalog()`. Parâmetro extra `visao=lista` (grade é o padrão).
- Facetas: o limite de preço depende só da finalidade (aluguel x venda).
- `/imoveis/[slug]`: `generateStaticParams` com os publicados (mínimo 1); o imóvel é lido FORA do Suspense para
  `notFound()` responder 404 de verdade. Galeria = Galleria da PrimeReact 10 em `fullScreen`.
- Sidebars (drawers): sempre `role="dialog" aria-modal="true" aria-label` (o padrão é "complementary") e `blockScroll`.
- `<Toaster position="bottom-center" />` fica no layout público; use `toast.success/ error` de `@/components/ui/toast`.
- Texto sobre fundo escuro (petróleo/tinta): `text-accent-light` (o `text-accent` não passa AA).
- JSON-LD: `JsonLd` + `propertyJsonLd` em `src/lib/seo/json-ld.tsx`.

## Convenções de código
- Nomes em inglês no código; textos de interface em português (pt-BR).
- `cn()` em `src/lib/utils/cn.ts`. Formatação em `src/lib/utils/format.ts` (`Intl.NumberFormat('pt-BR', { currency: 'BRL' })`).
  WhatsApp **apenas** por `buildWhatsAppLink()` em `src/lib/utils/whatsapp.ts`. Slugs em `src/lib/utils/slug.ts`.
- Schemas zod em `src/lib/validation/`, compartilhados entre o form (react-hook-form) e a Server Action.
- `next/image` em todas as imagens, com `sizes` corretos e `priority` só no LCP. `remotePatterns` com `images.unsplash.com`.
- Nada de número, selo ou depoimento falso apresentado como real.
