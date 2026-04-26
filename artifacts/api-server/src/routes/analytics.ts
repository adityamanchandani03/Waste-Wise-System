import { Router, type IRouter } from "express";
import { eq, count, and } from "drizzle-orm";
import { db, binsTable, driversTable, trucksTable, complaintsTable, alertsTable } from "@workspace/db";
import {
  GetAnalyticsSummaryResponse,
  GetBinsByStatusResponse,
  GetRecentCollectionsResponse,
  GetHeatmapDataResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/analytics/summary", async (_req, res): Promise<void> => {
  const [totalBinsResult] = await db.select({ count: count() }).from(binsTable);
  const [fullBinsResult] = await db.select({ count: count() }).from(binsTable).where(eq(binsTable.status, "full"));
  const [overflowBinsResult] = await db.select({ count: count() }).from(binsTable).where(eq(binsTable.status, "overflow"));
  const [totalDriversResult] = await db.select({ count: count() }).from(driversTable);
  const [activeDriversResult] = await db.select({ count: count() }).from(driversTable).where(eq(driversTable.status, "active"));
  const [totalTrucksResult] = await db.select({ count: count() }).from(trucksTable);
  const [openComplaintsResult] = await db.select({ count: count() }).from(complaintsTable).where(eq(complaintsTable.status, "open"));
  const [unresolvedAlertsResult] = await db.select({ count: count() }).from(alertsTable).where(eq(alertsTable.resolved, false));

  const fullAndOverflow = (fullBinsResult?.count ?? 0) + (overflowBinsResult?.count ?? 0);

  const summary = {
    totalBins: totalBinsResult?.count ?? 0,
    fullBins: fullBinsResult?.count ?? 0,
    overflowBins: overflowBinsResult?.count ?? 0,
    totalDrivers: totalDriversResult?.count ?? 0,
    activeDrivers: activeDriversResult?.count ?? 0,
    totalTrucks: totalTrucksResult?.count ?? 0,
    openComplaints: openComplaintsResult?.count ?? 0,
    unresolvedAlerts: unresolvedAlertsResult?.count ?? 0,
    pendingPickups: fullAndOverflow,
  };

  res.json(GetAnalyticsSummaryResponse.parse(summary));
});

router.get("/analytics/bins-by-status", async (_req, res): Promise<void> => {
  const statuses = ["empty", "half", "full", "overflow"] as const;
  const results = await Promise.all(
    statuses.map(async (status) => {
      const [result] = await db.select({ count: count() }).from(binsTable).where(eq(binsTable.status, status));
      return { status, count: result?.count ?? 0 };
    })
  );
  res.json(GetBinsByStatusResponse.parse(results));
});

router.get("/analytics/recent-collections", async (_req, res): Promise<void> => {
  const bins = await db.select().from(binsTable).where(
    and()
  ).limit(20);

  const collectedBins = bins.filter(b => b.lastCollectedAt != null);

  const collections = await Promise.all(
    collectedBins.map(async (bin) => {
      let driverName = "Unknown";
      if (bin.driverId) {
        const [driver] = await db.select().from(driversTable).where(eq(driversTable.id, bin.driverId));
        if (driver) driverName = driver.name;
      }
      return {
        binId: bin.id,
        location: bin.location,
        driverName,
        collectedAt: bin.lastCollectedAt!,
      };
    })
  );

  collections.sort((a, b) => new Date(b.collectedAt).getTime() - new Date(a.collectedAt).getTime());

  res.json(GetRecentCollectionsResponse.parse(collections.slice(0, 10)));
});

router.get("/analytics/heatmap", async (_req, res): Promise<void> => {
  const bins = await db.select().from(binsTable);

  const heatmapPoints = bins.map((bin) => ({
    lat: bin.lat,
    lng: bin.lng,
    weight: bin.fillLevel / 100,
  }));

  res.json(GetHeatmapDataResponse.parse(heatmapPoints));
});

export default router;
