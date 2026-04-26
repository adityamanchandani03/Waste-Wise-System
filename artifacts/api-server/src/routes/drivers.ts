import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, driversTable, binsTable } from "@workspace/db";
import {
  ListDriversResponse,
  CreateDriverBody,
  GetDriverParams,
  GetDriverResponse,
  UpdateDriverParams,
  UpdateDriverBody,
  UpdateDriverResponse,
  DeleteDriverParams,
  UpdateDriverLocationParams,
  UpdateDriverLocationBody,
  UpdateDriverLocationResponse,
  GetDriverBinsParams,
  GetDriverBinsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/drivers", async (_req, res): Promise<void> => {
  const drivers = await db.select().from(driversTable);
  res.json(ListDriversResponse.parse(drivers));
});

router.post("/drivers", async (req, res): Promise<void> => {
  const parsed = CreateDriverBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [driver] = await db.insert(driversTable).values({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    licenseNumber: parsed.data.licenseNumber,
    status: (parsed.data.status as any) ?? "active",
    truckId: parsed.data.truckId ?? null,
  }).returning();

  res.status(201).json(GetDriverResponse.parse(driver));
});

router.get("/drivers/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetDriverParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [driver] = await db.select().from(driversTable).where(eq(driversTable.id, params.data.id));
  if (!driver) {
    res.status(404).json({ error: "Driver not found" });
    return;
  }

  res.json(GetDriverResponse.parse(driver));
});

router.patch("/drivers/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateDriverParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateDriverBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.email !== undefined) updateData.email = parsed.data.email;
  if (parsed.data.phone !== undefined) updateData.phone = parsed.data.phone;
  if (parsed.data.licenseNumber !== undefined) updateData.licenseNumber = parsed.data.licenseNumber;
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
  if (parsed.data.truckId !== undefined) updateData.truckId = parsed.data.truckId;

  const [driver] = await db.update(driversTable).set(updateData).where(eq(driversTable.id, params.data.id)).returning();
  if (!driver) {
    res.status(404).json({ error: "Driver not found" });
    return;
  }

  res.json(UpdateDriverResponse.parse(driver));
});

router.delete("/drivers/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteDriverParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [driver] = await db.delete(driversTable).where(eq(driversTable.id, params.data.id)).returning();
  if (!driver) {
    res.status(404).json({ error: "Driver not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/drivers/:id/location", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateDriverLocationParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateDriverLocationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [driver] = await db.update(driversTable).set({
    lat: parsed.data.lat,
    lng: parsed.data.lng,
  }).where(eq(driversTable.id, params.data.id)).returning();

  if (!driver) {
    res.status(404).json({ error: "Driver not found" });
    return;
  }

  res.json(UpdateDriverLocationResponse.parse(driver));
});

router.get("/drivers/:id/bins", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetDriverBinsParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const bins = await db.select().from(binsTable).where(eq(binsTable.driverId, params.data.id));
  res.json(GetDriverBinsResponse.parse(bins));
});

export default router;
