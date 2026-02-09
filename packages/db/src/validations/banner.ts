import { z } from "zod";

export const insertBannerSchema = z.object({
    title: z.string().min(1, "Judul banner wajib diisi"),
    image: z.string().url("URL gambar banner tidak valid"),
    sortOrder: z.number().int().default(0),
    isActive: z.boolean().default(true),
});

export const updateBannerSchema = insertBannerSchema.partial().extend({
    id: z.string().uuid(),
});

export type InsertBanner = z.infer<typeof insertBannerSchema>;
export type UpdateBanner = z.infer<typeof updateBannerSchema>;
