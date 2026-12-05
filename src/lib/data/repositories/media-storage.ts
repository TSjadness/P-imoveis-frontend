import type { MediaItem, StoredMedia } from "../types";

export interface UploadFile {
  fileName: string;
  contentType: string;
  data: Uint8Array;
}

export interface MediaFile {
  meta: StoredMedia;
  data: Uint8Array;
}

/**
 * Armazenamento de arquivos enviados (mock: .data/uploads; Supabase: Storage bucket).
 * Não estava na lista original de repositórios, mas é o ponto que troca no Supabase.
 */
export interface MediaStorage {
  save(file: UploadFile, alt: string): Promise<MediaItem>;
  get(id: string): Promise<MediaFile | null>;
  remove(id: string): Promise<void>;
}
