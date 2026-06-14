import { Router } from "express";
import { db, trucksTable, menuItemsTable, ordersTable, bookingsTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

router.get("/admin/stats", async (_req, res) => {
  const trucks = await db.select().from(trucksTable);
  const menuItems = await db.select().from(menuItemsTable);
  const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(10);
  const allOrders = await db.select().from(ordersTable);
  const bookings = await db.select().from(bookingsTable).orderBy(desc(bookingsTable.createdAt)).limit(10);
  const allBookings = await db.select().from(bookingsTable);

  const totalRevenue = allOrders.reduce((sum, o) => sum + o.total, 0);
  const avgRating = trucks.length > 0 ? trucks.reduce((s, t) => s + t.rating, 0) / trucks.length : 0;

  const cuisineMap: Record<string, number> = {};
  for (const t of trucks) {
    cuisineMap[t.cuisine] = (cuisineMap[t.cuisine] ?? 0) + 1;
  }
  const cuisineBreakdown = Object.entries(cuisineMap).map(([cuisine, count]) => ({ cuisine, count }));

  res.json({
    totalTrucks: trucks.length,
    openTrucks: trucks.filter((t) => t.isOpen).length,
    totalMenuItems: menuItems.length,
    totalOrders: allOrders.length,
    totalBookings: allBookings.length,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    avgRating: Math.round(avgRating * 10) / 10,
    recentOrders: orders,
    recentBookings: bookings,
    cuisineBreakdown,
  });
});

export default router;
