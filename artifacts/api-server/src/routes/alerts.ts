import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, alertsTable } from "@workspace/db";
import {
  ListAlertsQueryParams,
  ListAlertsResponse,
  ResolveAlertParams,
  ResolveAlertResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/alerts", async (req, res): Promise<void> => {
  const params = ListAlertsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  let alerts;
  if (params.data.resolved != null) {
    alerts = await db.select().from(alertsTable).where(eq(alertsTable.resolved, params.data.resolved));
  } else {
    alerts = await db.select().from(alertsTable);
  }

  res.json(ListAlertsResponse.parse(alerts));
});

router.post("/alerts/:id/resolve", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ResolveAlertParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [alert] = await db.update(alertsTable).set({
    resolved: true,
    resolvedAt: new Date(),
  }).where(eq(alertsTable.id, params.data.id)).returning();

  if (!alert) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }

  res.json(ResolveAlertResponse.parse(alert));
});

export default router;
