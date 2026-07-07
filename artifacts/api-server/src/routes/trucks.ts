import { Router, type IRouter } from "express";
import { ilike, or, eq, desc } from "drizzle-orm";
import { db, hasDatabaseUrl, trucksTable, menuItemsTable, ordersTable } from "@workspace/db";
import {
  ListTrucksQueryParams,
  GetTruckParams,
} from "@workspace/api-zod";
import {
  filterLocalTrucks,
  localMenuItems,
  localOrders,
  localTrucks,
} from "../lib/local-data";

const router: IRouter = Router();

router.get("/trucks", async (req, res): Promise<void> => {
  const parsed = ListTrucksQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { search, cuisine, isOpen } = parsed.data;

  if (!hasDatabaseUrl) {
    res.json(filterLocalTrucks({ search, cuisine, isOpen }));
    return;
  }

  let query = db.select().from(trucksTable).$dynamic();

  const conditions: ReturnType<typeof eq>[] = [];

  if (search) {
    conditions.push(
      or(
        ilike(trucksTable.name, `%${search}%`),
        ilike(trucksTable.cuisine, `%${search}%`),
        ilike(trucksTable.description, `%${search}%`)
      ) as ReturnType<typeof eq>
    );
  }
  if (cuisine) {
    conditions.push(ilike(trucksTable.cuisine, `%${cuisine}%`) as ReturnType<typeof eq>);
  }
  if (typeof isOpen === "boolean") {
    conditions.push(eq(trucksTable.isOpen, isOpen) as ReturnType<typeof eq>);
  }

  if (conditions.length > 0) {
    const trucks = await db
      .select()
      .from(trucksTable)
      .where(conditions.length === 1 ? conditions[0] : or(...conditions))
      .orderBy(desc(trucksTable.rating));
    res.json(trucks);
    return;
  }

  const trucks = await query.orderBy(desc(trucksTable.rating));
  res.json(trucks);
});

router.get("/trucks/featured", async (_req, res): Promise<void> => {
  if (!hasDatabaseUrl) {
    res.json(
      filterLocalTrucks({ isOpen: true })
        .slice(0, 6),
    );
    return;
  }

  const trucks = await db
    .select()
    .from(trucksTable)
    .where(eq(trucksTable.isOpen, true))
    .orderBy(desc(trucksTable.rating))
    .limit(6);
  res.json(trucks);
});

router.get("/trucks/stats", async (_req, res): Promise<void> => {
  if (!hasDatabaseUrl) {
    const openTrucks = localTrucks.filter((truck) => truck.isOpen).length;
    const avgRating =
      localTrucks.length > 0
        ? localTrucks.reduce((sum, truck) => sum + truck.rating, 0) /
          localTrucks.length
        : 0;
    const cuisineCounts = new Map<string, number>();

    for (const truck of localTrucks) {
      cuisineCounts.set(truck.cuisine, (cuisineCounts.get(truck.cuisine) ?? 0) + 1);
    }

    res.json({
      totalTrucks: localTrucks.length,
      openTrucks,
      totalMenuItems: localMenuItems.length,
      totalOrders: localOrders.length,
      avgRating: Math.round(avgRating * 10) / 10,
      cuisineBreakdown: Array.from(cuisineCounts, ([cuisine, count]) => ({
        cuisine,
        count,
      })),
    });
    return;
  }

  const allTrucks = await db.select().from(trucksTable);
  const allMenuItems = await db.select().from(menuItemsTable);
  const allOrders = await db.select().from(ordersTable);

  const openTrucks = allTrucks.filter((t) => t.isOpen).length;
  const avgRating =
    allTrucks.length > 0
      ? allTrucks.reduce((sum, t) => sum + t.rating, 0) / allTrucks.length
      : 0;

  const cuisineMap: Record<string, number> = {};
  for (const truck of allTrucks) {
    cuisineMap[truck.cuisine] = (cuisineMap[truck.cuisine] ?? 0) + 1;
  }
  const cuisineBreakdown = Object.entries(cuisineMap).map(([cuisine, count]) => ({
    cuisine,
    count,
  }));

  res.json({
    totalTrucks: allTrucks.length,
    openTrucks,
    totalMenuItems: allMenuItems.length,
    totalOrders: allOrders.length,
    avgRating: Math.round(avgRating * 10) / 10,
    cuisineBreakdown,
  });
});

router.get("/trucks/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetTruckParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  if (!hasDatabaseUrl) {
    const truck = localTrucks.find((candidate) => candidate.id === params.data.id);

    if (!truck) {
      res.status(404).json({ error: "Truck not found" });
      return;
    }

    res.json(truck);
    return;
  }

  const [truck] = await db
    .select()
    .from(trucksTable)
    .where(eq(trucksTable.id, params.data.id));

  if (!truck) {
    res.status(404).json({ error: "Truck not found" });
    return;
  }

  res.json(truck);
});

router.get("/trucks/:id/menu", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid truck id" });
    return;
  }

  if (!hasDatabaseUrl) {
    res.json(localMenuItems.filter((item) => item.truckId === id));
    return;
  }

  const items = await db
    .select()
    .from(menuItemsTable)
    .where(eq(menuItemsTable.truckId, id));

  res.json(items);
});

export default router;
