import "server-only";

import { createEnvAuthService } from "../env-auth-service";
import type { DataProvider } from "../repositories";
import { supabaseCaptureRepository } from "./capture-repository";
import { supabaseLeadRepository } from "./lead-repository";
import { supabaseMediaStorage } from "./media-storage";
import { supabasePropertyRepository } from "./property-repository";
import { supabaseSettingsRepository } from "./settings-repository";

/**
 * Provedor Supabase (DATA_PROVIDER=supabase). Estrutura do banco: `supabase/schema.sql` na raiz do projeto;
 * passo a passo em `README.md` nesta pasta. O login do painel continua sendo o das variáveis de ambiente.
 */
export function createSupabaseProvider(): DataProvider {
  return {
    properties: supabasePropertyRepository,
    settings: supabaseSettingsRepository,
    leads: supabaseLeadRepository,
    captures: supabaseCaptureRepository,
    media: supabaseMediaStorage,
    auth: createEnvAuthService(async () => (await supabaseSettingsRepository.get()).broker.name),
  };
}
