import { db } from "@better-t-app/db";
import * as schema from "@better-t-app/db/schema";
import { ORPCError } from "@orpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod/v4";

import { adminProcedure, publicProcedure } from "../index";

const CategoryOutputSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(["family", "tag"]),
});

export const categoriesRouter = {
  list: publicProcedure
    .output(z.array(CategoryOutputSchema))
    .handler(async () => {
      return db.select({ id: schema.category.id, name: schema.category.name, type: schema.category.type }).from(schema.category).orderBy(schema.category.name);
    }),

  create: adminProcedure
    .input(z.object({ name: z.string().min(1), type: z.enum(["family", "tag"]) }))
    .output(CategoryOutputSchema)
    .handler(async ({ input }) => {
      const id = `cat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      await db.insert(schema.category).values({ id, name: input.name, type: input.type });
      const [cat] = await db
        .select({ id: schema.category.id, name: schema.category.name, type: schema.category.type })
        .from(schema.category)
        .where(eq(schema.category.id, id));
      if (!cat) throw new ORPCError("INTERNAL_SERVER_ERROR");
      return cat;
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(1).optional(),
        type: z.enum(["family", "tag"]).optional(),
      }),
    )
    .output(CategoryOutputSchema)
    .handler(async ({ input }) => {
      const { id, ...fields } = input;
      const [existing] = await db
        .select()
        .from(schema.category)
        .where(eq(schema.category.id, id));
      if (!existing) throw new ORPCError("NOT_FOUND", { message: "Category not found" });

      await db.update(schema.category).set(fields).where(eq(schema.category.id, id));
      const [cat] = await db
        .select({ id: schema.category.id, name: schema.category.name, type: schema.category.type })
        .from(schema.category)
        .where(eq(schema.category.id, id));
      if (!cat) throw new ORPCError("INTERNAL_SERVER_ERROR");
      return cat;
    }),

  delete: adminProcedure
    .input(z.object({ id: z.string() }))
    .output(z.object({ success: z.literal(true) }))
    .handler(async ({ input }) => {
      const [existing] = await db
        .select()
        .from(schema.category)
        .where(eq(schema.category.id, input.id));
      if (!existing) throw new ORPCError("NOT_FOUND", { message: "Category not found" });

      await db.delete(schema.category).where(eq(schema.category.id, input.id));
      return { success: true as const };
    }),
};
