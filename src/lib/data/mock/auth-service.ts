import "server-only";

import { createEnvAuthService } from "../env-auth-service";
import type { AuthService } from "../repositories";
import { mockSettingsRepository } from "./settings-repository";

/** Auth do mock: login por variáveis de ambiente (ver `env-auth-service.ts`). */
export const mockAuthService: AuthService = createEnvAuthService(async () => (await mockSettingsRepository.get()).broker.name);
