"use server";

import { db } from "../index";
import { products, categories, productImages } from "../schema";
import { eq, and, desc, asc, ilike, count, inArray } from "drizzle-orm";

export interface GetProductsOptions {
    categorySlug?: string;
    isActive?: boolean;
    isFeatured?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
    sortBy?: "newest" | "oldest" | "price_asc" | "price_desc" | "name";
}

export async function getProducts(options: GetProductsOptions = {}) {
    const {
        categorySlug,
        isActive = true,
        isFeatured,
        search,
        limit = 20,
        offset = 0,
        sortBy = "newest",
    } = options;

    // Build where conditions
    const conditions = [];

    if (isActive !== undefined) {
        conditions.push(eq(products.isActive, isActive));
    }

    if (isFeatured !== undefined) {
        conditions.push(eq(products.isFeatured, isFeatured));
    }

    if (search) {
        conditions.push(ilike(products.name, `%${search}%`));
    }

    // Build sort order
    const orderBy = {
        newest: desc(products.createdAt),
        oldest: asc(products.createdAt),
        price_asc: asc(products.price),
        price_desc: desc(products.price),
        name: asc(products.name),
    }[sortBy];

    if (categorySlug) {
        conditions.push(
            eq(
                products.categoryId,
                db
                    .select({ id: categories.id })
                    .from(categories)
                    .where(eq(categories.slug, categorySlug))
                    .limit(1)
            )
        );
    }

    const query = db
        .select()
        .from(products)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset);

    const result = await query;

    const productIds = result.map((product) => product.id);
    const allImages = productIds.length
        ? await db
            .select()
            .from(productImages)
            .where(inArray(productImages.productId, productIds))
            .orderBy(asc(productImages.sortOrder))
        : [];

    const imagesMap = new Map<string, typeof allImages>();
    for (const image of allImages) {
        const existing = imagesMap.get(image.productId) ?? [];
        existing.push(image);
        imagesMap.set(image.productId, existing);
    }

    const productsWithImages = result.map((product) => ({
        ...product,
        images: imagesMap.get(product.id) ?? [],
    }));

    return productsWithImages;
}

export async function getProductBySlug(slug: string) {
    const result = await db
        .select()
        .from(products)
        .where(and(eq(products.slug, slug), eq(products.isActive, true)))
        .limit(1);

    if (result.length === 0) return null;

    // Get images
    const images = await db
        .select()
        .from(productImages)
        .where(eq(productImages.productId, result[0].id))
        .orderBy(asc(productImages.sortOrder));

    // Get category
    let category = null;
    if (result[0].categoryId) {
        const cat = await db
            .select()
            .from(categories)
            .where(eq(categories.id, result[0].categoryId))
            .limit(1);
        category = cat[0] || null;
    }

    return {
        ...result[0],
        images,
        category,
    };
}

export async function getFeaturedProducts(limit = 8) {
    return getProducts({ isFeatured: true, limit });
}

export async function getProductsCount(options: Pick<GetProductsOptions, "categorySlug" | "isActive" | "search"> = {}) {
    const { categorySlug, isActive = true, search } = options;

    const conditions = [];
    if (isActive !== undefined) {
        conditions.push(eq(products.isActive, isActive));
    }
    if (search) {
        conditions.push(ilike(products.name, `%${search}%`));
    }
    if (categorySlug) {
        conditions.push(
            eq(
                products.categoryId,
                db
                    .select({ id: categories.id })
                    .from(categories)
                    .where(eq(categories.slug, categorySlug))
                    .limit(1)
            )
        );
    }

    const result = await db
        .select({ count: count() })
        .from(products)
        .where(conditions.length > 0 ? and(...conditions) : undefined);

    return result[0].count;
}
