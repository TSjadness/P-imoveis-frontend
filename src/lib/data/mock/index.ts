import "server-only";

import type { DataProvider } from "../repositories";
import { mockAuthService } from "./auth-service";
import { mockCaptureRepository } from "./capture-repository";
import { mockLeadRepository } from "./lead-repository";
import { mockMediaStorage } from "./media-storage";
import { mockPropertyRepository } from "./property-repository";
import { mockSettingsRepository } from "./settings-repository";

export const mockProvider: DataProvider = {
  properties: mockPropertyRepository,
  settings: mockSettingsRepository,
  leads: mockLeadRepository,
  captures: mockCaptureRepository,
  media: mockMediaStorage,
  auth: mockAuthService,
};
