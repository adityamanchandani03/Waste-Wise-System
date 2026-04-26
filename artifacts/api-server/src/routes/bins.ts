import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, binsTable, driversTable, alertsTable } from "@workspace/db";
import {
  ListBinsQueryParams,
  ListBinsResponse,
  CreateBinBody,
  GetBinParams,
  GetBinResponse,
  UpdateBinParams,
  UpdateBinBody,
  UpdateBinResponse,
  DeleteBinParams,
  CollectBinParams,
  CollectBinBody,
  CollectBinResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bins", async (req, res): Promise<void> => {
  const params = ListBinsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  let query = db.select().from(binsTable);
  const conditions = [];

  if (params.data.status) {
    conditions.push(eq(binsTable.status, params.data.status));
  }
  if (params.data.driverId != null) {
    conditions.push(eq(binsTable.driverId, params.data.driverId));
  }

  const bins = conditions.length > 0
    ? await db.select().from(binsTable).where(and(...conditions))
    : await db.select().from(binsTable);

  res.json(ListBinsResponse.parse(bins));
});

router.post("/bins", async (req, res): Promise<void> => {
  const parsed = CreateBinBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [bin] = await db.insert(binsTable).values({
    deviceId: parsed.data.deviceId,
    location: parsed.data.location,
    lat: parsed.data.lat,
    lng: parsed.data.lng,
    fillLevel: parsed.data.fillLevel ?? 0,
    status: (parsed.data.status as any) ?? "empty",
    priority: (parsed.data.priority as any) ?? "low",
    driverId: parsed.data.driverId ?? null,
  }).returning();

  res.status(201).json(GetBinResponse.parse(bin));
});

router.get("/bins/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetBinParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [bin] = await db.select().from(binsTable).where(eq(binsTable.id, params.data.id));
  if (!bin) {
    res.status(404).json({ error: "Bin not found" });
    return;
  }

  res.json(GetBinResponse.parse(bin));
});

router.patch("/bins/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateBinParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateBinBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.location !== undefined) updateData.location = parsed.data.location;
  if (parsed.data.lat !== undefined) updateData.lat = parsed.data.lat;
  if (parsed.data.lng !== undefined) updateData.lng = parsed.data.lng;
  if (parsed.data.fillLevel !== undefined) updateData.fillLevel = parsed.data.fillLevel;
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
  if (parsed.data.priority !== undefined) updateData.priority = parsed.data.priority;
  if (parsed.data.driverId !== undefined) updateData.driverId = parsed.data.driverId;

  const [bin] = await db.update(binsTable).set(updateData).where(eq(binsTable.id, params.data.id)).returning();
  if (!bin) {
    res.status(404).json({ error: "Bin not found" });
    return;
  }

  res.json(UpdateBinResponse.parse(bin));
});

router.delete("/bins/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteBinParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [bin] = await db.delete(binsTable).where(eq(binsTable.id, params.data.id)).returning();
  if (!bin) {
    res.status(404).json({ error: "Bin not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/bins/:id/collect", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = CollectBinParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CollectBinBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [bin] = await db.update(binsTable).set({
    fillLevel: 0,
    status: "empty",
    priority: "low",
    lastCollectedAt: new Date(),
    driverId: parsed.data.driverId,
  }).where(eq(binsTable.id, params.data.id)).returning();

  if (!bin) {
    res.status(404).json({ error: "Bin not found" });
    return;
  }

  res.json(CollectBinResponse.parse(bin));
});

export default router;
