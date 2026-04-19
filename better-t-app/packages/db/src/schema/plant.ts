import { relations, sql } from "drizzle-orm";
import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { user } from "./auth";

// ============================================================
// plant
// ============================================================
export const plant = sqliteTable(
  "plant",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    nameEn: text("name_en"),
    nameScientific: text("name_scientific"),
    description: text("description").notNull(),
    imageUrl: text("image_url"),
    isDeleted: integer("is_deleted", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("plant_name_idx").on(table.name)],
);

// ============================================================
// category
// ============================================================
export const category = sqliteTable("category", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type", { enum: ["family", "tag"] }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
});

// ============================================================
// plant_category (junction)
// ============================================================
export const plantCategory = sqliteTable(
  "plant_category",
  {
    plantId: text("plant_id")
      .notNull()
      .references(() => plant.id, { onDelete: "cascade" }),
    categoryId: text("category_id")
      .notNull()
      .references(() => category.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.plantId, table.categoryId] })],
);

// ============================================================
// flower_language
// ============================================================
export const flowerLanguage = sqliteTable("flower_language", {
  id: text("id").primaryKey(),
  plantId: text("plant_id")
    .notNull()
    .references(() => plant.id, { onDelete: "cascade" }),
  meaning: text("meaning").notNull(),
  color: text("color"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
});

// ============================================================
// favorite
// ============================================================
export const favorite = sqliteTable(
  "favorite",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    plantId: text("plant_id")
      .notNull()
      .references(() => plant.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.plantId] })],
);

// ============================================================
// Relations
// ============================================================
export const plantRelations = relations(plant, ({ many }) => ({
  categories: many(plantCategory),
  flowerLanguages: many(flowerLanguage),
  favorites: many(favorite),
}));

export const categoryRelations = relations(category, ({ many }) => ({
  plants: many(plantCategory),
}));

export const plantCategoryRelations = relations(plantCategory, ({ one }) => ({
  plant: one(plant, { fields: [plantCategory.plantId], references: [plant.id] }),
  category: one(category, { fields: [plantCategory.categoryId], references: [category.id] }),
}));

export const flowerLanguageRelations = relations(flowerLanguage, ({ one }) => ({
  plant: one(plant, { fields: [flowerLanguage.plantId], references: [plant.id] }),
}));

export const favoriteRelations = relations(favorite, ({ one }) => ({
  user: one(user, { fields: [favorite.userId], references: [user.id] }),
  plant: one(plant, { fields: [favorite.plantId], references: [plant.id] }),
}));
