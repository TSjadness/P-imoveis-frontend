import type { Session } from "../types";

/** Mesmo formato que usaremos com o Supabase Auth. */
export interface AuthService {
  signIn(email: string, password: string): Promise<{ session: Session } | { error: string }>;
  signOut(): Promise<void>;
  getSession(): Promise<Session | null>;
}
