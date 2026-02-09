import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().email("Email tidak valid"),
    password: z.string().min(8, "Password minimal 8 karakter"),
});

export const insertUserSchema = z.object({
    email: z.string().email("Email tidak valid"),
    name: z.string().min(1, "Nama wajib diisi"),
    password: z.string().min(8, "Password minimal 8 karakter"),
    image: z.string().url().optional().nullable(),
    role: z.enum(["admin", "super_admin"]).default("admin"),
    isActive: z.boolean().default(true),
});

export const updateUserSchema = z.object({
    id: z.string().uuid(),
    email: z.string().email().optional(),
    name: z.string().min(1).optional(),
    password: z.string().min(8).optional(),
    image: z.string().url().nullable().optional(),
    role: z.enum(["admin", "super_admin"]).optional(),
    isActive: z.boolean().optional(),
});

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, "Password lama wajib diisi"),
    newPassword: z.string().min(8, "Password baru minimal 8 karakter"),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Password baru tidak cocok",
    path: ["confirmPassword"],
});

export type LoginInput = z.infer<typeof loginSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
export type ChangePassword = z.infer<typeof changePasswordSchema>;
