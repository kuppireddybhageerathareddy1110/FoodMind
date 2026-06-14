import { Router } from "express";
import { db, bookingsTable, trucksTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateBookingBody,
  UpdateBookingStatusParams,
  UpdateBookingStatusBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/bookings", async (_req, res) => {
  const bookings = await db.select().from(bookingsTable).orderBy(bookingsTable.createdAt);
  res.json(bookings.reverse());
});

router.post("/bookings", async (req, res) => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { truckId, customerName, phone, partySize, date, time, notes, dietaryNeeds } = parsed.data;

  const [truck] = await db.select().from(trucksTable).where(eq(trucksTable.id, truckId));
  if (!truck) {
    res.status(404).json({ error: "Truck not found" });
    return;
  }

  const [booking] = await db
    .insert(bookingsTable)
    .values({
      truckId,
      truckName: truck.name,
      customerName,
      phone,
      partySize,
      date,
      time,
      status: "pending",
      notes: notes ?? null,
      dietaryNeeds: dietaryNeeds ?? null,
    })
    .returning();

  res.status(201).json(booking);
});

router.patch("/bookings/:id/status", async (req, res) => {
  const { id } = UpdateBookingStatusParams.parse(req.params);
  const parsed = UpdateBookingStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [booking] = await db
    .update(bookingsTable)
    .set({ status: parsed.data.status })
    .where(eq(bookingsTable.id, id))
    .returning();
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  res.json(booking);
});

export default router;
