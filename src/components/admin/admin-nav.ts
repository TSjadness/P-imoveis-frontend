import type { Icon } from "@phosphor-icons/react";
import { Buildings, ChatCircleText, HouseLine, SquaresFour, Tray } from "@phosphor-icons/react";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: Icon;
  /** Ativo só na rota exata (o painel), ou também nas sub-rotas. */
  exact?: boolean;
}

export const ADMIN_NAV: AdminNavItem[] = [
  { href: "/admin", label: "Painel", icon: SquaresFour, exact: true },
  { href: "/admin/imoveis", label: "Imóveis", icon: Buildings },
  { href: "/admin/mensagens", label: "Mensagens", icon: ChatCircleText },
  { href: "/admin/captacoes", label: "Captações", icon: Tray },
  { href: "/admin/site", label: "Site", icon: HouseLine },
];

export function isNavActive(item: AdminNavItem, pathname: string): boolean {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}
