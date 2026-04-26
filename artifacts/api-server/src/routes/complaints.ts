import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, complaintsTable } from "@workspace/db";
import {
  ListComplaintsQueryParams,
  ListComplaintsResponse,
  CreateComplaintBody,
  GetComplaintParams,
  GetComplaintResponse,
  UpdateComplaintParams,
  UpdateComplaintBody,
  UpdateComplaintResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/complaints", async (req, res): Promise<void> => {
  const params = ListComplaintsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [];
  if (params.data.status) {
    conditions.push(eq(complaintsTable.status, params.data.status));
  }
  if (params.data.binId != null) {
    conditions.push(eq(complaintsTable.binId, params.data.binId));
  }

  const complaints = conditions.length > 0
    ? await db.select().from(complaintsTable).where(and(...conditions))
    : await db.select().from(complaintsTable);

  res.json(ListComplaintsResponse.parse(complaints));
});

router.post("/complaints", async (req, res): Promise<void> => {
  const parsed = CreateComplaintBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [complaint] = await db.insert(complaintsTable).values({
    binId: parsed.data.binId ?? null,
    citizenName: parsed.data.citizenName,
    citizenEmail: parsed.data.citizenEmail,
    type: parsed.data.type as any,
    description: parsed.data.description,
    status: "open",
    imageUrl: parsed.data.imageUrl ?? null,
  }).returning();

  res.status(201).json(GetComplaintResponse.parse(complaint));
});

router.get("/complaints/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetComplaintParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [complaint] = await db.select().from(complaintsTable).where(eq(complaintsTable.id, params.data.id));
  if (!complaint) {
    res.status(404).json({ error: "Complaint not found" });
    return;
  }

  res.json(GetComplaintResponse.parse(complaint));
});

router.patch("/complaints/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateComplaintParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateComplaintBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [complaint] = await db.update(complaintsTable).set({
    status: parsed.data.status as any,
  }).where(eq(complaintsTable.id, params.data.id)).returning();

  if (!complaint) {
    res.status(404).json({ error: "Complaint not found" });
    return;
  }

  res.json(UpdateComplaintResponse.parse(complaint));
});

export default router;
