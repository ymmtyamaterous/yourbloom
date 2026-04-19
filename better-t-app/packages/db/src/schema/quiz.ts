import { relations, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { user } from "./auth";
import { plant } from "./plant";

// ============================================================
// quiz_question
// ============================================================
export const quizQuestion = sqliteTable(
  "quiz_question",
  {
    id: text("id").primaryKey(),
    plantId: text("plant_id")
      .notNull()
      .references(() => plant.id, { onDelete: "cascade" }),
    mode: text("mode", { enum: ["flower_language", "name", "image"] }).notNull(),
    questionText: text("question_text").notNull(),
    imageUrl: text("image_url"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("quiz_question_plant_idx").on(table.plantId)],
);

// ============================================================
// quiz_choice
// ============================================================
export const quizChoice = sqliteTable(
  "quiz_choice",
  {
    id: text("id").primaryKey(),
    questionId: text("question_id")
      .notNull()
      .references(() => quizQuestion.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    isCorrect: integer("is_correct", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
  },
  (table) => [index("quiz_choice_question_idx").on(table.questionId)],
);

// ============================================================
// quiz_result
// ============================================================
export const quizResult = sqliteTable(
  "quiz_result",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    mode: text("mode", { enum: ["flower_language", "name", "image"] }).notNull(),
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    playedAt: integer("played_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
  },
  (table) => [index("quiz_result_user_idx").on(table.userId)],
);

// ============================================================
// quiz_result_answer
// ============================================================
export const quizResultAnswer = sqliteTable("quiz_result_answer", {
  id: text("id").primaryKey(),
  resultId: text("result_id")
    .notNull()
    .references(() => quizResult.id, { onDelete: "cascade" }),
  questionId: text("question_id")
    .notNull()
    .references(() => quizQuestion.id),
  choiceId: text("choice_id")
    .notNull()
    .references(() => quizChoice.id),
  isCorrect: integer("is_correct", { mode: "boolean" }).notNull().default(false),
});

// ============================================================
// Relations
// ============================================================
export const quizQuestionRelations = relations(quizQuestion, ({ one, many }) => ({
  plant: one(plant, { fields: [quizQuestion.plantId], references: [plant.id] }),
  choices: many(quizChoice),
  resultAnswers: many(quizResultAnswer),
}));

export const quizChoiceRelations = relations(quizChoice, ({ one }) => ({
  question: one(quizQuestion, { fields: [quizChoice.questionId], references: [quizQuestion.id] }),
}));

export const quizResultRelations = relations(quizResult, ({ one, many }) => ({
  user: one(user, { fields: [quizResult.userId], references: [user.id] }),
  answers: many(quizResultAnswer),
}));

export const quizResultAnswerRelations = relations(quizResultAnswer, ({ one }) => ({
  result: one(quizResult, { fields: [quizResultAnswer.resultId], references: [quizResult.id] }),
  question: one(quizQuestion, {
    fields: [quizResultAnswer.questionId],
    references: [quizQuestion.id],
  }),
  choice: one(quizChoice, { fields: [quizResultAnswer.choiceId], references: [quizChoice.id] }),
}));
