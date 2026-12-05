import "server-only";

import type { LeadRepository } from "../repositories";
import type { Lead } from "../types";
import { mutateDb, newId, NotFoundError, nowIso, readDb } from "./db";

const byNewest = (a: Lead, b: Lead) => b.createdAt.localeCompare(a.createdAt);

export const mockLeadRepository: LeadRepository = {
  async list(filter) {
    const db = await readDb();
    return db.leads.filter((l) => !filter?.status || l.status === filter.status).sort(byNewest);
  },

  async getById(id) {
    const db = await readDb();
    return db.leads.find((l) => l.id === id) ?? null;
  },

  create(input) {
    return mutateDb((db) => {
      const now = nowIso();
      const lead: Lead = { ...input, id: newId("lead"), status: "novo", notes: "", createdAt: now, updatedAt: now };
      db.leads.push(lead);
      return lead;
    });
  },

  update(id, changes) {
    return mutateDb((db) => {
      const index = db.leads.findIndex((l) => l.id === id);
      if (index === -1) throw new NotFoundError("Mensagem", id);
      const updated: Lead = { ...db.leads[index], ...changes, updatedAt: nowIso() };
      db.leads[index] = updated;
      return updated;
    });
  },

  async remove(id) {
    await mutateDb((db) => {
      db.leads = db.leads.filter((l) => l.id !== id);
    });
  },

  async countByStatus(status) {
    const db = await readDb();
    return db.leads.filter((l) => l.status === status).length;
  },
};
