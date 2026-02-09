import { formatCurrency } from "./format";

export interface CartItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
    variant?: string;
}

export interface WhatsAppCheckoutOptions {
    phoneNumber: string;
    items: CartItem[];
    customerNote?: string;
    storeName?: string;
}

/**
 * Generate WhatsApp checkout link with formatted message
 */
export function generateWhatsAppLink(options: WhatsAppCheckoutOptions): string {
    const { phoneNumber, items, customerNote, storeName = "CPX Indonesia" } = options;

    // Clean phone number (remove non-digits, ensure starts with country code)
    const cleanPhone = phoneNumber.replace(/\D/g, "");
    const phone = cleanPhone.startsWith("62") ? cleanPhone : `62${cleanPhone.replace(/^0/, "")}`;

    // Build order message
    const lines: string[] = [
        `🛒 *Pesanan Baru dari ${storeName}*`,
        "",
        "*Detail Pesanan:*",
    ];

    let total = 0;
    items.forEach((item, i) => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        const variant = item.variant ? ` (${item.variant})` : "";
        lines.push(
            `${i + 1}. ${item.name}${variant}`,
            `   ${item.quantity}x ${formatCurrency(item.price)} = ${formatCurrency(subtotal)}`
        );
    });

    lines.push("", `*Total: ${formatCurrency(total)}*`);

    if (customerNote) {
        lines.push("", `*Catatan:* ${customerNote}`);
    }

    lines.push("", "---", "Mohon konfirmasi ketersediaan dan ongkir. Terima kasih! 🙏");

    const message = encodeURIComponent(lines.join("\n"));
    return `https://wa.me/${phone}?text=${message}`;
}

/**
 * Generate simple WhatsApp link (for contact)
 */
export function generateWhatsAppContactLink(
    phoneNumber: string,
    message?: string
): string {
    const cleanPhone = phoneNumber.replace(/\D/g, "");
    const phone = cleanPhone.startsWith("62") ? cleanPhone : `62${cleanPhone.replace(/^0/, "")}`;

    if (message) {
        return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    }
    return `https://wa.me/${phone}`;
}
