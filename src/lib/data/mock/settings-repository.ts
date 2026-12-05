import "server-only";

import type { SettingsRepository } from "../repositories";
import type { Testimonial } from "../types";
import { mutateDb, newId, NotFoundError, nowIso, readDb } from "./db";

export const mockSettingsRepository: SettingsRepository = {
  async get() {
    const db = await readDb();
    return db.settings;
  },

  update(changes) {
    return mutateDb((db) => {
      db.settings = { ...db.settings, ...changes, updatedAt: nowIso() };
      return db.settings;
    });
  },

  async listTestimonials() {
    const db = await readDb();
    return db.testimonials;
  },

  async listPublicTestimonials() {
    const db = await readDb();
    return db.testimonials.filter((t) => t.visible && !t.isExample);
  },

  saveTestimonial(input) {
    return mutateDb((db) => {
      if (input.id) {
        const index = db.testimonials.findIndex((t) => t.id === input.id);
        if (index === -1) throw new NotFoundError("Depoimento", input.id);
        const updated: Testimonial = { ...db.testimonials[index], ...input, id: input.id };
        db.testimonials[index] = updated;
        return updated;
      }
      const created: Testimonial = { ...input, id: newId("testimonial") };
      db.testimonials.push(created);
      return created;
    });
  },

  async removeTestimonial(id) {
    await mutateDb((db) => {
      db.testimonials = db.testimonials.filter((t) => t.id !== id);
    });
  },
};
