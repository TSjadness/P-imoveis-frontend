import type { Lead, LeadInput, LeadStatus } from "../types";

export interface LeadRepository {
  list(filter?: { status?: LeadStatus }): Promise<Lead[]>;
  getById(id: string): Promise<Lead | null>;
  create(input: LeadInput): Promise<Lead>;
  update(id: string, changes: Partial<Pick<Lead, "status" | "notes">>): Promise<Lead>;
  remove(id: string): Promise<void>;
  countByStatus(status: LeadStatus): Promise<number>;
}
