import { pgTable, serial, text, real, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const trucksTable = pgTable("trucks", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  cuisine: text("cuisine").notNull(),
  description: text("description").notNull(),
  rating: real("rating").notNull().default(4.0),
  reviewCount: serial("review_count"),
  isOpen: boolean("is_open").notNull().default(true),
  location: text("location").notNull(),
  imageUrl: text("image_url").notNull(),
  tags: json("tags").$type<string[]>().default([]),
  priceRange: text("price_range").default("$$"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTruckSchema = createInsertSchema(trucksTable).omit({ id: true, reviewCount: true, createdAt: true });
export type InsertTruck = z.infer<typeof insertTruckSchema>;
export type FoodTruck = typeof trucksTable.$inferSelect;
