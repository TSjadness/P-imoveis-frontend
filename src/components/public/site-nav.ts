export interface NavItem {
  href: string;
  label: string;
}

export const MAIN_NAV: NavItem[] = [
  { href: "/imoveis?finalidade=venda", label: "Comprar" },
  { href: "/imoveis?finalidade=aluguel", label: "Alugar" },
  { href: "/imoveis", label: "Todos os imóveis" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export const CAPTURE_LINK: NavItem = { href: "/anuncie", label: "Anuncie seu imóvel" };
