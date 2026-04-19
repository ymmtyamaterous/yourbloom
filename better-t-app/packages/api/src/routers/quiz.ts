import { db } from "@better-t-app/db";
import * as schema from "@better-t-app/db/schema";
import { ORPCError } from "@orpc/server";
import { and, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod/v4";

import { protectedProcedure, publicProcedure } from "../index";

const QuizModeSchema = z.enum(["flower_language", "name", "image"]);

export const quizRouter = {
  start: publicProcedure
    .input(
      z.object({
        mode: QuizModeSchema,
        count: z.number().int().min(1).max(20).default(10),
        categoryId: z.string().optional(),
      }),
    )
    .output(
      z.object({
        sessionId: z.string(),
        questions: z.array(
          z.object({
            id: z.string(),
            questionText: z.string(),
            imageUrl: z.string().nullable(),
            choices: z.array(z.object({ id: z.string(), text: z.string() })),
          }),
        ),
      }),
    )
    .handler(async ({ input }) => {
      const { mode, count, categoryId } = input;

      let plantIds: string[] | undefined;
      if (categoryId) {
        const rows = await db
          .select({ plantId: schema.plantCategory.plantId })
          .from(schema.plantCategory)
          .where(eq(schema.plantCategory.categoryId, categoryId));
        plantIds = rows.map((r) => r.plantId);
      }

      const questionRows = await db
        .select()
        .from(schema.quizQuestion)
        .innerJoin(schema.plant, eq(schema.quizQuestion.plantId, schema.plant.id))
        .where(
          and(
            eq(schema.quizQuestion.mode, mode),
            eq(schema.plant.isDeleted, false),
            plantIds ? inArray(schema.quizQuestion.plantId, plantIds) : undefined,
          ),
        )
        .orderBy(sql`RANDOM()`)
        .limit(count);

      if (questionRows.length === 0) {
        throw new ORPCError("NOT_FOUND", { message: "No questions found for this mode" });
      }

      const questionIds = questionRows.map((r) => r.quiz_question.id);
      const allChoices = await db
        .select()
        .from(schema.quizChoice)
        .where(inArray(schema.quizChoice.questionId, questionIds));

      const sessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      const questions = questionRows.map((r) => {
        const q = r.quiz_question;
        const choices = allChoices
          .filter((c) => c.questionId === q.id)
          .sort(() => Math.random() - 0.5)
          .map((c) => ({ id: c.id, text: c.text }));
        return {
          id: q.id,
          questionText: q.questionText,
          imageUrl: q.imageUrl ?? null,
          choices,
        };
      });

      return { sessionId, questions };
    }),

  submit: publicProcedure
    .input(
      z.object({
        sessionId: z.string(),
        mode: QuizModeSchema,
        answers: z.array(
          z.object({
            questionId: z.string(),
            choiceId: z.string(),
          }),
        ),
      }),
    )
    .output(
      z.object({
        score: z.number(),
        total: z.number(),
        details: z.array(
          z.object({
            questionId: z.string(),
            correct: z.boolean(),
            correctChoiceId: z.string(),
            plantId: z.string(),
          }),
        ),
      }),
    )
    .handler(async ({ input, context }) => {
      const { answers, mode } = input;

      const questionIds = answers.map((a) => a.questionId);
      const questions = await db
        .select()
        .from(schema.quizQuestion)
        .where(inArray(schema.quizQuestion.id, questionIds));

      const allChoices = await db
        .select()
        .from(schema.quizChoice)
        .where(inArray(schema.quizChoice.questionId, questionIds));

      const details = answers.map((a) => {
        const correctChoice = allChoices.find(
          (c) => c.questionId === a.questionId && c.isCorrect,
        );
        const selectedChoice = allChoices.find((c) => c.id === a.choiceId);
        const correct = selectedChoice?.isCorrect ?? false;
        const question = questions.find((q) => q.id === a.questionId);
        return {
          questionId: a.questionId,
          correct,
          correctChoiceId: correctChoice?.id ?? "",
          plantId: question?.plantId ?? "",
        };
      });

      const score = details.filter((d) => d.correct).length;
      const total = answers.length;

      // ログイン済みなら履歴保存
      if (context.session?.user) {
        const resultId = `qr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        await db.insert(schema.quizResult).values({
          id: resultId,
          userId: context.session.user.id,
          mode,
          score,
          total,
        });
        await db.insert(schema.quizResultAnswer).values(
          answers.map((a, i) => ({
            id: `qra_${resultId}_${i}`,
            resultId,
            questionId: a.questionId,
            choiceId: a.choiceId,
            isCorrect: details[i]?.correct ?? false,
          })),
        );
      }

      return { score, total, details };
    }),

  history: protectedProcedure
    .input(
      z.object({
        page: z.number().int().min(1).default(1),
        limit: z.number().int().min(1).max(50).default(20),
      }),
    )
    .output(
      z.object({
        items: z.array(
          z.object({
            id: z.string(),
            mode: z.string(),
            score: z.number(),
            total: z.number(),
            playedAt: z.number(),
          }),
        ),
        total: z.number(),
      }),
    )
    .handler(async ({ input, context }) => {
      const { page, limit } = input;
      const offset = (page - 1) * limit;
      const userId = context.session.user.id;

      const [results, [countRow]] = await Promise.all([
        db
          .select()
          .from(schema.quizResult)
          .where(eq(schema.quizResult.userId, userId))
          .orderBy(schema.quizResult.playedAt)
          .limit(limit)
          .offset(offset),
        db
          .select({ count: sql<number>`count(*)` })
          .from(schema.quizResult)
          .where(eq(schema.quizResult.userId, userId)),
      ]);

      return {
        items: results.map((r) => ({
          id: r.id,
          mode: r.mode,
          score: r.score,
          total: r.total,
          playedAt: r.playedAt instanceof Date ? r.playedAt.getTime() : (r.playedAt as number),
        })),
        total: Number(countRow?.count ?? 0),
      };
    }),
};
