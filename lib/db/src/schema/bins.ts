import { pgTable, text, serial, timestamp, integer, real, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const binStatusEnum = pgEnum("bin_status", ["empty", "half", "full", "overflow"]);
export const binPriorityEnum = pgEnum("bin_priority", ["low", "medium", "high"]);

export const binsTable = pgTable("bins", {
  id: serial("id").primaryKey(),
  deviceId: text("device_id").notNull().unique(),
  location: text("location").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  fillLevel: integer("fill_level").notNull().default(0),
  status: binStatusEnum("status").notNull().default("empty"),
  priority: binPriorityEnum("priority").notNull().default("low"),
  driverId: integer("driver_id"),
  lastCollectedAt: timestamp("last_collected_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertBinSchema = createInsertSchema(binsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBin = z.infer<typeof insertBinSchema>;
export type Bin = typeof binsTable.$inferSelect;
