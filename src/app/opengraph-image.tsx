import { ImageResponse } from "next/og";

import { getSiteSettings } from "@/lib/data/queries";
import { imageAsDataUrl, OG_SIZE } from "@/lib/seo/og-image";

export const alt = "Corretor de imóveis em Caruaru e região";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Imagem de compartilhamento padrão do site: nome, tagline, CRECI e a foto de SEO (ou do corretor). */
export default async function Image() {
  const settings = await getSiteSettings();
  const photo = settings.seo.ogImage ?? settings.broker.photo;
  const photoSrc = photo ? await imageAsDataUrl(photo.url) : null;
  const { primary, accent, background } = settings.theme;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: primary, color: background }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "64px 64px 56px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 22, letterSpacing: 4, textTransform: "uppercase", color: accent }}>
            <div style={{ width: 48, height: 2, background: accent }} />
            {settings.cities.slice(0, 2).join(" · ")}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, lineHeight: 1, letterSpacing: -2, fontWeight: 700 }}>{settings.siteName}</div>
            <div style={{ marginTop: 24, fontSize: 30, lineHeight: 1.3, opacity: 0.85, maxWidth: 620 }}>{settings.tagline}</div>
          </div>
          <div style={{ display: "flex", fontSize: 24, opacity: 0.8 }}>
            {settings.broker.name} · {settings.broker.creci}
          </div>
        </div>
        {photoSrc && (
          <div style={{ display: "flex", width: 420, height: "100%", position: "relative" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- renderizado pelo ImageResponse, não pelo navegador */}
            <img src={photoSrc} alt="" width={420} height={630} style={{ objectFit: "cover", width: 420, height: 630, borderTopLeftRadius: 210 }} />
          </div>
        )}
      </div>
    ),
    { ...size },
  );
}
