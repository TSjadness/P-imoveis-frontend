import type { CaptureInput, CaptureProposal, CaptureStatus } from "../types";

export interface CaptureRepository {
  list(filter?: { status?: CaptureStatus }): Promise<CaptureProposal[]>;
  getById(id: string): Promise<CaptureProposal | null>;
  create(input: CaptureInput): Promise<CaptureProposal>;
  update(
    id: string,
    changes: Partial<Pick<CaptureProposal, "status" | "notes" | "convertedPropertyId">>,
  ): Promise<CaptureProposal>;
  remove(id: string): Promise<void>;
  countByStatus(status: CaptureStatus): Promise<number>;
}
