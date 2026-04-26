import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, trucksTable } from "@workspace/db";
import {
  ListTrucksResponse,
  CreateTruckBody,
  GetTruckParams,
  GetTruckResponse,
  UpdateTruckParams,
  UpdateTruckBody,
  UpdateTruckResponse,
  DeleteTruckParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/trucks", async (_req, res): Promise<void> => {
  const trucks = await db.select().from(trucksTable);
  res.json(ListTrucksResponse.parse(trucks));
});

router.post("/trucks", async (req, res): Promise<void> => {
  const parsed = CreateTruckBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [truck] = await db.insert(trucksTable).values({
    plateNumber: parsed.data.plateNumber,
    model: parsed.data.model,
    capacity: parsed.data.capacity ?? 1000,
    status: (parsed.data.status as any) ?? "available",
  }).returning();

  res.status(201).json(GetTruckResponse.parse(truck));
});

router.get("/trucks/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetTruckParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [truck] = await db.select().from(trucksTable).where(eq(trucksTable.id, params.data.id));
  if (!truck) {
    res.status(404).json({ error: "Truck not found" });
    return;
  }

  res.json(GetTruckResponse.parse(truck));
});

router.patch("/trucks/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateTruckParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTruckBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.plateNumber !== undefined) updateData.plateNumber = parsed.data.plateNumber;
  if (parsed.data.model !== undefined) updateData.model = parsed.data.model;
  if (parsed.data.capacity !== undefined) updateData.capacity = parsed.data.capacity;
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;

  const [truck] = await db.update(trucksTable).set(updateData).where(eq(trucksTable.id, params.data.id)).returning();
  if (!truck) {
    res.status(404).json({ error: "Truck not found" });
    return;
  }

  res.json(UpdateTruckResponse.parse(truck));
});

router.delete("/trucks/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteTruckParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [truck] = await db.delete(trucksTable).where(eq(trucksTable.id, params.data.id)).returning();
  if (!truck) {
    res.status(404).json({ error: "Truck not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
