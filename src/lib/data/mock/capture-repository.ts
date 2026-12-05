import "server-only";

import type { CaptureRepository } from "../repositories";
import type { CaptureProposal } from "../types";
import { mutateDb, newId, NotFoundError, nowIso, readDb } from "./db";

const byNewest = (a: CaptureProposal, b: CaptureProposal) => b.createdAt.localeCompare(a.createdAt);

export const mockCaptureRepository: CaptureRepository = {
  async list(filter) {
    const db = await readDb();
    return db.captures.filter((c) => !filter?.status || c.status === filter.status).sort(byNewest);
  },

  async getById(id) {
    const db = await readDb();
    return db.captures.find((c) => c.id === id) ?? null;
  },

  create(input) {
    return mutateDb((db) => {
      const now = nowIso();
      const capture: CaptureProposal = {
        ...input,
        id: newId("capture"),
        status: "nova",
        notes: "",
        createdAt: now,
        updatedAt: now,
      };
      db.captures.push(capture);
      return capture;
    });
  },

  update(id, changes) {
    return mutateDb((db) => {
      const index = db.captures.findIndex((c) => c.id === id);
      if (index === -1) throw new NotFoundError("Captação", id);
      const updated: CaptureProposal = { ...db.captures[index], ...changes, updatedAt: nowIso() };
      db.captures[index] = updated;
      return updated;
    });
  },

  async remove(id) {
    await mutateDb((db) => {
      db.captures = db.captures.filter((c) => c.id !== id);
    });
  },

  async countByStatus(status) {
    const db = await readDb();
    return db.captures.filter((c) => c.status === status).length;
  },
};
