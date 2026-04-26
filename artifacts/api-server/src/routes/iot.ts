import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, binsTable, alertsTable } from "@workspace/db";
import {
  SubmitIotDataBody,
  SubmitIotDataResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/iot/data", async (req, res): Promise<void> => {
  const parsed = SubmitIotDataBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { deviceId, fillLevel } = parsed.data;

  const [bin] = await db.select().from(binsTable).where(eq(binsTable.deviceId, deviceId));

  if (!bin) {
    res.status(404).json({ error: `No bin found with deviceId: ${deviceId}` });
    return;
  }

  let newStatus: "empty" | "half" | "full" | "overflow" = "empty";
  let newPriority: "low" | "medium" | "high" = "low";

  if (fillLevel >= 100) {
    newStatus = "overflow";
    newPriority = "high";
  } else if (fillLevel >= 80) {
    newStatus = "full";
    newPriority = "high";
  } else if (fillLevel >= 40) {
    newStatus = "half";
    newPriority = "medium";
  }

  await db.update(binsTable).set({
    fillLevel,
    status: newStatus,
    priority: newPriority,
  }).where(eq(binsTable.id, bin.id));

  let alertTriggered = false;

  if (fillLevel >= 80) {
    const alertType = fillLevel >= 100 ? "bin_overflow" : "bin_full";
    const alertPriority = fillLevel >= 100 ? "critical" : "high";
    const alertMsg = fillLevel >= 100
      ? `Bin ${bin.location} is overflowing (${fillLevel}% full)`
      : `Bin ${bin.location} is ${fillLevel}% full — collection needed`;

    await db.insert(alertsTable).values({
      binId: bin.id,
      type: alertType,
      message: alertMsg,
      priority: alertPriority,
      resolved: false,
    });

    alertTriggered = true;
  }

  res.json(SubmitIotDataResponse.parse({
    binId: bin.id,
    status: newStatus,
    alertTriggered,
    message: alertTriggered
      ? `Alert triggered: bin at ${bin.location} needs attention`
      : `Data received for bin at ${bin.location}`,
  }));
});

export default router;
