import { Router } from "express";
import { db, menuItemsTable, trucksTable } from "@workspace/db";
import { eq, ilike, or } from "drizzle-orm";
import {
  GetTruckMenuParams,
  SearchMenuQueryParams,
  CreateMenuItemBody,
  UpdateMenuItemParams,
  UpdateMenuItemBody,
  DeleteMenuItemParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/trucks/:id/menu", async (req, res) => {
  const { id } = GetTruckMenuParams.parse(req.params);
  const items = await db.select().from(menuItemsTable).where(eq(menuItemsTable.truckId, id));
  res.json(items);
});

router.get("/menu/search", async (req, res) => {
  const parsed = SearchMenuQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Query param 'q' is required" });
    return;
  }
  const { q } = parsed.data;

  const items = await db
    .select({
      item: menuItemsTable,
      truckName: trucksTable.name,
      truckId: trucksTable.id,
    })
    .from(menuItemsTable)
    .innerJoin(trucksTable, eq(menuItemsTable.truckId, trucksTable.id))
    .where(
      or(
        ilike(menuItemsTable.name, `%${q}%`),
        ilike(menuItemsTable.description, `%${q}%`),
        ilike(menuItemsTable.category, `%${q}%`),
      ),
    );

  const results = items.map((row) => ({
    item: row.item,
    truckName: row.truckName,
    truckId: row.truckId,
    relevanceScore: 1.0,
  }));

  res.json(results);
});

router.post("/menu", async (req, res) => {
  const parsed = CreateMenuItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(menuItemsTable).values(parsed.data).returning();
  res.status(201).json(item);
});

router.patch("/menu/:id", async (req, res) => {
  const { id } = UpdateMenuItemParams.parse(req.params);
  const parsed = UpdateMenuItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(menuItemsTable).set(parsed.data).where(eq(menuItemsTable.id, id)).returning();
  if (!item) {
    res.status(404).json({ error: "Menu item not found" });
    return;
  }
  res.json(item);
});

router.delete("/menu/:id", async (req, res) => {
  const { id } = DeleteMenuItemParams.parse(req.params);
  await db.delete(menuItemsTable).where(eq(menuItemsTable.id, id));
  res.status(204).send();
});

export default router;
