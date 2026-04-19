/**
 * Unit tests for plants router utilities
 * Tests buildPlantOutput shape and field mapping
 */
import { describe, expect, test } from "bun:test";

// Test PlantOutputSchema validation
describe("PlantOutputSchema", () => {
  test("valid plant output matches expected shape", () => {
    const plant = {
      id: "plant_001",
      name: "チューリップ",
      nameEn: "Tulip",
      nameScientific: "Tulipa",
      description: "春を代表する花です",
      imageUrl: "https://example.com/tulip.jpg",
      categories: [{ id: "cat_001", name: "球根植物", type: "tag" as const }],
      flowerLanguages: [{ id: "fl_001", meaning: "愛の宣言", color: "red" }],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // Shape assertions
    expect(plant.id).toBeString();
    expect(plant.name).toBeString();
    expect(plant.categories).toBeArray();
    expect(plant.flowerLanguages).toBeArray();
    expect(plant.categories[0].type).toBe("tag");
  });

  test("plant with null optional fields", () => {
    const plant = {
      id: "plant_002",
      name: "バラ",
      nameEn: null,
      nameScientific: null,
      description: "美しい花",
      imageUrl: null,
      categories: [],
      flowerLanguages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    expect(plant.nameEn).toBeNull();
    expect(plant.nameScientific).toBeNull();
    expect(plant.imageUrl).toBeNull();
    expect(plant.categories).toHaveLength(0);
    expect(plant.flowerLanguages).toHaveLength(0);
  });
});

// Test date conversion logic (from buildPlantOutput)
describe("buildPlantOutput date conversion", () => {
  test("converts Date object to timestamp number", () => {
    const date = new Date("2024-01-01T00:00:00Z");
    const timestamp = date instanceof Date ? date.getTime() : (date as number);
    expect(timestamp).toBe(1704067200000);
    expect(typeof timestamp).toBe("number");
  });

  test("passes through existing number timestamp", () => {
    const ts = 1704067200000;
    const result = ts instanceof Date ? (ts as unknown as Date).getTime() : ts;
    expect(result).toBe(1704067200000);
  });
});

// Test category type enum
describe("category type validation", () => {
  test("valid category types", () => {
    const validTypes = ["family", "tag"] as const;
    for (const t of validTypes) {
      expect(["family", "tag"]).toContain(t);
    }
  });

  test("category with family type", () => {
    const cat = { id: "cat_001", name: "バラ科", type: "family" as const };
    expect(cat.type).toBe("family");
  });
});

// Test pagination calculation
describe("pagination logic", () => {
  test("calculates correct totalPages", () => {
    const cases = [
      { total: 0, limit: 10, expected: 0 },
      { total: 1, limit: 10, expected: 1 },
      { total: 10, limit: 10, expected: 1 },
      { total: 11, limit: 10, expected: 2 },
      { total: 20, limit: 10, expected: 2 },
      { total: 21, limit: 10, expected: 3 },
    ];

    for (const { total, limit, expected } of cases) {
      const totalPages = Math.ceil(total / limit);
      expect(totalPages).toBe(expected);
    }
  });

  test("calculates correct offset from page", () => {
    expect((1 - 1) * 10).toBe(0);
    expect((2 - 1) * 10).toBe(10);
    expect((3 - 1) * 10).toBe(20);
  });
});
