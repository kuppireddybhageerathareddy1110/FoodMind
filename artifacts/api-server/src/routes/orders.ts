import { Router } from "express";
import { db, ordersTable, trucksTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateOrderBody,
  TrackOrderParams,
  UpdateOrderStatusParams,
  UpdateOrderStatusBody,
} from "@workspace/api-zod";

const router = Router();

function generateOrderCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "FM-";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

router.get("/orders", async (_req, res) => {
  const orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
  res.json(orders.reverse());
});

router.post("/orders", async (req, res) => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { truckId, customerName, customerPhone, items, notes } = parsed.data;

  const [truck] = await db.select().from(trucksTable).where(eq(trucksTable.id, truckId));
  if (!truck) {
    res.status(404).json({ error: "Truck not found" });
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
      status: "pending",
      customerName,
      customerPhone: customerPhone ?? null,
      total: Math.round(total * 100) / 100,
      items,
      notes: notes ?? null,
      estimatedMinutes: 15 + Math.floor(Math.random() * 20),
    })
    .returning();

  res.status(201).json(order);
});

router.get("/orders/:code", async (req, res) => {
  const { code } = TrackOrderParams.parse(req.params);
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.orderCode, code));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(order);
});

router.patch("/orders/:code/status", async (req, res) => {
  const { code } = UpdateOrderStatusParams.parse(req.params);
  const parsed = UpdateOrderStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [order] = await db
    .update(ordersTable)
    .set({ status: parsed.data.status })
    .where(eq(ordersTable.orderCode, code))
    .returning();
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(order);
});

export default router;
