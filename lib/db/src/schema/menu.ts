import { pgTable, serial, text, real, boolean, integer, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { trucksTable } from "./trucks";

export const menuItemsTable = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  truckId: integer("truck_id").notNull().references(() => trucksTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: real("price").notNull(),
  category: text("category").notNull(),
  imageUrl: text("image_url").notNull().default(""),
  dietary: json("dietary").$type<string[]>().default([]),
  isPopular: boolean("is_popular").default(false),
  isSpicy: boolean("is_spicy").default(false),
});

export const insertMenuItemSchema = createInsertSchema(menuItemsTable).omit({ id: true });
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;
export type MenuItem = typeof menuItemsTable.$inferSelect;
