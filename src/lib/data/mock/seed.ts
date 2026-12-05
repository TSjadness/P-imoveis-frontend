/**
 * Dados iniciais do mock. TUDO aqui é fictício:
 * - o corretor "Lucas Ferraz" e o CRECI-PE 00000 são placeholders;
 * - contatos usam números/domínios de exemplo;
 * - depoimentos são marcados como EXEMPLO e ficam ocultos (visible=false);
 * - leads e captações de exemplo têm "(Exemplo)" no nome.
 *
 * Este arquivo também é executado pelo `npm run db:reset` com o Node puro (type stripping),
 * então use apenas `import type` e sintaxe TypeScript apagável (sem enum/namespace).
 */
import type {
  CaptureProposal,
  Lead,
  MediaItem,
  Property,
  SiteSettings,
  StoredMedia,
  Testimonial,
} from "../types";

export interface MockDatabase {
  version: number;
  settings: SiteSettings;
  testimonials: Testimonial[];
  properties: Property[];
  leads: Lead[];
  captures: CaptureProposal[];
  media: StoredMedia[];
}

export const DB_VERSION = 1;

const SEED_DATE = "2026-11-20T12:00:00.000Z";

function unsplash(photoId: string, alt: string, index: number): MediaItem {
  return {
    id: `unsplash-${photoId}-${index}`,
    url: `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1600&q=80`,
    alt,
    width: 1600,
    height: 1067,
  };
}

function gallery(title: string, photoIds: string[]): MediaItem[] {
  return photoIds.map((id, i) => unsplash(id, i === 0 ? title : `${title} — foto ${i + 1}`, i));
}

function daysAgo(days: number): string {
  const base = new Date(SEED_DATE).getTime();
  return new Date(base - days * 86_400_000).toISOString();
}

// ---------------------------------------------------------------- imóveis

type SeedProperty = Omit<Property, "id" | "code" | "createdAt" | "updatedAt" | "seo" | "published"> & {
  ageDays: number;
};

const seedProperties: SeedProperty[] = [
  {
    slug: "casa-terrea-com-quintal-no-universitario",
    title: "Casa térrea com quintal amplo no Universitário",
    description:
      "Casa térrea em rua tranquila, a poucos minutos das faculdades e do comércio do bairro. Sala em dois ambientes integrada à cozinha, três quartos (um suíte) e um quintal generoso com área de serviço coberta e espaço para horta.\n\nA ventilação cruzada mantém a casa fresca durante a tarde, e o terreno permite ampliar a área construída no futuro.",
    purpose: "venda",
    type: "casa",
    status: "disponivel",
    featured: true,
    price: 480_000,
    city: "Caruaru",
    neighborhood: "Universitário",
    addressPrivate: "Rua Exemplo das Acácias, 120 — Universitário, Caruaru/PE",
    bedrooms: 3,
    suites: 1,
    bathrooms: 2,
    parking: 2,
    areaBuilt: 160,
    areaLand: 250,
    amenities: ["Quintal", "Área de serviço coberta", "Ventilação cruzada", "Armários na cozinha", "Portão eletrônico"],
    media: gallery("Fachada da casa térrea no Universitário", [
      "1568605114967-8130f3a36994",
      "1600210492486-724fe5c67fb0",
      "1484154218962-a197022b5858",
      "1505693416388-ac5ce068fe85",
    ]),
    ageDays: 6,
  },
  {
    slug: "apartamento-com-varanda-gourmet-mauricio-de-nassau",
    title: "Apartamento com varanda gourmet no Maurício de Nassau",
    description:
      "Apartamento em andar alto, nascente, com varanda gourmet voltada para o poente da cidade. Três quartos, sendo uma suíte, sala ampla e cozinha planejada.\n\nO condomínio tem piscina, academia, salão de festas e portaria 24 horas. Fica perto de supermercados, escolas e da avenida principal do bairro.",
    purpose: "venda",
    type: "apartamento",
    status: "disponivel",
    featured: true,
    price: 520_000,
    previousPrice: 560_000,
    condoFee: 450,
    iptu: 1_100,
    city: "Caruaru",
    neighborhood: "Maurício de Nassau",
    addressPrivate: "Av. Exemplo Central, 900, apto 1202 — Maurício de Nassau, Caruaru/PE",
    bedrooms: 3,
    suites: 1,
    bathrooms: 2,
    parking: 2,
    areaBuilt: 98,
    areaLand: 0,
    amenities: ["Varanda gourmet", "Piscina", "Academia", "Salão de festas", "Portaria 24h", "Elevador", "Nascente"],
    media: gallery("Sala do apartamento no Maurício de Nassau", [
      "1502672260266-1c1ef2d93688",
      "1522708323590-d24dbb6b0267",
      "1556909114-f6e7ad7d3136",
      "1586023492125-27b2c045efd7",
    ]),
    ageDays: 12,
  },
  {
    slug: "casa-em-condominio-fechado-indianopolis",
    title: "Casa em condomínio fechado com piscina privativa",
    description:
      "Casa de alto padrão em condomínio fechado, com projeto contemporâneo, pé-direito duplo na sala e grandes aberturas para a área de lazer. Quatro quartos, sendo três suítes, escritório e piscina privativa.\n\nO condomínio oferece segurança, áreas verdes e quadra. Ideal para quem procura espaço e privacidade sem abrir mão da proximidade com o centro.",
    purpose: "venda",
    type: "casa",
    status: "disponivel",
    featured: true,
    price: 1_150_000,
    condoFee: 600,
    iptu: 2_800,
    city: "Caruaru",
    neighborhood: "Indianópolis",
    addressPrivate: "Condomínio Exemplo Residencial, casa 14 — Indianópolis, Caruaru/PE",
    bedrooms: 4,
    suites: 3,
    bathrooms: 4,
    parking: 3,
    areaBuilt: 280,
    areaLand: 400,
    amenities: ["Piscina privativa", "Pé-direito duplo", "Escritório", "Condomínio fechado", "Área gourmet", "Energia solar"],
    media: gallery("Casa em condomínio fechado com piscina", [
      "1600596542815-ffad4c1539a9",
      "1600607687939-ce8a6c25118c",
      "1600566753190-17f0baa2a6c3",
      "1600047509807-ba8f99d2cdde",
      "1512917774080-9991f1c4c750",
    ]),
    ageDays: 3,
  },
  {
    slug: "apartamento-compacto-para-alugar-petropolis",
    title: "Apartamento compacto e bem localizado em Petrópolis",
    description:
      "Apartamento de dois quartos, prático e bem iluminado, a poucos passos de padarias, farmácias e pontos de ônibus. Cozinha americana e área de serviço separada.\n\nCondomínio pequeno e silencioso, com vaga coberta.",
    purpose: "aluguel",
    type: "apartamento",
    status: "disponivel",
    featured: false,
    price: 1_600,
    condoFee: 280,
    iptu: 420,
    city: "Caruaru",
    neighborhood: "Petrópolis",
    addressPrivate: "Rua Exemplo do Sol, 45, apto 201 — Petrópolis, Caruaru/PE",
    bedrooms: 2,
    suites: 0,
    bathrooms: 1,
    parking: 1,
    areaBuilt: 58,
    areaLand: 0,
    amenities: ["Cozinha americana", "Vaga coberta", "Perto de transporte"],
    media: gallery("Sala do apartamento em Petrópolis", [
      "1560448204-e02f11c3d0e2",
      "1493809842364-78817add7ffb",
      "1560185007-cde436f6a4d0",
    ]),
    ageDays: 9,
  },
  {
    slug: "sala-comercial-no-centro",
    title: "Sala comercial no Centro, pronta para uso",
    description:
      "Sala comercial em edifício com recepção e elevador, no coração do Centro. Piso em porcelanato, banheiro privativo e ponto de ar-condicionado.\n\nBoa opção para consultórios, escritórios de advocacia ou contabilidade.",
    purpose: "aluguel",
    type: "comercial",
    status: "reservado",
    featured: false,
    price: 1_900,
    condoFee: 320,
    iptu: 600,
    city: "Caruaru",
    neighborhood: "Centro",
    addressPrivate: "Rua Exemplo do Comércio, 300, sala 507 — Centro, Caruaru/PE",
    bedrooms: 0,
    suites: 0,
    bathrooms: 1,
    parking: 0,
    areaBuilt: 42,
    areaLand: 0,
    amenities: ["Elevador", "Recepção", "Banheiro privativo", "Ponto de ar-condicionado"],
    media: gallery("Sala comercial no Centro", ["1497366216548-37526070297c", "1497366811353-6870744d04b2"]),
    ageDays: 20,
  },
  {
    slug: "ponto-comercial-em-santa-cruz-do-capibaribe",
    title: "Ponto comercial com estacionamento em Santa Cruz do Capibaribe",
    description:
      "Imóvel comercial de esquina com vitrine ampla, salão livre, mezanino para estoque e estacionamento para clientes. Fica em área de grande circulação, perto do polo de confecções.\n\nO preço foi revisto recentemente pelo proprietário.",
    purpose: "venda",
    type: "comercial",
    status: "disponivel",
    featured: false,
    price: 890_000,
    previousPrice: 950_000,
    iptu: 3_200,
    city: "Santa Cruz do Capibaribe",
    neighborhood: "Centro",
    addressPrivate: "Av. Exemplo das Confecções, 1500 — Centro, Santa Cruz do Capibaribe/PE",
    bedrooms: 0,
    suites: 0,
    bathrooms: 2,
    parking: 4,
    areaBuilt: 320,
    areaLand: 450,
    amenities: ["Esquina", "Vitrine", "Mezanino", "Estacionamento", "Carga e descarga"],
    media: gallery("Ponto comercial em Santa Cruz do Capibaribe", [
      "1441986300917-64674bd600d8",
      "1497366811353-6870744d04b2",
    ]),
    ageDays: 30,
  },
  {
    slug: "terreno-plano-em-nova-caruaru",
    title: "Terreno plano em rua calçada, Nova Caruaru",
    description:
      "Terreno plano, murado e com documentação em dia, em loteamento com ruas calçadas, água e energia. Medidas 12 x 30 m.\n\nÓtimo para construir a casa própria ou investir.",
    purpose: "venda",
    type: "terreno",
    status: "disponivel",
    featured: false,
    price: 145_000,
    city: "Caruaru",
    neighborhood: "Nova Caruaru",
    addressPrivate: "Rua Exemplo Projetada 7, lote 18 — Nova Caruaru, Caruaru/PE",
    bedrooms: 0,
    suites: 0,
    bathrooms: 0,
    parking: 0,
    areaBuilt: 0,
    areaLand: 360,
    amenities: ["Plano", "Murado", "Rua calçada", "Água e energia"],
    media: gallery("Terreno em Nova Caruaru", ["1500076656116-558758c991c1", "1500382017468-9049fed747ef"]),
    ageDays: 15,
  },
  {
    slug: "chacara-com-vista-para-a-serra-em-gravata",
    title: "Chácara com vista para a serra em Gravatá",
    description:
      "Chácara de meio hectare no clima ameno de Gravatá, com casa avarandada, lareira, pomar formado e piscina. Acesso por estrada em bom estado, a 10 minutos do centro.\n\nPerfeita para fins de semana em família ou para morar com mais qualidade de vida.",
    purpose: "venda",
    type: "chacara",
    status: "disponivel",
    featured: true,
    price: 690_000,
    city: "Gravatá",
    neighborhood: "Zona Rural",
    addressPrivate: "Estrada Exemplo da Serra, km 4 — Zona Rural, Gravatá/PE",
    bedrooms: 3,
    suites: 1,
    bathrooms: 2,
    parking: 4,
    areaBuilt: 180,
    areaLand: 5_000,
    amenities: ["Lareira", "Pomar", "Piscina", "Varanda", "Clima de serra", "Poço artesiano"],
    media: gallery("Chácara em Gravatá", [
      "1518780664697-55e3ad937233",
      "1449844908441-8829872d2607",
      "1416331108676-a22ccb276e35",
      "1464146072230-91cabc968266",
    ]),
    ageDays: 2,
  },
  {
    slug: "casa-para-alugar-no-prado-gravata",
    title: "Casa mobiliada para alugar no Prado, em Gravatá",
    description:
      "Casa mobiliada em rua arborizada, com três quartos (duas suítes), jardim e churrasqueira. Pronta para morar, com móveis planejados e eletrodomésticos.",
    purpose: "aluguel",
    type: "casa",
    status: "disponivel",
    featured: false,
    price: 3_500,
    iptu: 900,
    city: "Gravatá",
    neighborhood: "Prado",
    addressPrivate: "Rua Exemplo das Hortênsias, 32 — Prado, Gravatá/PE",
    bedrooms: 3,
    suites: 2,
    bathrooms: 3,
    parking: 2,
    areaBuilt: 150,
    areaLand: 300,
    amenities: ["Mobiliada", "Jardim", "Churrasqueira", "Móveis planejados"],
    media: gallery("Casa mobiliada no Prado, Gravatá", [
      "1570129477492-45c003edd2be",
      "1600573472550-8090b5e0745e",
      "1554995207-c18c203602cb",
    ]),
    ageDays: 18,
  },
  {
    slug: "casa-geminada-no-kennedy",
    title: "Casa geminada reformada no Kennedy",
    description:
      "Casa geminada recém-reformada, com dois quartos, sala, cozinha e quintal. Rua residencial próxima a escolas e ao comércio do bairro.",
    purpose: "venda",
    type: "casa",
    status: "vendido",
    featured: true,
    price: 260_000,
    city: "Caruaru",
    neighborhood: "Kennedy",
    addressPrivate: "Rua Exemplo da Paz, 88 — Kennedy, Caruaru/PE",
    bedrooms: 2,
    suites: 0,
    bathrooms: 1,
    parking: 1,
    areaBuilt: 90,
    areaLand: 160,
    amenities: ["Reformada", "Quintal", "Rua residencial"],
    media: gallery("Casa geminada no Kennedy", ["1480074568708-e7b720bb3f09", "1501183638710-841dd1904471"]),
    ageDays: 45,
  },
  {
    slug: "apartamento-tres-quartos-na-boa-vista",
    title: "Apartamento de três quartos na Boa Vista",
    description:
      "Apartamento espaçoso, com sala para dois ambientes, três quartos (um suíte) e varanda. Prédio com elevador e área de lazer.\n\nO valor do aluguel foi reduzido para locação imediata.",
    purpose: "aluguel",
    type: "apartamento",
    status: "disponivel",
    featured: false,
    price: 2_100,
    previousPrice: 2_400,
    condoFee: 380,
    iptu: 700,
    city: "Caruaru",
    neighborhood: "Boa Vista",
    addressPrivate: "Rua Exemplo do Bosque, 210, apto 403 — Boa Vista, Caruaru/PE",
    bedrooms: 3,
    suites: 1,
    bathrooms: 2,
    parking: 1,
    areaBuilt: 85,
    areaLand: 0,
    amenities: ["Varanda", "Elevador", "Área de lazer", "Armários planejados"],
    media: gallery("Apartamento na Boa Vista", [
      "1522708323590-d24dbb6b0267",
      "1505693416388-ac5ce068fe85",
      "1484154218962-a197022b5858",
    ]),
    ageDays: 7,
  },
  {
    slug: "sitio-produtivo-em-bezerros",
    title: "Sítio produtivo com casa sede em Bezerros",
    description:
      "Sítio de três hectares com casa sede simples, curral, açude e área plana para plantio. Energia monofásica e acesso por estrada de terra conservada.\n\nBoa oportunidade para pequena produção ou para lazer no interior.",
    purpose: "venda",
    type: "rural",
    status: "disponivel",
    featured: false,
    price: 420_000,
    city: "Bezerros",
    neighborhood: "Zona Rural",
    addressPrivate: "Sítio Exemplo, estrada vicinal — Zona Rural, Bezerros/PE",
    bedrooms: 2,
    suites: 0,
    bathrooms: 1,
    parking: 2,
    areaBuilt: 70,
    areaLand: 30_000,
    amenities: ["Açude", "Curral", "Área para plantio", "Energia elétrica"],
    media: gallery("Sítio em Bezerros", ["1500382017468-9049fed747ef", "1449844908441-8829872d2607"]),
    ageDays: 25,
  },
];

function buildProperties(): Property[] {
  return seedProperties.map(({ ageDays, ...p }, index) => {
    const date = daysAgo(ageDays);
    return {
      ...p,
      id: `prop-${String(index + 1).padStart(3, "0")}`,
      code: `LF-${String(index + 1).padStart(4, "0")}`,
      seo: {},
      published: true,
      createdAt: date,
      updatedAt: date,
    };
  });
}

// ---------------------------------------------------------------- política de privacidade

const PRIVACY_POLICY = `## Quem somos

Este site pertence a **Lucas Ferraz**, corretor de imóveis autônomo (CRECI-PE 00000), que atua em Caruaru e região. Nesta política, "nós" se refere ao corretor, responsável (controlador) pelo tratamento dos seus dados pessoais, nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).

## Quais dados coletamos

- **Formulário de contato:** nome, telefone e/ou e-mail e a mensagem que você escrever.
- **Formulário "Anuncie seu imóvel":** nome, telefone, e-mail, relação com o imóvel, dados do imóvel (tipo, localização, medidas, valor pretendido, endereço quando informado) e as fotos enviadas.
- **Contato pelo WhatsApp:** as informações que você mesmo enviar na conversa.
- **Dados técnicos:** endereço IP e informações básicas do navegador, usados apenas para segurança (por exemplo, para evitar envios automatizados).

Não pedimos dados sensíveis e não vendemos dados pessoais.

## Para que usamos

- Responder ao seu contato e apresentar imóveis compatíveis com o que você procura.
- Avaliar e, se combinado com você, divulgar o imóvel que você deseja vender ou alugar.
- Agendar visitas e acompanhar a negociação.
- Proteger o site contra abusos e spam.

## Base legal

Tratamos seus dados com base no seu **consentimento** (art. 7º, I), dado ao marcar as caixas dos formulários; em **procedimentos preliminares a um contrato** que você solicitou (art. 7º, V), como a intermediação de compra, venda ou locação; e no **legítimo interesse** (art. 7º, IX) para a segurança do site.

## Compartilhamento

Seus dados podem ser compartilhados apenas quando necessário para a negociação que você solicitou (por exemplo, com o proprietário ou interessado no imóvel, sempre com o mínimo de informação), com prestadores de serviço de hospedagem e armazenamento que seguem padrões de segurança, ou por obrigação legal.

O endereço completo de imóveis anunciados nunca é publicado no site.

## Armazenamento e prazo

Os dados ficam armazenados em ambiente protegido pelo tempo necessário para cumprir as finalidades acima ou obrigações legais. Contatos que não evoluírem para uma negociação são excluídos em até 24 meses.

## Seus direitos

Você pode, a qualquer momento e sem custo: confirmar se tratamos seus dados; acessá-los; corrigir dados incompletos ou desatualizados; pedir anonimização, bloqueio ou eliminação; pedir a portabilidade; saber com quem compartilhamos; e revogar o consentimento.

## Cookies

Usamos apenas cookies essenciais ao funcionamento do site. Não usamos cookies de publicidade.

## Contato

Para exercer seus direitos ou tirar dúvidas sobre esta política, escreva para **lucas.ferraz@example.com** ou fale pelo WhatsApp informado no site. Respondemos em até 15 dias.

## Atualizações

Esta política pode ser atualizada. A data da última revisão aparece no topo da página.`;

// ---------------------------------------------------------------- configurações

function buildSettings(): SiteSettings {
  return {
    siteName: "Lucas Ferraz Imóveis",
    tagline: "Corretor de imóveis em Caruaru e no agreste pernambucano",
    theme: { primary: "#111113", accent: "#FF5B2E", background: "#F7F5F0" },
    broker: {
      name: "Lucas Ferraz",
      photo: {
        id: "broker-photo",
        url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80",
        alt: "Retrato do corretor (foto ilustrativa)",
        width: 1200,
        height: 1500,
      },
      creci: "CRECI-PE 00000",
      bio: "Nasci e cresci em Caruaru e conheço cada bairro pelo nome das ruas. Há mais de uma década ajudo famílias a comprar, vender e alugar imóveis no agreste com atendimento próximo, sem pressa e sem letras miúdas.\n\nMeu trabalho começa antes da visita: entender o que você precisa, filtrar o que não serve e acompanhar cada etapa até a entrega das chaves.",
      quote: "Imóvel bom é aquele que cabe na sua vida, não só no anúncio.",
      yearsOfExperience: 12,
    },
    contacts: {
      whatsapp: "5581900000000",
      phone: "(81) 90000-0000",
      email: "lucas.ferraz@example.com",
      instagram: "lucasferraz.imoveis",
    },
    serviceHours: "Segunda a sexta, das 8h às 18h · Sábado, das 8h às 12h",
    serviceRegion: "Caruaru, Gravatá, Bezerros, Santa Cruz do Capibaribe e região",
    cities: ["Caruaru", "Gravatá", "Bezerros", "Santa Cruz do Capibaribe"],
    homeSections: [
      {
        id: "hero",
        visible: true,
        eyebrow: "Caruaru e região — PE",
        title: "Casas com chão, quintal e história no agreste",
        subtitle:
          "Compra, venda e locação com um corretor que conhece cada bairro de perto. Encontre o seu próximo endereço.",
        ctaLabel: "Buscar imóveis",
      },
      { id: "marquee", visible: true, title: "Onde atuamos" },
      {
        id: "featured",
        visible: true,
        eyebrow: "Seleção",
        title: "Imóveis em destaque",
        subtitle: "Escolhidos a dedo pela localização, pelo estado de conservação e pelo preço justo.",
        ctaLabel: "Ver todos os imóveis",
      },
      { id: "types", visible: true, eyebrow: "Explorar", title: "Do apartamento à chácara" },
      {
        id: "neighborhoods",
        visible: true,
        eyebrow: "Bairros",
        title: "Escolha pelo bairro",
        subtitle: "Cada bairro tem seu ritmo. Comece pelo lugar onde você se imagina morando.",
      },
      {
        id: "opportunities",
        visible: true,
        eyebrow: "Oportunidades",
        title: "Preço revisto, negócio à vista",
        subtitle: "Imóveis cujo valor foi reduzido pelos proprietários.",
      },
      { id: "broker", visible: true, eyebrow: "Quem atende você", title: "Atendimento de quem é daqui" },
      { id: "how-it-works", visible: true, eyebrow: "Como funciona", title: "Do primeiro contato às chaves" },
      {
        id: "capture",
        visible: true,
        eyebrow: "Para proprietários",
        title: "Quer vender ou alugar seu imóvel?",
        subtitle: "Avaliação honesta, fotos caprichadas e divulgação para quem realmente está procurando.",
        ctaLabel: "Anunciar meu imóvel",
      },
      { id: "faq", visible: true, eyebrow: "Dúvidas", title: "Perguntas frequentes" },
      {
        id: "final-cta",
        visible: true,
        title: "Vamos encontrar o imóvel ideal?",
        subtitle: "Conte o que você procura e eu separo as melhores opções para você.",
        ctaLabel: "Conversar no WhatsApp",
      },
    ],
    howItWorks: [
      {
        id: "step-1",
        title: "Conversa inicial",
        description: "Você me conta o que procura: bairro, orçamento, número de quartos e o que não pode faltar.",
      },
      {
        id: "step-2",
        title: "Curadoria",
        description: "Seleciono imóveis que realmente fazem sentido e descarto os que não passam no meu filtro.",
      },
      {
        id: "step-3",
        title: "Visitas",
        description: "Agendamos visitas nos horários que funcionam para você, com todas as informações em mãos.",
      },
      {
        id: "step-4",
        title: "Negociação e chaves",
        description: "Acompanho a proposta, a documentação e o contrato até a entrega das chaves.",
      },
    ],
    captureBenefits: [
      "Avaliação de preço com base em vendas reais da região",
      "Fotos profissionais e descrição que valoriza o imóvel",
      "Divulgação no site e nas redes, sem expor o endereço",
      "Filtro de interessados antes de cada visita",
    ],
    faq: [
      {
        id: "faq-1",
        question: "Quanto custa contratar o corretor para comprar um imóvel?",
        answer:
          "Para quem compra, o atendimento não tem custo. A comissão de corretagem é paga pelo proprietário, conforme combinado na captação do imóvel.",
      },
      {
        id: "faq-2",
        question: "Vocês ajudam com financiamento?",
        answer:
          "Sim. Oriento sobre simulação, documentação e o passo a passo com o banco, e acompanho o processo até a assinatura do contrato.",
      },
      {
        id: "faq-3",
        question: "Quais documentos preciso para alugar?",
        answer:
          "Em geral: documento com foto, CPF, comprovante de renda e de residência. A garantia (fiador, seguro-fiança ou caução) é combinada com o proprietário.",
      },
      {
        id: "faq-4",
        question: "Posso visitar um imóvel no fim de semana?",
        answer: "Pode. Aos sábados pela manhã há visitas agendadas, e outros horários podem ser combinados.",
      },
      {
        id: "faq-5",
        question: "Como funciona para anunciar meu imóvel?",
        answer:
          "Você envia os dados pelo formulário \"Anuncie\", eu entro em contato para uma visita de avaliação e, se fizer sentido para os dois, combinamos as condições e começamos a divulgação.",
      },
      {
        id: "faq-6",
        question: "O endereço do meu imóvel aparece no site?",
        answer: "Não. O site mostra apenas bairro e cidade. O endereço é passado somente a interessados qualificados.",
      },
    ],
    seo: {
      title: "Lucas Ferraz Imóveis — Corretor em Caruaru e região",
      description:
        "Casas, apartamentos, terrenos, chácaras e imóveis comerciais à venda e para alugar em Caruaru, Gravatá, Bezerros e região. Atendimento direto com o corretor.",
    },
    privacyPolicy: { content: PRIVACY_POLICY, updatedAt: SEED_DATE },
    updatedAt: SEED_DATE,
  };
}

// ---------------------------------------------------------------- exemplos (admin)

function buildTestimonials(): Testimonial[] {
  return [
    {
      id: "testimonial-1",
      name: "EXEMPLO — Nome do cliente",
      context: "Comprou um apartamento (exemplo)",
      text: "Texto de exemplo. Substitua por um depoimento real, com autorização do cliente, antes de torná-lo visível.",
      visible: false,
      isExample: true,
    },
    {
      id: "testimonial-2",
      name: "EXEMPLO — Nome da cliente",
      context: "Alugou uma casa (exemplo)",
      text: "Texto de exemplo. Depoimentos de exemplo nunca são exibidos no site público.",
      visible: false,
      isExample: true,
    },
  ];
}

function buildLeads(): Lead[] {
  return [
    {
      id: "lead-001",
      name: "(Exemplo) Maria Interessada",
      phone: "(81) 90000-0001",
      message: "Olá! Gostaria de agendar uma visita ao apartamento no Maurício de Nassau.",
      source: { page: "/imoveis/apartamento-com-varanda-gourmet-mauricio-de-nassau", propertyId: "prop-002", propertyCode: "LF-0002" },
      status: "novo",
      notes: "",
      consent: true,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: "lead-002",
      name: "(Exemplo) João Procurando",
      email: "joao@example.com",
      message: "Procuro casa com 3 quartos até R$ 500 mil no Universitário ou em Petrópolis.",
      source: { page: "/contato" },
      status: "em-atendimento",
      notes: "Enviei duas opções pelo WhatsApp.",
      consent: true,
      createdAt: daysAgo(4),
      updatedAt: daysAgo(2),
    },
  ];
}

function buildCaptures(): CaptureProposal[] {
  return [
    {
      id: "capture-001",
      owner: { name: "(Exemplo) Ana Proprietária", phone: "(81) 90000-0002", email: "ana@example.com", relation: "proprietario" },
      property: {
        type: "casa",
        purpose: "venda",
        city: "Caruaru",
        neighborhood: "Divinópolis",
        address: "Rua Exemplo das Flores, 10 — Divinópolis",
        areaBuilt: 120,
        areaLand: 200,
        bedrooms: 3,
        bathrooms: 2,
        parking: 1,
        expectedPrice: 350_000,
        description: "Casa com três quartos, garagem e quintal. Documentação em dia.",
      },
      photos: [unsplash("1564013799919-ab600027ffc6", "Fachada enviada pela proprietária (exemplo)", 0)],
      consents: { contact: true, dataProcessing: true },
      status: "nova",
      notes: "",
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
  ];
}

export function createSeedDatabase(): MockDatabase {
  return {
    version: DB_VERSION,
    settings: buildSettings(),
    testimonials: buildTestimonials(),
    properties: buildProperties(),
    leads: buildLeads(),
    captures: buildCaptures(),
    media: [],
  };
}
