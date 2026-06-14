import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { trucksTable } from "./trucks";

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  truckId: integer("truck_id").notNull().references(() => trucksTable.id),
  truckName: text("truck_name").notNull(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  partySize: integer("party_size").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  status: text("status").notNull().default("pending"),
  notes: text("notes"),
  dietaryNeeds: text("dietary_needs"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ id: true, createdAt: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
