import { Router } from "express";
import { db, trucksTable, menuItemsTable, ordersTable } from "@workspace/db";
import { eq, ilike, or, sql } from "drizzle-orm";
import {
  ListTrucksQueryParams,
  CreateTruckBody,
  UpdateTruckBody,
  GetTruckParams,
  UpdateTruckParams,
  DeleteTruckParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/trucks/featured", async (_req, res) => {
  const trucks = await db
    .select()
    .from(trucksTable)
    .where(eq(trucksTable.isOpen, true))
    .orderBy(sql`${trucksTable.rating} DESC`)
    .limit(6);
  res.json(trucks);
});

router.get("/trucks/stats", async (_req, res) => {
  const trucks = await db.select().from(trucksTable);
  const menuItems = await db.select().from(menuItemsTable);
  const orders = await db.select().from(ordersTable);

  const cuisineMap: Record<string, number> = {};
  for (const t of trucks) {
    cuisineMap[t.cuisine] = (cuisineMap[t.cuisine] ?? 0) + 1;
  }

  const cuisineBreakdown = Object.entries(cuisineMap).map(([cuisine, count]) => ({ cuisine, count }));
  const avgRating = trucks.length > 0 ? trucks.reduce((s, t) => s + t.rating, 0) / trucks.length : 0;

  res.json({
    totalTrucks: trucks.length,
    openTrucks: trucks.filter((t) => t.isOpen).length,
    totalMenuItems: menuItems.length,
    totalOrders: orders.length,
    avgRating: Math.round(avgRating * 10) / 10,
    cuisineBreakdown,
  });
});

router.get("/trucks", async (req, res) => {
  const parsed = ListTrucksQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { search, cuisine, isOpen } = parsed.data;

  let query = db.select().from(trucksTable).$dynamic();

  if (cuisine) {
    query = query.where(ilike(trucksTable.cuisine, `%${cuisine}%`));
  } else if (search) {
    query = query.where(
      or(
        ilike(trucksTable.name, `%${search}%`),
        ilike(trucksTable.cuisine, `%${search}%`),
        ilike(trucksTable.description, `%${search}%`),
      ),
    );
  }

  const trucks = await query;
  const result = isOpen !== undefined ? trucks.filter((t) => t.isOpen === isOpen) : trucks;
  res.json(result);
});

router.post("/trucks", async (req, res) => {
  const parsed = CreateTruckBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [truck] = await db.insert(trucksTable).values(parsed.data).returning();
  res.status(201).json(truck);
});

router.get("/trucks/:id", async (req, res) => {
  const { id } = GetTruckParams.parse(req.params);
  const [truck] = await db.select().from(trucksTable).where(eq(trucksTable.id, id));
  if (!truck) {
    res.status(404).json({ error: "Truck not found" });
    return;
  }
  res.json(truck);
});

router.patch("/trucks/:id", async (req, res) => {
  const { id } = UpdateTruckParams.parse(req.params);
  const parsed = UpdateTruckBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [truck] = await db.update(trucksTable).set(parsed.data).where(eq(trucksTable.id, id)).returning();
  if (!truck) {
    res.status(404).json({ error: "Truck not found" });
    return;
  }
  res.json(truck);
});

router.delete("/trucks/:id", async (req, res) => {
  const { id } = DeleteTruckParams.parse(req.params);
  await db.delete(trucksTable).where(eq(trucksTable.id, id));
  res.status(204).send();
});

export default router;
