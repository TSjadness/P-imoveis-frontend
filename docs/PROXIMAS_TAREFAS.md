# PRÓXIMAS TAREFAS — repaginação estratégica (pedido pós-R4)

> Documento de continuidade. Atualize ao fim de cada etapa. Contexto: redesign R0–R4 entregue (ver `CLAUDE.md`, "Direção visual").
> Regra de ouro mantida: só a camada visual; nada de lógica, dados, Server Actions, zod, auth, rate limit (login 8/15 min), SEO, parser de frase, favoritos, simulador, agendamento, kanban, paleta de comandos, autosave.

## Aprovado — NÃO mexer
Home: hero (textos, fundo, tipografia — só o console de busca muda), seção 5 "Atendimento de quem é daqui" (corretor), seções 6, 7 e 8 (como funciona, captação, FAQ), CTA final, rodapé. Página Sobre inteira. Dashboard do admin.

## Etapas
| # | Etapa | Estado |
|---|---|---|
| A1 | Home 1.1 — console de busca do hero (campo "Descreva o que procura", faixa de valor, selects, interações) | **concluída** |
| A2 | Home 1.2 — seção Explorar/Tipos: componentes menores, grade compacta | **concluída** |
| A3 | Home 1.3 — bairros: manter título + mapa interativo; trocar a lista tipográfica por carrossel/cards com troca suave de imagens | **concluída** |
| A4 | Home 1.4 — oportunidades (preços revisados): cards, setas, transições, mobile | **concluída** |
| B  | Botão flutuante WhatsApp ("Fale comigo"): mais discreto, hover, responsivo | **concluída** |
| C  | Filtros laterais do catálogo (/imoveis, comprar, alugar): card refinado, seleção moderna, drawer mobile | **concluída** |
| D  | /anuncie: formulário em 4 passos repaginado (campos, validação, feedback, transições) | **concluída** |
| E1 | Admin: sidebar recolher/expandir (já existe preferência) + tema Light/Dark persistente | pendente (junto da R5) |
| E2 | Admin: Mensagens (inbox) | pendente |
| E3 | Admin: Configurações do site (/admin/site) | pendente |
| E4 | Admin: formulário de imóveis (dinâmica, seleção, espaçamento, transições) | pendente |

## Rodada 2 (pedido posterior) — CONCLUÍDA, exceto o que está em "Pendentes"
| Item | Estado |
|---|---|
| 1.1 Catálogo (comprar/alugar/todos): filtros refeitos — sem coluna lateral; barra com busca + finalidade + tipo em etiquetas + botão "Mais filtros" (gaveta com cidade, bairro, quartos, preço, área) | concluída |
| 1.2 Contato: WhatsApp em bloco Sol, canais em tiles, horário/região em quadro, formulário em cartão | concluída |
| 2 Login: seção "Acesso demo" abaixo de "Entrar no painel" + "Acessar demonstração" (preenche e autentica); conta EXCLUSIVA DEMO_EMAIL/DEMO_PASSWORD | concluída |
| 3.1 Admin Imóveis: abas Todos/Publicados/Rascunhos/Destaque, busca, selects, tabela (desktop) e cartões (celular) | concluída |
| 3.2 Paginação padrão 10 itens: `components/ui/app-pagination.tsx` (`PAGE_SIZE=10`); usada no catálogo (DEFAULT_PAGE_SIZE=10), imóveis, mensagens e captações | concluída |
| 3.3 Mensagens e 3.4 Captações: `InboxToolbar` (busca + status em etiquetas + Lista/Quadro), itens com avatar, detalhe com barra Sol, paginação | concluída |
| 3.5 Configurações do site: `AppTabs variant="rail"` (coluna lateral com ícone e descrição no desktop; abas rolando no celular) | concluída |
| E1 Admin: sidebar recolhível (já existia) + **tema Light/Dark** (botão sol/lua na barra superior, salvo em localStorage `admin:theme`, aplicado por script antes da pintura; atributo `data-admin-theme="dark"` no `<body>`; tokens redeclarados em `styles/theme.css`; menu lateral sempre Tinta via `.tokens-light`; texto sobre Sol/Ipê/Cacto continua Tinta) | concluída |
| E4 Formulário de imóveis: finalidade em barra, tipo/status em etiquetas, abas com barra Sol, cartão lateral com topo Sol, botões Sol/Tinta, sugestões de diferenciais com hover Sol | concluída (estilo; lógica intacta) |

Notas da rodada 2:
- Conta demo: `lib/demo.ts` (`demoCredentials`: DEMO_EMAIL/DEMO_PASSWORD, padrões demo@corretor.demo / demo-acesso-2026, só com DEMO_MODE=true) e `lib/data/env-auth-service.ts` (aceita a conta demo só com DEMO_MODE=true; sessão "Visitante (demonstração)"). A conta demo tem as MESMAS permissões do painel (não é somente leitura): é conta separada, não as credenciais reais. DEMO_MODE é lido no build.
- `.env.local` recebeu DEMO_MODE=true + DEMO_EMAIL/DEMO_PASSWORD (precisa reiniciar o dev e rodar novo build).
- Desempenho: o catálogo caiu para 76–81 quando a 1ª foto saiu da dobra no celular (o LCP virou um texto). Corrigido compactando o topo no mobile (foto a ~760 px de 823): volta a 89–92. Regra: manter a 1ª foto do catálogo dentro da dobra em 412×823.
- Contato: `<dl>` precisa de `<dt>/<dd>` em todo filho (axe `definition-list`).

## Rodada 3 — arredondamento (CONCLUÍDA)
- Escala de raios em `styles/theme.css` (6/8/10/12) + regras base em `globals.css`; bordas de cartão suavizadas (`border-ink/25`, campos `surface-400`); fotos/cartões/bento/bairros/oportunidades/retratos com `rounded-xl`; `ChoiceGroup joined` com `overflow-hidden`.
- Lighthouse mobile pós-rodada: Home 97–98, Anuncie/Contato 99, detalhe 93, favoritos 100 (SEO 66 esperado), privacidade 100, catálogo 86–93 (mediana ~89; oscila).

## Decisões técnicas
- Ordem: A–D (site público) primeiro, depois E (admin) fundindo com a R5 do plano (gráficos do dashboard NÃO mudam: aprovados).
- Tema escuro do admin: tokens por `[data-admin-theme="dark"]` no contêiner do painel (não usar `.dark` global: o site público é só claro). Persistir em localStorage + cookie para evitar flash.
- Bibliotecas: só as já adotadas (Tailwind v4, PrimeReact 10 unstyled/pass-through, Skeleton UI, motion `m.*`, Phosphor, componentes copiados de `components/fx/`). Licença permissiva obrigatória.

## Arquivos criados/modificados (etapas A–D)
- A1: `home/search-console.tsx` (painel Tinta integrado ao banner: abas sublinhadas, campo grande com linha, chips Ipê, selects e faixa de valor inline, botão Sol), `forms/field-select.tsx` e `ui/range-slider.tsx` (prop `tone="dark"`), `home/hero-section.tsx` (largura).
- A2: `home/types-section.tsx` (grade compacta 2/3/6 colunas, ícones Phosphor, bloco vira Sol no hover).
- A3: `home/neighborhoods-list.tsx` (galeria "sanfona" horizontal: faixa em foco expande, foto em P&B vira cor; sincronizada com o mapa; celular = carrossel de cards). Título e mapa (`neighborhoods-explorer/map`) intactos.
- A4: `home/opportunities-carousel.tsx` (rolagem nativa com scroll-snap, setas quadradas, contador "01 / 05", barra de progresso, setas do teclado) e card em `home/opportunities-section.tsx` (preço mono, "Economia de R$ …" em Ipê). Saiu a Carousel da Prime nessa seção (continua usada em outros lugares? conferir antes de remover pt).
- B: `public/whatsapp-fab.tsx` (disco Tinta, ícone Cacto, aparece após 320 px de rolagem, vira pílula Cacto "Fale comigo" no hover/foco).
- C: `catalog/catalog-filters.tsx` (cartão com cabeçalho Tinta + contador de filtros ativos + "Limpar", grupos com fios, `variant="card"|"bare"`), `forms/choice-group.tsx` (layouts novos `joined` e `chips`), `catalog-toolbar.tsx` (gaveta usa `bare`). Mesmo componente atende /imoveis, comprar e alugar.
- D: `public/capture/capture-form.tsx` (cartão; cabeçalho Tinta com "01 / 04" e barra de progresso; campos empilhados; escolhas em blocos; interruptor "A combinar"; botões Sol), `forms/form-field.tsx` (foco com barra Sol, erro com fundo suave e alerta animado; vale para Contato e admin), `forms/consent-checkbox.tsx`, `capture/photo-picker.tsx`.

## Problemas conhecidos
- Dev-only: `new Date()` "unstable value" em `/admin/imoveis/[id]` (pré-existente, ver CLAUDE.md).
- Supabase nunca testado com projeto real.

## Resultado dos testes (etapas A–D)
- lint e build limpos; sem overflow em 360/390/768/1280 (Home e páginas públicas); `conv.mjs` (simulador, agendamento, favoritos, Anuncie 4 passos, rascunho) sem falhas e sem erros de console.
- Lighthouse mobile: Home 98, catálogo 90–92, Anuncie 99; acessibilidade/boas práticas/SEO 100.
- Pendente: conferir visualmente tablet (768) das novas seções; teste manual de teclado na sanfona de bairros e no carrossel.

## Testes
- Rotina: `npm run lint`, `npm run build`, `next start -p 3123`, Playwright (overflow 360/390/768/1280, `conv.mjs`), Lighthouse mobile ≥ 90 (várias rodadas). Scripts ficam no scratchpad da sessão.
- Rodada 2: lint/build limpos; sem overflow em 360/390/768/1280 (público) e 1280 (admin); login demo entra no painel; conv.mjs sem falhas; Lighthouse mobile: Home 98, Anuncie 99, Sobre 100, Contato 100, catálogo 89–92; a11y 100.
- Tema escuro: alterna, persiste após recarregar e some ao sair do painel; sem erros de console; sem overflow de página em 390/768/1280 nas telas do admin.
- Pendentes: conferir a olho o admin escuro em Captações/Kanban/Configurações; o `InputSwitch`/`InputNumber` da Prime ainda usam o visual padrão do preset (arredondado); teclado nas novas listas.
