import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";

/** Títulos: grotesca variável de personalidade (eixos de tamanho óptico e de largura: dá para condensar os gigantes). */
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  axes: ["opsz", "wdth"],
  display: "swap",
});

/** Texto corrido e interface. */
export const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

/** Números, códigos de imóvel, preços em destaque e marcações técnicas (algarismos tabulares). */
export const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});
