import {
    pgTable,
    uuid,
    varchar,
    text,
    boolean,
    integer,
    timestamp,
    index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const banners = pgTable(
    "banners",
    {
        id: uuid("id")
            .primaryKey()
            .default(sql`gen_random_uuid()`),
        title: varchar("title", { length: 255 }).notNull(),
        subtitle: text("subtitle"),
        image: text("image").notNull(),
        link: text("link"),
        isActive: boolean("is_active").default(true).notNull(),
        sortOrder: integer("sort_order").default(0).notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at").defaultNow().notNull(),
    },
    (table) => [index("banners_active_idx").on(table.isActive)]
);
