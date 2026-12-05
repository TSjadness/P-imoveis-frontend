import { ImageResponse } from "next/og";

import { getPublicPropertyBySlug, getSiteSettings } from "@/lib/data/queries";
import { PURPOSE_BADGES, STATUS_LABELS, TYPE_LABELS } from "@/lib/labels";
import { imageAsDataUrl, OG_SIZE } from "@/lib/seo/og-image";
import { formatCurrency } from "@/lib/utils";

export const alt = "Foto e resumo do imóvel";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Imagem de compartilhamento por imóvel: foto de capa + título, local e preço. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [property, settings] = await Promise.all([getPublicPropertyBySlug(slug), getSiteSettings()]);
  const { primary, accent, background } = settings.theme;

  if (!property) {
    return new ImageResponse(
      (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: primary, color: background, fontSize: 64 }}>
          {settings.siteName}
        </div>
      ),
      { ...size },
    );
  }

  const cover = property.media[0];
  const photoSrc = cover ? await imageAsDataUrl(cover.url) : null;
  const unavailable = property.status === "vendido" || property.status === "alugado";
  const price = `${formatCurrency(property.price)}${property.purpose === "aluguel" ? "/mês" : ""}`;
  const title = property.title.length > 70 ? `${property.title.slice(0, 69)}…` : property.title;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background, color: "#111113" }}>
        <div style={{ display: "flex", width: 640, height: "100%", background: primary }}>
          {photoSrc && (
            // eslint-disable-next-line @next/next/no-img-element -- renderizado pelo ImageResponse, não pelo navegador
            <img src={photoSrc} alt="" width={640} height={630} style={{ width: 640, height: 630, objectFit: "cover" }} />
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "52px 48px 44px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ display: "flex", background: primary, color: background, padding: "8px 14px", fontSize: 20, fontWeight: 700 }}>
                {PURPOSE_BADGES[property.purpose]}
              </div>
              {unavailable && (
                <div style={{ display: "flex", background: accent, color: "#fff", padding: "8px 14px", fontSize: 20, fontWeight: 700 }}>
                  {STATUS_LABELS[property.status]}
                </div>
              )}
            </div>
            <div style={{ marginTop: 28, fontSize: 44, lineHeight: 1.08, letterSpacing: -1, fontWeight: 700 }}>{title}</div>
            <div style={{ marginTop: 18, fontSize: 26, color: "#686867" }}>
              {TYPE_LABELS[property.type]} · {property.neighborhood}, {property.city}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {!unavailable && <div style={{ fontSize: 50, fontWeight: 700, color: primary }}>{price}</div>}
            <div style={{ display: "flex", marginTop: 16, paddingTop: 16, borderTop: "1px solid #d2d1cd", fontSize: 20, color: "#686867" }}>
              {settings.siteName} · Cód. {property.code}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
