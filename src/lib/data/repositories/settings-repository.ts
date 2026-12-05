import type { SiteSettings, Testimonial } from "../types";

export interface SettingsRepository {
  get(): Promise<SiteSettings>;
  update(changes: Partial<Omit<SiteSettings, "updatedAt">>): Promise<SiteSettings>;

  listTestimonials(): Promise<Testimonial[]>;
  /** Somente visíveis e que não sejam exemplo. */
  listPublicTestimonials(): Promise<Testimonial[]>;
  saveTestimonial(testimonial: Omit<Testimonial, "id"> & { id?: string }): Promise<Testimonial>;
  removeTestimonial(id: string): Promise<void>;
}
