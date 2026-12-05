export type { AuthService } from "./auth-service";
export type { CaptureRepository } from "./capture-repository";
export type { LeadRepository } from "./lead-repository";
export type { MediaFile, MediaStorage, UploadFile } from "./media-storage";
export type { PropertyRepository } from "./property-repository";
export type { SettingsRepository } from "./settings-repository";

import type { AuthService } from "./auth-service";
import type { CaptureRepository } from "./capture-repository";
import type { LeadRepository } from "./lead-repository";
import type { MediaStorage } from "./media-storage";
import type { PropertyRepository } from "./property-repository";
import type { SettingsRepository } from "./settings-repository";

export interface DataProvider {
  properties: PropertyRepository;
  settings: SettingsRepository;
  leads: LeadRepository;
  captures: CaptureRepository;
  media: MediaStorage;
  auth: AuthService;
}
