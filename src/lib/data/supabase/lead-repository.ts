import "server-only";

import type { LeadRepository } from "../repositories";
import type { Lead } from "../types";
import { newId, nowIso } from "./client";
import { createDocStore } from "./doc-store";

const store = createDocStore<Lead>("leads", "Mensagem");

export const supabaseLeadRepository: LeadRepository = {
  list: (filter) => store.list(filter?.status),
  getById: (id) => store.get(id),

  create(input) {
    const now = nowIso();
    return store.insert({ ...input, id: newId("lead"), status: "novo", notes: "", createdAt: now, updatedAt: now });
  },

  update: (id, changes) => store.patch(id, { ...changes, updatedAt: nowIso() }),
  remove: (id) => store.remove(id),
  countByStatus: (status) => store.count(status),
};
