"use server";

import { db } from "../index";
import { testimonials, faqs, settings, banners } from "../schema";
import { eq, and, asc } from "drizzle-orm";

// Testimonials
export async function getTestimonials(options: { isActive?: boolean; limit?: number } = {}) {
    const { isActive = true, limit = 10 } = options;

    return db
        .select()
        .from(testimonials)
        .where(isActive !== undefined ? eq(testimonials.isActive, isActive) : undefined)
        .orderBy(asc(testimonials.sortOrder))
        .limit(limit);
}

// FAQs
export async function getFaqs(options: { isActive?: boolean; category?: string } = {}) {
    const { isActive = true, category } = options;

    const conditions = [];
    if (isActive !== undefined) {
        conditions.push(eq(faqs.isActive, isActive));
    }
    if (category) {
        conditions.push(eq(faqs.category, category));
    }

    return db
        .select()
        .from(faqs)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(asc(faqs.sortOrder));
}

export async function getFaqCategories() {
    const result = await db
        .selectDistinct({ category: faqs.category })
        .from(faqs)
        .where(eq(faqs.isActive, true));

    return result.map(r => r.category).filter(Boolean) as string[];
}

// Settings
export async function getSetting(key: string) {
    const result = await db
        .select()
        .from(settings)
        .where(eq(settings.key, key))
        .limit(1);

    return result[0]?.value ?? null;
}

export async function getSettings(keys: string[]) {
    const result = await db.select().from(settings);

    const settingsMap: Record<string, string | null> = {};
    for (const key of keys) {
        const setting = result.find(s => s.key === key);
        settingsMap[key] = setting?.value ?? null;
    }

    return settingsMap;
}

export async function getAllSettings() {
    const result = await db.select().from(settings);

    const settingsMap: Record<string, string | null> = {};
    for (const setting of result) {
        settingsMap[setting.key] = setting.value;
    }

    return settingsMap;
}

// Banners
export async function getBanners(options: { isActive?: boolean } = {}) {
    const { isActive = true } = options;

    return db
        .select()
        .from(banners)
        .where(isActive !== undefined ? eq(banners.isActive, isActive) : undefined)
        .orderBy(asc(banners.sortOrder));
}
