import { z } from "zod";

export const insertFaqSchema = z.object({
    question: z.string().min(5, "Pertanyaan minimal 5 karakter"),
    answer: z.string().min(10, "Jawaban minimal 10 karakter"),
    category: z.string().max(100).optional().nullable(),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().default(0),
});

export const updateFaqSchema = insertFaqSchema.partial().extend({
    id: z.string().uuid(),
});

export type InsertFaq = z.infer<typeof insertFaqSchema>;
export type UpdateFaq = z.infer<typeof updateFaqSchema>;
