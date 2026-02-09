"use server";

import { db } from "../index";
import { categories, products } from "../schema";
import { eq, and, asc, count, inArray } from "drizzle-orm";

export async function getCategories(options: { isActive?: boolean } = {}) {
    const { isActive = true } = options;

    const conditions = [];
    if (isActive !== undefined) {
        conditions.push(eq(categories.isActive, isActive));
    }

    return db
        .select()
        .from(categories)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(asc(categories.sortOrder));
}

export async function getCategoryBySlug(slug: string) {
    const result = await db
        .select()
        .from(categories)
        .where(and(eq(categories.slug, slug), eq(categories.isActive, true)))
        .limit(1);

    if (result.length === 0) return null;

    // Get product count in this category
    const productCount = await db
        .select({ count: count() })
        .from(products)
        .where(and(eq(products.categoryId, result[0].id), eq(products.isActive, true)));

    return {
        ...result[0],
        productCount: productCount[0].count,
    };
}

export async function getCategoriesWithCount() {
    const cats = await getCategories();

    if (cats.length === 0) return [];

    const counts = await db
        .select({
            categoryId: products.categoryId,
            count: count(),
        })
        .from(products)
        .where(
            and(
                eq(products.isActive, true),
                inArray(products.categoryId, cats.map((cat) => cat.id))
            )
        )
        .groupBy(products.categoryId);

    const countMap = new Map<string, number>();
    for (const item of counts) {
        if (item.categoryId) countMap.set(item.categoryId, item.count);
    }

    return cats.map((cat) => ({
        ...cat,
        productCount: countMap.get(cat.id) ?? 0,
    }));
}
