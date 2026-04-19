import { db } from "@better-t-app/db";
import * as schema from "@better-t-app/db/schema";
import { ORPCError } from "@orpc/server";
import { and, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { z } from "zod/v4";

import { adminProcedure, publicProcedure } from "../index";

export const PlantOutputSchema = z.object({
  id: z.string(),
  name: z.string(),
  nameEn: z.string().nullable(),
  nameScientific: z.string().nullable(),
  description: z.string(),
  imageUrl: z.string().nullable(),
  categories: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      type: z.enum(["family", "tag"]),
    }),
  ),
  flowerLanguages: z.array(
    z.object({
      id: z.string(),
      meaning: z.string(),
      color: z.string().nullable(),
    }),
  ),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export async function buildPlantOutput(plant: typeof schema.plant.$inferSelect) {
  const [categories, flowerLanguages] = await Promise.all([
    db
      .select({ id: schema.category.id, name: schema.category.name, type: schema.category.type })
      .from(schema.plantCategory)
      .innerJoin(schema.category, eq(schema.plantCategory.categoryId, schema.category.id))
      .where(eq(schema.plantCategory.plantId, plant.id)),
    db
      .select({
        id: schema.flowerLanguage.id,
        meaning: schema.flowerLanguage.meaning,
        color: schema.flowerLanguage.color,
      })
      .from(schema.flowerLanguage)
      .where(eq(schema.flowerLanguage.plantId, plant.id)),
  ]);

  return {
    id: plant.id,
    name: plant.name,
    nameEn: plant.nameEn ?? null,
    nameScientific: plant.nameScientific ?? null,
    description: plant.description,
    imageUrl: plant.imageUrl ?? null,
    categories,
    flowerLanguages,
    createdAt: plant.createdAt instanceof Date ? plant.createdAt.getTime() : (plant.createdAt as number),
    updatedAt: plant.updatedAt instanceof Date ? plant.updatedAt.getTime() : (plant.updatedAt as number),
  };
}

export const plantsRouter = {
  list: publicProcedure
    .input(
      z.object({
        page: z.number().int().min(1).default(1),
        limit: z.number().int().min(1).max(50).default(20),
        categoryId: z.string().optional(),
        keyword: z.string().optional(),
      }),
    )
    .output(
      z.object({
        items: z.array(PlantOutputSchema),
        total: z.number(),
        page: z.number(),
        totalPages: z.number(),
      }),
    )
    .handler(async ({ input }) => {
      const { page, limit, categoryId, keyword } = input;
      const offset = (page - 1) * limit;

      let plantIds: string[] | undefined;

      if (categoryId) {
        const rows = await db
          .select({ plantId: schema.plantCategory.plantId })
          .from(schema.plantCategory)
          .where(eq(schema.plantCategory.categoryId, categoryId));
        plantIds = rows.map((r) => r.plantId);
        if (plantIds.length === 0) {
          return { items: [], total: 0, page, totalPages: 0 };
        }
      }

      const baseWhere = and(
        eq(schema.plant.isDeleted, false),
        plantIds ? inArray(schema.plant.id, plantIds) : undefined,
        keyword
          ? or(
              ilike(schema.plant.name, `%${keyword}%`),
              ilike(schema.plant.description, `%${keyword}%`),
            )
          : undefined,
      );

      const [plants, [countRow]] = await Promise.all([
        db
          .select()
          .from(schema.plant)
          .where(baseWhere)
          .limit(limit)
          .offset(offset)
          .orderBy(schema.plant.createdAt),
        db
          .select({ count: sql<number>`count(*)` })
          .from(schema.plant)
          .where(baseWhere),
      ]);

      const total = Number(countRow?.count ?? 0);
      const items = await Promise.all(plants.map(buildPlantOutput));

      return { items, total, page, totalPages: Math.ceil(total / limit) };
    }),

  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .output(PlantOutputSchema)
    .handler(async ({ input }) => {
      const [plant] = await db
        .select()
        .from(schema.plant)
        .where(and(eq(schema.plant.id, input.id), eq(schema.plant.isDeleted, false)));

      if (!plant) {
        throw new ORPCError("NOT_FOUND", { message: "Plant not found" });
      }

      return buildPlantOutput(plant);
    }),

  create: adminProcedure
    .input(
      z.object({
        name: z.string().min(1),
        nameEn: z.string().optional(),
        nameScientific: z.string().optional(),
        description: z.string().min(1),
        imageUrl: z.string().optional(),
        categoryIds: z.array(z.string()),
        flowerLanguages: z.array(
          z.object({
            meaning: z.string().min(1),
            color: z.string().optional(),
          }),
        ),
      }),
    )
    .output(PlantOutputSchema)
    .handler(async ({ input }) => {
      const id = `plant_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      await db.insert(schema.plant).values({
        id,
        name: input.name,
        nameEn: input.nameEn,
        nameScientific: input.nameScientific,
        description: input.description,
        imageUrl: input.imageUrl,
      });

      if (input.categoryIds.length > 0) {
        await db.insert(schema.plantCategory).values(
          input.categoryIds.map((categoryId) => ({ plantId: id, categoryId })),
        );
      }

      if (input.flowerLanguages.length > 0) {
        await db.insert(schema.flowerLanguage).values(
          input.flowerLanguages.map((fl, i) => ({
            id: `fl_${id}_${i}`,
            plantId: id,
            meaning: fl.meaning,
            color: fl.color,
          })),
        );
      }

      const [plant] = await db.select().from(schema.plant).where(eq(schema.plant.id, id));
      if (!plant) throw new ORPCError("INTERNAL_SERVER_ERROR");
      return buildPlantOutput(plant);
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(1).optional(),
        nameEn: z.string().optional(),
        nameScientific: z.string().optional(),
        description: z.string().min(1).optional(),
        imageUrl: z.string().optional(),
        categoryIds: z.array(z.string()).optional(),
        flowerLanguages: z
          .array(
            z.object({
              meaning: z.string().min(1),
              color: z.string().optional(),
            }),
          )
          .optional(),
      }),
    )
    .output(PlantOutputSchema)
    .handler(async ({ input }) => {
      const { id, categoryIds, flowerLanguages, ...fields } = input;

      const [existing] = await db
        .select()
        .from(schema.plant)
        .where(and(eq(schema.plant.id, id), eq(schema.plant.isDeleted, false)));
      if (!existing) throw new ORPCError("NOT_FOUND", { message: "Plant not found" });

      if (Object.keys(fields).length > 0) {
        await db.update(schema.plant).set(fields).where(eq(schema.plant.id, id));
      }

      if (categoryIds !== undefined) {
        await db.delete(schema.plantCategory).where(eq(schema.plantCategory.plantId, id));
        if (categoryIds.length > 0) {
          await db
            .insert(schema.plantCategory)
            .values(categoryIds.map((categoryId) => ({ plantId: id, categoryId })));
        }
      }

      if (flowerLanguages !== undefined) {
        await db.delete(schema.flowerLanguage).where(eq(schema.flowerLanguage.plantId, id));
        if (flowerLanguages.length > 0) {
          await db.insert(schema.flowerLanguage).values(
            flowerLanguages.map((fl, i) => ({
              id: `fl_${id}_${i}_${Date.now()}`,
              plantId: id,
              meaning: fl.meaning,
              color: fl.color,
            })),
          );
        }
      }

      const [plant] = await db.select().from(schema.plant).where(eq(schema.plant.id, id));
      if (!plant) throw new ORPCError("INTERNAL_SERVER_ERROR");
      return buildPlantOutput(plant);
    }),

  delete: adminProcedure
    .input(z.object({ id: z.string() }))
    .output(z.object({ success: z.literal(true) }))
    .handler(async ({ input }) => {
      const [existing] = await db
        .select()
        .from(schema.plant)
        .where(and(eq(schema.plant.id, input.id), eq(schema.plant.isDeleted, false)));
      if (!existing) throw new ORPCError("NOT_FOUND", { message: "Plant not found" });

      await db
        .update(schema.plant)
        .set({ isDeleted: true })
        .where(eq(schema.plant.id, input.id));

      return { success: true as const };
    }),
};
