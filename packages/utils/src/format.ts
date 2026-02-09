/**
 * Format number as Indonesian Rupiah
 */
export function formatCurrency(
    amount: number | string,
    options?: { showSymbol?: boolean }
): string {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    const { showSymbol = true } = options || {};

    const formatted = new Intl.NumberFormat("id-ID", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num);

    return showSymbol ? `Rp ${formatted}` : formatted;
}

/**
 * Generate URL-friendly slug from text
 */
export function slugify(text: string): string {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength).trim() + "...";
}

/**
 * Format date to Indonesian locale
 */
export function formatDate(
    date: Date | string,
    options?: Intl.DateTimeFormatOptions
): string {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        ...options,
    });
}
