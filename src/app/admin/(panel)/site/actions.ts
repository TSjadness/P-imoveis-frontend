"use server";

import { revalidatePath, updateTag } from "next/cache";
import type { z } from "zod";

import { removeUnusedMedia, uploadedIds } from "@/lib/admin/media-cleanup";
import { requireSession } from "@/lib/auth/session";
import { CACHE_TAGS, getData } from "@/lib/data";
import type { HomeSection, MediaItem, SiteSettings } from "@/lib/data/types";
import { type AdminActionResult, fieldErrorsOf, onlyDigits } from "@/lib/validation/common";
import {
  brokerSchema,
  contactsSchema,
  faqSchema,
  homeSchema,
  identitySchema,
  privacySchema,
  seoSchema,
  SETTINGS_SECTIONS,
  type SettingsSection,
  testimonialSchema,
} from "@/lib/validation/settings";

type Changes = Partial<Omit<SiteSettings, "updatedAt">>;

const orUndefined = <T,>(value: T | null): T | undefined => value ?? undefined;
const blankToUndefined = (value: string) => (value === "" ? undefined : value);

/** Valida a aba e devolve as mudanças em SiteSettings. */
function buildChanges(section: SettingsSection, values: unknown, current: SiteSettings): { changes: Changes } | { error: z.ZodError } {
  switch (section) {
    case "identity": {
      const r = identitySchema.safeParse(values);
      if (!r.success) return { error: r.error };
      const { logo, favicon, ...rest } = r.data;
      return { changes: { ...rest, logo: orUndefined(logo), favicon: orUndefined(favicon) } };
    }
    case "broker": {
      const r = brokerSchema.safeParse(values);
      if (!r.success) return { error: r.error };
      const b = r.data;
      return {
        changes: {
          broker: {
            ...b,
            photo: orUndefined(b.photo),
            propertiesAnnounced: orUndefined(b.propertiesAnnounced),
            neighborhoodsServed: orUndefined(b.neighborhoodsServed),
          },
        },
      };
    }
    case "contacts": {
      const r = contactsSchema.safeParse(values);
      if (!r.success) return { error: r.error };
      const c = r.data;
      const digits = onlyDigits(c.whatsapp);
      return {
        changes: {
          contacts: {
            whatsapp: digits.length <= 11 ? `55${digits}` : digits,
            phone: c.phone,
            email: c.email,
            instagram: blankToUndefined(c.instagram),
          },
          serviceHours: c.serviceHours,
          serviceRegion: c.serviceRegion,
          cities: [...new Set(c.cities)],
        },
      };
    }
    case "home": {
      const r = homeSchema.safeParse(values);
      if (!r.success) return { error: r.error };
      const homeSections: HomeSection[] = r.data.homeSections.map((s) => ({
        id: s.id,
        visible: s.visible,
        title: s.title,
        eyebrow: blankToUndefined(s.eyebrow),
        subtitle: blankToUndefined(s.subtitle),
        ctaLabel: blankToUndefined(s.ctaLabel),
      }));
      return {
        changes: { homeSections, howItWorks: r.data.howItWorks, captureBenefits: r.data.captureBenefits.map((b) => b.value) },
      };
    }
    case "faq": {
      const r = faqSchema.safeParse(values);
      if (!r.success) return { error: r.error };
      return { changes: { faq: r.data.faq } };
    }
    case "seo": {
      const r = seoSchema.safeParse(values);
      if (!r.success) return { error: r.error };
      return { changes: { seo: { ...r.data, ogImage: orUndefined(r.data.ogImage) } } };
    }
    case "privacy": {
      const r = privacySchema.safeParse(values);
      if (!r.success) return { error: r.error };
      const changed = r.data.content !== current.privacyPolicy.content;
      return {
        changes: {
          privacyPolicy: { content: r.data.content, updatedAt: changed ? new Date().toISOString() : current.privacyPolicy.updatedAt },
        },
      };
    }
  }
}

function siteImages(s: Pick<SiteSettings, "logo" | "favicon" | "seo" | "broker">): (MediaItem | undefined)[] {
  return [s.logo, s.favicon, s.seo.ogImage, s.broker.photo];
}

/** Salva uma aba do /admin/site. O site público reflete na hora (tag de cache). */
export async function saveSettings(section: SettingsSection, values: unknown): Promise<AdminActionResult> {
  await requireSession();
  if (!SETTINGS_SECTIONS.includes(section)) return { ok: false, message: "Seção inválida." };

  const { settings } = getData();
  const current = await settings.get();
  const built = buildChanges(section, values, current);
  if ("error" in built) {
    return { ok: false, message: "Confira os campos destacados.", fieldErrors: fieldErrorsOf(built.error) };
  }

  try {
    const updated = await settings.update(built.changes);
    const kept = new Set(uploadedIds(siteImages(updated)));
    await removeUnusedMedia(uploadedIds(siteImages(current)).filter((id) => !kept.has(id)));
  } catch (error) {
    console.error("[admin/site]", error);
    return { ok: false, message: "Não foi possível salvar as configurações." };
  }

  updateTag(CACHE_TAGS.settings);
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------------------------------------------------------------- depoimentos

export async function saveTestimonial(values: unknown): Promise<AdminActionResult> {
  await requireSession();
  const r = testimonialSchema.safeParse(values);
  if (!r.success) return { ok: false, message: "Confira os campos destacados.", fieldErrors: fieldErrorsOf(r.error) };

  const { id, authorized, context, ...rest } = r.data;
  try {
    const saved = await getData().settings.saveTestimonial({
      ...(id ? { id } : {}),
      ...rest,
      context: blankToUndefined(context),
      isExample: !authorized,
      visible: authorized && rest.visible,
    });
    updateTag(CACHE_TAGS.testimonials);
    revalidatePath("/admin/site");
    return { ok: true, id: saved.id };
  } catch (error) {
    console.error("[admin/site] depoimento", error);
    return { ok: false, message: "Não foi possível salvar o depoimento." };
  }
}

export async function deleteTestimonial(id: string): Promise<AdminActionResult> {
  await requireSession();
  try {
    await getData().settings.removeTestimonial(id);
    updateTag(CACHE_TAGS.testimonials);
    revalidatePath("/admin/site");
    return { ok: true };
  } catch (error) {
    console.error("[admin/site] depoimento", error);
    return { ok: false, message: "Não foi possível excluir o depoimento." };
  }
}
