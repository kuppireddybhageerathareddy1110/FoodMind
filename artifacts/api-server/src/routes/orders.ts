import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ordersTable, trucksTable } from "@workspace/db";
import { CreateOrderBody, TrackOrderParams } from "@workspace/api-zod";

const router: IRouter = Router();

function generateOrderCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "FM-";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { truckId, customerName, customerPhone, items, notes } = parsed.data;

  const [truck] = await db.select().from(trucksTable).where(eq(trucksTable.id, truckId));
  if (!truck) {
    res.status(400).json({ error: "Truck not found" });
    return;
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orderCode = generateOrderCode();

  const [order] = await db
    .insert(ordersTable)
    .values({
      orderCode,
      truckId,
      truckName: truck.name,
      status: "confirmed",
      customerName,
      customerPhone: customerPhone ?? null,
      total: Math.round(total * 100) / 100,
      items: items as unknown as object,
      notes: notes ?? null,
      estimatedMinutes: Math.floor(Math.random() * 10) + 15,
    })
    .returning();

  res.status(201).json(order);
});

router.get("/orders/:code", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.code) ? req.params.code[0] : req.params.code;
  const params = TrackOrderParams.safeParse({ code: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.orderCode, params.data.code));

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(order);
});

export default router;
