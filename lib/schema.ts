import { boolean, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { ProductId, Status, Urgency } from "./products";

// Zrcadlí migrations/*.sql – tabulky se zakládají migracemi, ne Drizzlem.

export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  product: text("product").$type<ProductId>().notNull(),
  status: text("status").$type<Status>().notNull().default("nova"),
  channel: text("channel").notNull().default("direct"),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  problemDescription: text("problem_description").notNull(),
  durationOfIssue: text("duration_of_issue").notNull(),
  urgency: text("urgency").$type<Urgency>().notNull(),
  locationArea: text("location_area").notNull(),
  preferredTimes: text("preferred_times").notNull(),
  assignedPhysio: text("assigned_physio"),
  notes: text("notes"),
  satisfaction: integer("satisfaction"),
  boughtPackage: boolean("bought_package"),
});

export type Lead = typeof leads.$inferSelect;
