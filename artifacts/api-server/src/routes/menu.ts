import { Router, type IRouter } from "express";
import { ilike, or } from "drizzle-orm";
import { db, hasDatabaseUrl, menuItemsTable, trucksTable } from "@workspace/db";
import { SearchMenuQueryParams } from "@workspace/api-zod";
import { searchLocalMenu } from "../lib/local-data";

const router: IRouter = Router();

router.get("/menu/search", async (req, res): Promise<void> => {
  const parsed = SearchMenuQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { q } = parsed.data;

  if (!hasDatabaseUrl) {
    res.json(searchLocalMenu(q));
    return;
  }

  const items = await db
    .select()
    .from(menuItemsTable)
    .where(
      or(
        ilike(menuItemsTable.name, `%${q}%`),
        ilike(menuItemsTable.description, `%${q}%`),
        ilike(menuItemsTable.category, `%${q}%`)
      )
    )
    .limit(20);

  const trucks = await db.select().from(trucksTable);
  const truckMap: Record<number, string> = {};
  for (const truck of trucks) {
    truckMap[truck.id] = truck.name;
  }

  const results = items.map((item) => ({
    item,
    truckName: truckMap[item.truckId] ?? "Unknown",
    truckId: item.truckId,
    relevanceScore: 1.0,
  }));

  res.json(results);
});

export default router;
