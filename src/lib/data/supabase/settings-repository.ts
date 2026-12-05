import "server-only";

import { NotFoundError } from "../errors";
import { createSeedDatabase } from "../mock/seed";
import type { SettingsRepository } from "../repositories";
import type { SiteSettings, Testimonial } from "../types";
import { newId, nowIso, supabase, unwrap } from "./client";

interface TestimonialRow {
  id: string;
  data: Testimonial;
}

/**
 * `site_settings` tem uma linha só (id = 1). Se ainda não existir (banco novo), grava os valores iniciais do
 * seed: o site precisa de configurações para renderizar. Os imóveis NÃO são semeados; o catálogo começa vazio.
 */
async function loadSettings(): Promise<SiteSettings> {
  const row = unwrap(await supabase().from("site_settings").select("data").eq("id", 1).maybeSingle(), "settings.get") as
    | { data: SiteSettings }
    | null;
  if (row) return row.data;
  const initial = createSeedDatabase().settings;
  unwrap(await supabase().from("site_settings").upsert({ id: 1, data: initial, updated_at: initial.updatedAt }), "settings.seed");
  return initial;
}

async function listTestimonials(): Promise<Testimonial[]> {
  const rows = unwrap(
    await supabase().from("testimonials").select("id, data").order("position", { ascending: true }),
    "testimonials.list",
  ) as TestimonialRow[];
  return rows.map((row) => row.data);
}

export const supabaseSettingsRepository: SettingsRepository = {
  get: loadSettings,

  async update(changes) {
    const next: SiteSettings = { ...(await loadSettings()), ...changes, updatedAt: nowIso() };
    unwrap(await supabase().from("site_settings").upsert({ id: 1, data: next, updated_at: next.updatedAt }), "settings.update");
    return next;
  },

  listTestimonials,

  async listPublicTestimonials() {
    return (await listTestimonials()).filter((t) => t.visible && !t.isExample);
  },

  async saveTestimonial(input) {
    if (input.id) {
      const row = unwrap(
        await supabase().from("testimonials").select("id, data").eq("id", input.id).maybeSingle(),
        "testimonials.get",
      ) as TestimonialRow | null;
      if (!row) throw new NotFoundError("Depoimento", input.id);
      const updated: Testimonial = { ...row.data, ...input, id: input.id };
      unwrap(await supabase().from("testimonials").update({ data: updated }).eq("id", input.id), "testimonials.update");
      return updated;
    }
    const created: Testimonial = { ...input, id: newId("testimonial") };
    unwrap(await supabase().from("testimonials").insert({ id: created.id, data: created }), "testimonials.insert");
    return created;
  },

  async removeTestimonial(id) {
    unwrap(await supabase().from("testimonials").delete().eq("id", id), "testimonials.delete");
  },
};
