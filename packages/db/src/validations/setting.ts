import { z } from "zod";

export const insertSettingSchema = z.object({
    key: z.string().min(1, "Key wajib diisi").regex(/^[a-z_]+$/, "Key hanya boleh huruf kecil dan underscore"),
    value: z.string().optional().nullable(),
});

export const updateSettingSchema = z.object({
    key: z.string().min(1),
    value: z.string().optional().nullable(),
});

export type InsertSetting = z.infer<typeof insertSettingSchema>;
export type UpdateSetting = z.infer<typeof updateSettingSchema>;

// Predefined setting keys for type safety
export const SETTING_KEYS = {
    WHATSAPP_NUMBER: "whatsapp_number",
    STORE_NAME: "store_name",
    STORE_DESCRIPTION: "store_description",
    STORE_ADDRESS: "store_address",
    STORE_EMAIL: "store_email",
    SHOPEE_URL: "shopee_url",
    TOKOPEDIA_URL: "tokopedia_url",
    INSTAGRAM_URL: "instagram_url",
    HERO_TITLE: "hero_title",
    HERO_SUBTITLE: "hero_subtitle",
} as const;
