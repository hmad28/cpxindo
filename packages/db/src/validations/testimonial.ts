import { z } from "zod";

export const insertTestimonialSchema = z.object({
    name: z.string().min(1, "Nama wajib diisi"),
    role: z.string().optional().nullable(),
    avatar: z.string().url("URL avatar tidak valid").optional().nullable(),
    content: z.string().min(10, "Testimonial minimal 10 karakter"),
    rating: z.number().int().min(1).max(5).default(5),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().default(0),
});

export const updateTestimonialSchema = insertTestimonialSchema.partial().extend({
    id: z.string().uuid(),
});

export type InsertTestimonial = z.infer<typeof insertTestimonialSchema>;
export type UpdateTestimonial = z.infer<typeof updateTestimonialSchema>;
