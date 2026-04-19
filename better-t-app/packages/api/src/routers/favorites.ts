import { db } from "@better-t-app/db";
import * as schema from "@better-t-app/db/schema";
import { ORPCError } from "@orpc/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod/v4";

import { protectedProcedure } from "../index";
import { buildPlantOutput, PlantOutputSchema } from "./plants";

export const favoritesRouter = {
  list: protectedProcedure
    .output(z.array(PlantOutputSchema))
    .handler(async ({ context }) => {
      const userId = context.session.user.id;
      const rows = await db
        .select({ plant: schema.plant })
        .from(schema.favorite)
        .innerJoin(schema.plant, eq(schema.favorite.plantId, schema.plant.id))
        .where(and(eq(schema.favorite.userId, userId), eq(schema.plant.isDeleted, false)));
      return Promise.all(rows.map((r) => buildPlantOutput(r.plant)));
    }),

  add: protectedProcedure
    .input(z.object({ plantId: z.string() }))
    .output(z.object({ success: z.literal(true) }))
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;
      const [plant] = await db
        .select()
        .from(schema.plant)
        .where(and(eq(schema.plant.id, input.plantId), eq(schema.plant.isDeleted, false)));
      if (!plant) throw new ORPCError("NOT_FOUND", { message: "Plant not found" });

      await db
        .insert(schema.favorite)
        .values({ userId, plantId: input.plantId })
        .onConflictDoNothing();
      return { success: true as const };
    }),

  remove: protectedProcedure
    .input(z.object({ plantId: z.string() }))
    .output(z.object({ success: z.literal(true) }))
    .handler(async ({ input, context }) => {
      const userId = context.session.user.id;
      await db
        .delete(schema.favorite)
        .where(and(eq(schema.favorite.userId, userId), eq(schema.favorite.plantId, input.plantId)));
      return { success: true as const };
    }),
};
