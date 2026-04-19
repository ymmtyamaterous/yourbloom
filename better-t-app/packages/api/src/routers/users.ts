import { db } from "@better-t-app/db";
import * as schema from "@better-t-app/db/schema";
import { ORPCError } from "@orpc/server";
import { eq, sql } from "drizzle-orm";
import { z } from "zod/v4";

import { adminProcedure } from "../index";

export const usersRouter = {
  list: adminProcedure
    .input(
      z.object({
        page: z.number().int().min(1).default(1),
        limit: z.number().int().min(1).max(100).default(20),
      }),
    )
    .output(
      z.object({
        items: z.array(
          z.object({
            id: z.string(),
            name: z.string(),
            email: z.string(),
            role: z.enum(["user", "admin"]),
            createdAt: z.number(),
          }),
        ),
        total: z.number(),
      }),
    )
    .handler(async ({ input }) => {
      const { page, limit } = input;
      const offset = (page - 1) * limit;

      const [users, [countRow]] = await Promise.all([
        db
          .select({
            id: schema.user.id,
            name: schema.user.name,
            email: schema.user.email,
            role: schema.user.role,
            createdAt: schema.user.createdAt,
          })
          .from(schema.user)
          .limit(limit)
          .offset(offset)
          .orderBy(schema.user.createdAt),
        db.select({ count: sql<number>`count(*)` }).from(schema.user),
      ]);

      return {
        items: users.map((u) => ({
          ...u,
          createdAt:
            u.createdAt instanceof Date ? u.createdAt.getTime() : (u.createdAt as number),
        })),
        total: Number(countRow?.count ?? 0),
      };
    }),

  updateRole: adminProcedure
    .input(z.object({ userId: z.string(), role: z.enum(["user", "admin"]) }))
    .output(z.object({ success: z.literal(true) }))
    .handler(async ({ input }) => {
      const [existing] = await db
        .select()
        .from(schema.user)
        .where(eq(schema.user.id, input.userId));
      if (!existing) throw new ORPCError("NOT_FOUND", { message: "User not found" });

      await db
        .update(schema.user)
        .set({ role: input.role })
        .where(eq(schema.user.id, input.userId));

      return { success: true as const };
    }),
};
