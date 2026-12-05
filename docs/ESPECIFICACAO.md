# Especificação original do projeto

> Fonte da verdade do escopo. Decisões técnicas que ajustam este texto estão em `CLAUDE.md`
> (seção "Decisões da Fase 0") e prevalecem quando houver conflito.

## 0. Contexto e papel
Site profissional para UM corretor de imóveis autônomo, com:
- Área pública (vitrine/portfólio) para gerar leads de compradores e locatários e captar imóveis de proprietários.
- Área administrativa (/admin) onde o corretor faz login e edita TODO o conteúdo do próprio site.

Referência de NICHO e OBJETIVO (não de layout): https://wesleyguimaraesimoveis.com.br
Mesmo objetivo (vitrine + conversão no WhatsApp + captação), mas estrutura e visual TOTALMENTE NOVOS,
mais dinâmicos e com personalidade. Não copiar textos, layout, nome, fotos ou identidade desse site.

## 1. Ambiente
- Windows, terminal CMD, VS Code. Só comandos compatíveis com CMD (npm/npx, scripts do package.json).
  Para apagar pastas: `npx rimraf`. Caminhos com `path.join` no código.
- npm. Rodar `npm run lint` e `npm run build` ao fim de CADA fase e corrigir tudo antes de seguir.

## 2. Stack obrigatória
- Next.js (última estável, App Router, `src/`), React, TypeScript strict.
- PrimeReact v11, camada Tailwind (ou Headless/primitivos quando precisar de controle total). Não usar API da v9.
  Docs: https://primereact.dev/docs/tailwind/guides/introduction ,
  https://primereact.dev/docs/headless/guides/introduction , https://primereact.dev/components
- Tailwind CSS compatível com a camada Tailwind da PrimeReact v11.
- Animações: `motion` (`motion/react`), respeitando prefers-reduced-motion.
- Ícones: `@phosphor-icons/react` (regular; duotone em destaques). No máximo 2 libs de ícones.
- Formulários: react-hook-form + zod. Sessão mock: `jose` (JWT em cookie httpOnly). Utilitário `cn` (clsx + tailwind-merge).

## 3. Bibliotecas de personalidade (Escape the Slop — https://escape-the-slop.vercel.app)
Copiar o código-fonte do componente específico para `src/components/fx/` (adaptado ao tema, tipado em TS),
sem instalar outro design system. Não rodar `shadcn init` de outro kit. Cada arquivo copiado tem no topo
comentário com origem (lib + URL) e licença.
Sugestões: React Bits, Motion Primitives, Magic UI (Marquee, Number Ticker), Animate UI, Cult UI,
Tailark / Landingfolio / Saaspo (inspiração de composição).

## 4. Direção visual — "Moderno vibrante + cinematográfico + arquitetônico" (redesign R0–R6)

> Esta seção SUBSTITUI a direção anterior (editorial/terracota/Fraunces). O cliente aprovou todas as funcionalidades,
> fluxos, rotas, dados e o painel; NÃO aprovou layout, cores, fontes e "formato". Muda só a camada visual.

PROIBIDO (continua): gradiente roxo/azul neon, glassmorphism genérico, grids de 3 cards idênticos em toda seção,
emoji como ícone, sombras pesadas, cara de template SaaS, números/selos/depoimentos falsos apresentados como reais.

Três ideias combinadas:
1. **Moderno vibrante (a base):** cores vivas e quentes do sol e da paisagem do agreste, contraste forte, botões e
   selos marcantes, movimento com personalidade.
2. **Cinematográfico (os momentos de impacto):** hero em tela cheia com as fotos dos destaques (slideshow com Ken Burns
   sutil e transição suave), seções escuras alternando com claras, fotos full-bleed, tipografia gigante, revelações
   on-scroll como "cortes de filme".
3. **Arquitetônico (a estrutura):** grade de 12 colunas visível em detalhes (fios de 1px, marcações de régua),
   numeração de seções ("01 — Destaques"), códigos e números em fonte mono, alinhamentos precisos, muito respiro,
   cantos retos ou raio mínimo (2px).

### 4.1 Paleta (contrastes WCAG calculados; AA = 4,5:1 texto normal, 3:1 texto grande/UI)
Tokens editáveis no admin continuam sendo 3 (`SiteTheme`): **primária = Tinta**, **acento = Sol**, **fundo = Papel**.
Cacto e Ipê são tokens FIXOS da marca (não editáveis). As variantes "forte" são DERIVADAS (`color-mix` com preto) do
token base, para continuar valendo quando o corretor trocar a cor.

| Token | Hex | Uso |
|---|---|---|
| Tinta | `#111113` | seções escuras, texto principal, botão secundário |
| Papel | `#F7F5F0` | fundo claro, texto sobre Tinta |
| Sol | `#FF5B2E` | acento principal: botões, selos, blocos de cor (SEMPRE com texto Tinta) |
| Sol forte | `#AB3D1F` (Sol + 33% preto) | Sol em TEXTO/fio sobre Papel e sobre `surface-100` |
| Cacto | `#00A67E` | secundária: confirmações, disponível, séries de gráfico (texto Tinta) |
| Cacto forte | `#006F54` (Cacto + 33% preto) | Cacto em TEXTO sobre Papel e sobre `surface-100` |
| Ipê | `#FFC83D` | marcações pequenas: selos, destaque, estrelas (texto Tinta; nunca texto sobre Papel) |
| Neutros | Papel → Tinta em 10 degraus (mistura) | bordas, fios, texto secundário |

Contrastes conferidos (razão):
- Tinta sobre Papel **17,31** (AAA) · Papel sobre Tinta **17,31** (AAA)
- Sol sobre Tinta **6,10** (AA) · Tinta sobre Sol **6,10** (AA) · **Branco sobre Sol 3,09 → NÃO usar em texto normal**
- Sol sobre Papel **2,84 → REPROVA** como texto; use Sol forte: sobre Papel **5,64** e sobre o fundo de seção `surface-100` (8% de Tinta) **4,79** (AA). Texto colorido NUNCA sobre `surface-200` ou mais escuro (4,02). *(Ajuste da R1: com 25% de preto dava 4,74 no Papel mas só 4,03 em `surface-100`.)*
- Cacto sobre Tinta **6,07** · Tinta sobre Cacto **6,07** · Cacto sobre Papel **2,85 → REPROVA**; Cacto forte sobre Papel **5,67** (sobre `surface-100` 4,81)
- Ipê sobre Tinta **12,20** · Tinta sobre Ipê **12,20** · Ipê sobre Papel **1,42 → REPROVA** (só como preenchimento)
- Texto secundário sobre Papel: degrau 62% (`#686867`) = **5,12** (AA); degrau 50% (`#848382`) = 3,47: só ícones/UI, nunca texto
- Gráficos: Cacto + Sol validados com `validate_palette.js` (CVD ΔE 11,9; lightness/chroma/contraste OK): substituem as
  séries antigas (#13948C/#C0603A) na Fase R5.

### 4.2 Tipografia (Google Fonts, OFL, via `next/font`; Fraunces e Manrope saem)
- **Títulos: Bricolage Grotesque** (variável: `wght` 200–800, `wdth` 75–100, `opsz` 12–96). Peso 700–800, tracking
  −0,03 a −0,045em, entrelinha 0,9–1,0. Para títulos gigantes pode usar `wdth` condensado.
- **Texto: Geist** (variável) 16–18px / 1,6.
- **Números, códigos de imóvel, preços em destaque e marcações técnicas: Geist Mono** (tabular).

Escala (clamp, mobile → desktop):
| Papel | Tamanho | Fonte |
|---|---|---|
| Display (hero, CTA final) | `clamp(3.5rem, 11vw, 11rem)` | Bricolage 800 |
| H1 | `clamp(3rem, 8vw, 7rem)` | Bricolage 800 |
| H2 (título de seção) | `clamp(2.25rem, 5.5vw, 5rem)` | Bricolage 700 |
| H3 | `clamp(1.5rem, 2.6vw, 2.25rem)` | Bricolage 700 |
| Corpo | 1rem–1.125rem | Geist 400 |
| Pequeno | 0,875rem | Geist 400/500 |
| Marcação (eyebrow, rótulos, "01 / 08") | 0,75rem, caixa alta, tracking +0,08em | Geist Mono 500 |
| Número grande (corretor, contadores) | `clamp(3rem, 7vw, 6rem)` | Geist Mono 600 |

### 4.3 Composição e movimento
- **Grid arquitetônico:** colunas de 12 com linhas de 1px em pontos-chave, marcações de régua, rótulos mono, cantos retos.
- **Seções alternando claro/escuro**, com numeração mono "01 / 08" (posição entre as seções numeradas visíveis; segue a
  ordem e a visibilidade definidas no admin).
- **Movimento:** `motion` (`m.*`) + CSS; hero com slideshow Ken Burns e corte suave; revelações on-scroll; zoom lento
  em fotos; marquee grande. Nada bloqueia o LCP; tudo desligado com `prefers-reduced-motion`. View Transitions mantidas.
- **Mobile-first real:** busca (incluindo a busca por frase), filtros e WhatsApp excelentes no celular.
- Tema do Prime e do Skeleton configurados com esses tokens para não parecer "padrão de biblioteca".

### 4.4 Home — como cada seção fica (ordem editável no admin; tom na ordem padrão)
| # | Seção | Tom | Composição |
|---|---|---|---|
| — | Barra "Painel de gestão" (só com `DEMO_MODE=true`) | Sol | faixa de ~36–40px acima do header, rola junto com a página |
| 1 | **Hero** | Tinta | tela cheia (100svh): slideshow dos destaques com Ken Burns, título Display, console de busca (frase + filtros) em bloco sólido Sol, contador mono "01/05" dos slides |
| 2 | **Marquee** | Sol | faixa com tipografia enorme (palavras cheias e em contorno alternadas), movimento lento |
| 3 | **Destaques** | Papel | bento assimétrico (1 grande + 3 de proporções diferentes), fotos full-bleed, hover: zoom lento + overlay de cor + dados (preço mono) |
| 4 | **Tipos** | Tinta | lista tipográfica enorme com contagem mono; hover preenche a linha de Sol |
| 5 | **Bairros** | Papel | lista tipográfica gigante com foto no hover; a "constelação" fica, redesenhada como planta técnica (fios finos, rótulos mono) |
| 6 | **Oportunidades** | Tinta | carrossel com selo de desconto (Ipê/Sol, mono), cantos retos |
| 7 | **Corretor** | Papel | retrato grande recortado, números gigantes em mono com contadores, citação, CRECI em mono |
| 8 | **Como funciona** | Tinta | 4 passos com numerais mono gigantes e fios verticais de 1px |
| 9 | **Anuncie (captação)** | Sol | bloco de cor cheia, texto Tinta, botões Tinta |
| 10 | **FAQ** | Papel | acordeão com índice mono e perguntas em corpo grande |
| 11 | **CTA final** | Tinta | foto full-bleed, título Display, botão Sol; rodapé Tinta com wordmark gigante |

Demais telas: **catálogo** (barra de filtros fixa, contagens em mono, cards de proporções variadas na lista/grade),
**detalhe** (capa grande full-bleed, galeria cinematográfica, card de preço Sol/Tinta com número mono),
**admin** (sidebar Tinta, área de trabalho Papel, acento Sol, gráficos Cacto + Sol).

### 4.5 Novidades da camada demo (`DEMO_MODE=true`)
- Barra "Painel de gestão" acima do header no site público (link para `/admin/login`). Com `DEMO_MODE` ausente/false
  não renderiza nada.
- `/admin/login` mostra o card "Acesso de demonstração" (e-mail e senha com "Copiar" e "Preencher automaticamente")
  e o painel mostra um aviso discreto. As credenciais vão ao cliente SOMENTE com `DEMO_MODE=true`.

## 5. Arquitetura de dados — MOCK agora, Supabase depois
Telas NUNCA acessam mocks diretamente; tudo via repositórios com interface.
- `src/lib/data/types.ts` — tipos de domínio.
- `src/lib/data/repositories/*.ts` — interfaces (PropertyRepository, SettingsRepository, LeadRepository, CaptureRepository, AuthService).
- `src/lib/data/mock/` — seed em `seed.ts`; persistência em `.data/db.json` (só servidor, `server-only`), criado a partir do seed se não existir;
  uploads em `.data/uploads/` servidos por `/api/media/[id]`; `.data/` no .gitignore; `npm run db:reset` (Node puro).
- `src/lib/data/index.ts` — exporta repositórios conforme `DATA_PROVIDER=mock|supabase`. `src/lib/data/supabase/` só com stubs + README (tabelas, buckets, RLS).
- Escritas via Server Actions com zod; `revalidatePath` após mutações.

Tipos:
- SiteSettings: siteName, tagline, logo, favicon, theme {primary, accent, background}, broker {name, photo, creci, bio, quote, yearsOfExperience},
  contacts {whatsapp, phone, email, instagram}, serviceHours, serviceRegion, cities[], homeSections (textos, ordem, visibilidade),
  seo {title, description, ogImage}, privacyPolicy (rich text).
- Property: id, slug, code, title, description, purpose ("venda"|"aluguel"), type (casa, apartamento, terreno, comercial, chácara, rural),
  status (disponível, reservado, vendido, alugado), featured, price, previousPrice?, condoFee?, iptu?, city, neighborhood,
  addressPrivate (nunca exibido), bedrooms, suites, bathrooms, parking, areaBuilt, areaLand, amenities[], media[] (ordem e capa),
  createdAt, updatedAt, published.
- Lead: nome, contato, mensagem, origem (página/imóvel), status (novo, em atendimento, concluído), notas.
- CaptureProposal: dados do proprietário, dados do imóvel, fotos (até 6), consentimentos, status, notas.
- Testimonial: nome, texto, visível. No seed: todos marcados como EXEMPLO e visible=false.

Seed: 12 imóveis fictícios variados (venda/aluguel; casas, aptos, terrenos, comerciais, chácara; alguns destaque,
alguns com preço reduzido, 1 vendido) em "Caruaru e região — PE". Corretor FICTÍCIO ("Lucas Ferraz", CRECI-PE 00000).
Fotos Unsplash via next/image (remotePatterns).

## 6. Autenticação mock (/admin)
- `.env.local`: ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET (+ `.env.example`).
- /admin/login com formulário PrimeReact → JWT (jose) em cookie httpOnly, secure em produção, sameSite=lax.
- Proteção de /admin/** (exceto /admin/login) com redirect para login. Logout limpa o cookie.
- AuthService com interface igual à futura do Supabase Auth (signIn, signOut, getSession).

## 7. Rotas públicas
Layout: header que fica sólido ao rolar, menu mobile em drawer, botão flutuante de WhatsApp, footer completo
(CRECI, contatos, horário, navegação, privacidade).

/ (Home) — seções editáveis (texto, visibilidade, ordem):
1. Hero editorial: título serifado com animação de texto, subtítulo e console de busca (abas Todas/Comprar/Alugar;
   tipo, cidade, bairro dependente; slider de preço de duas pontas com limites dos publicados; contador ao vivo;
   botão Buscar → /imoveis com query string). Fundo: foto com máscara/parallax leve ou slideshow dos destaques.
2. Marquee com cidades, bairros e tipos.
3. Destaques em bento grid (1 grande + menores de tamanhos diferentes); hover troca foto e revela detalhes;
   selos Destaque / Preço reduzido / Vendido.
4. Explorar por tipo: faixa horizontal com ícone, nome, contagem, link filtrado.
5. Explorar por bairro: lista tipográfica grande, foto flutuante no hover (carrossel no mobile).
6. Oportunidades: carrossel de preço reduzido com "de/por" e % de desconto.
7. Quem é o corretor: foto recortada, bio, frase, CRECI, números animados (do admin ou calculados).
8. Como funciona: 4 etapas com scroll sticky.
9. Anuncie seu imóvel: seção dividida com benefícios e CTA.
10. FAQ: Accordion editável.
11. CTA final: "Vamos encontrar o imóvel ideal?" com WhatsApp, telefone e horário.

/imoveis — filtros (sidebar desktop, drawer mobile): busca livre, finalidade, tipo, cidade, bairro, quartos mínimos,
faixa de preço, faixa de área, ordenação (recentes, menor/maior preço, maior área). Sincronizados com a URL, com
contagem por opção. Grade/lista; chips de filtros ativos + "limpar tudo"; paginação. Estado vazio com CTA
"Não encontrou? Me conte o que procura" (WhatsApp). Vendido/alugado com selo e CTA "Quero opções semelhantes".

/imoveis/[slug] — galeria (capa + miniaturas + lightbox em tela cheia, contador); título, código, bairro/cidade, selos;
card de preço sticky (desktop) e barra fixa inferior (mobile): preço (de/por), condomínio, IPTU, "Tenho interesse"
(WhatsApp com código, título e URL), ligar, e-mail, compartilhar (Web Share API com fallback copiar link);
características com ícones, diferenciais, descrição; localização SÓ bairro/cidade; relacionados; JSON-LD (RealEstateListing/Offer).

/sobre — filosofia, serviços (compra/venda, locação, visitas, orientação na negociação), região, institucional (CRECI), CTA.

/anuncie — processo em 4 passos; formulário: responsável; imóvel (tipo, cidade, bairro, endereço opcional e privado,
áreas, cômodos, valor ou "a combinar", descrição); até 6 fotos (JPG/PNG/WEBP/AVIF, até 8 MB) com preview;
2 consentimentos obrigatórios; honeypot; rate limit por IP no mock; tela de sucesso animada.

/contato — cards de canais (WhatsApp, telefone, e-mail, Instagram), horário e região, formulário com consentimento → Lead.

/privacidade — política LGPD editável (texto inicial: dados coletados, finalidade, base legal, armazenamento, direitos, contato).

not-found e error com o visual do site.

## 8. Painel Admin (/admin) — UM corretor
Sidebar recolhível (Phosphor), topbar com "Ver site" e logout, responsivo. Componentes PrimeReact v11 com o mesmo tema.
1. Dashboard: KPIs (publicados, destaque, vendidos/alugados, leads novos, captações novas), últimos leads e captações, atalhos.
2. /admin/imoveis: DataTable com busca, filtros, ordenação, miniatura, status, ações (editar, duplicar, publicar/despublicar,
   destacar, marcar vendido, excluir com confirmação).
3. /admin/imoveis/novo e /admin/imoveis/[id]: abas Básico, Valores, Características, Localização, Fotos, SEO; slug automático
   (editável); código; upload múltiplo com reordenação por arrastar e capa; preview do card ao lado; zod + toasts.
4. /admin/site: abas Identidade (nome, logo, favicon, cores com preview ao vivo), Corretor, Contatos e atendimento,
   Home (textos, visibilidade, ordem por arrastar), FAQ (CRUD), Depoimentos (CRUD, visível), SEO, Política de privacidade.
   Salvar reflete imediatamente no site público.
5. /admin/mensagens: leads com status, notas, "Responder no WhatsApp", filtro por status.
6. /admin/captacoes: propostas com fotos, detalhes (inclui endereço privado), status, notas, "Converter em imóvel" (rascunho preenchido).

## 9. Qualidade, SEO e performance
- Server Components por padrão; "use client" só onde há interação.
- next/image em tudo (sizes corretos, priority só no LCP), next/font.
- Animações lazy e desligadas com prefers-reduced-motion.
- generateMetadata por página, sitemap.ts e robots.ts dinâmicos (imóveis publicados, excluem /admin), OG image dinâmica por imóvel,
  JSON-LD RealEstateAgent na home.
- A11y: semântica, foco visível, teclado, labels, contraste AA, "pular para o conteúdo".
- Meta Lighthouse > 90 (Perf, A11y, Boas Práticas, SEO) no mobile.
- pt-BR (Intl BRL, datas); toda a interface em português.
- Links de WhatsApp por um helper único.
- Endereço privado nunca enviado ao cliente nas rotas públicas (projeção no repositório).

## 10. Estrutura de pastas sugerida
src/app/(public)/{layout,page, imoveis, imoveis/[slug], sobre, anuncie, contato, privacidade}
src/app/admin/{login, (panel)/{layout, page, imoveis, site, mensagens, captacoes}}
src/app/api/media/[id]/route.ts; sitemap.ts, robots.ts, not-found.tsx, error.tsx
src/components/{ui, fx, public, admin, property}
src/lib/{data, auth, validation, utils}
src/styles/ (tokens e tema)

## 11. Fases (ao fim de cada: lint + build, resumo curto, PARAR e aguardar "Siga para a próxima fase")
- Fase 0 — Planejamento (docs, CLAUDE.md, plano de componentes Escape the Slop). Sem código de telas.
- Fase 1 — Fundação: projeto Next, Tailwind, PrimeReact v11 + tema, fontes, tokens, utilitários, tipos, camada mock com seed/db.json, db:reset.
- Fase 2 — Layout público + Home completa.
- Fase 3 — Catálogo + Detalhe do imóvel.
- Fase 4 — Sobre, Anuncie, Contato, Privacidade, 404 e SEO (sitemap, robots, OG, JSON-LD).
- Fase 5 — Auth mock + layout do Admin + Dashboard.
- Fase 6 — CRUD de imóveis com upload de fotos.
- Fase 7 — Configurações do site, FAQ, depoimentos, mensagens, captações e conversão em imóvel.
- Fase 8 — Polimento (responsividade, animações, a11y, performance/Lighthouse, vazios, Skeleton, erros) + README.

### 11.1 Redesign visual (substitui a direção visual anterior; fases próprias, mesma regra de parar ao fim de cada uma)
Pacotes extras já entregues depois da Fase 8: Supabase, Skeleton UI, transições (View Transitions), vitrine, conversão e painel.
- Fase R0 — Documentação: §4 e "Direção visual" do CLAUDE.md reescritas; plano visual (paleta com contrastes, escala tipográfica, home).
- Fase R1 — Fundação visual: tokens (theme.css, globals.css, skeleton-theme.css), fontes, pass-through da Prime (brand-pt.ts), cores
  padrão do tema no seed e no admin, mantendo os tokens editáveis no /admin/site. Exige `npm run db:reset` (apaga edições).
- Fase R2 — Barra "Painel de gestão" + login demo + `DEMO_MODE` (env, preflight, README).
- Fase R3 — Layout público (barra demo, header, menu mobile, footer, FAB) + Home completa redesenhada.
- Fase R4 — Catálogo, detalhe do imóvel, favoritos, Sobre, Anuncie, Contato, Privacidade, 404 e erro.
- Fase R5 — Painel /admin com o novo visual (sidebar, topbar, tabelas, formulários, kanban, paleta de comandos, gráficos Cacto + Sol).
- Fase R6 — Polimento: responsividade (360/390/768/1280, sem overflow), animações, a11y, Lighthouse mobile ≥ 90 nas 4 categorias
  (medir 5 rodadas), README e CLAUDE.md atualizados.

## 12. Regras gerais
- Não inventar APIs: consultar a doc oficial.
- Código limpo, componentes pequenos, sem `any`, nomes em inglês no código, interface em português.
- Nenhuma dependência fora das listadas sem justificar no resumo da fase.
- Nada de depoimentos, números ou selos falsos como reais: exemplo fica marcado como exemplo.
