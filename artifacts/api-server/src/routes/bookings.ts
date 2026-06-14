import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, bookingsTable, trucksTable } from "@workspace/db";
import { CreateBookingBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/bookings", async (req, res): Promise<void> => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { truckId, customerName, phone, partySize, date, time, notes, dietaryNeeds } = parsed.data;

  const [truck] = await db.select().from(trucksTable).where(eq(trucksTable.id, truckId));
  if (!truck) {
    res.status(400).json({ error: "Truck not found" });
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
      status: "confirmed",
      notes: notes ?? null,
      dietaryNeeds: dietaryNeeds ?? null,
    })
    .returning();

  res.status(201).json(booking);
});

export default router;
