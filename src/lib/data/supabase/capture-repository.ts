import "server-only";

import type { CaptureRepository } from "../repositories";
import type { CaptureProposal } from "../types";
import { newId, nowIso } from "./client";
import { createDocStore } from "./doc-store";

const store = createDocStore<CaptureProposal>("capture_proposals", "Captação");

export const supabaseCaptureRepository: CaptureRepository = {
  list: (filter) => store.list(filter?.status),
  getById: (id) => store.get(id),

  create(input) {
    const now = nowIso();
    return store.insert({ ...input, id: newId("capture"), status: "nova", notes: "", createdAt: now, updatedAt: now });
  },

  update: (id, changes) => store.patch(id, { ...changes, updatedAt: nowIso() }),
  remove: (id) => store.remove(id),
  countByStatus: (status) => store.count(status),
};
