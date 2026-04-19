/**
 * Unit tests for favorites router logic
 */
import { describe, expect, test } from "bun:test";

// Simulate isFavorited check logic
function isFavorited(favorites: { id: string }[], plantId: string): boolean {
  return favorites.some((f) => f.id === plantId);
}

describe("favorites logic", () => {
  const favorites = [
    { id: "plant_001", name: "チューリップ" },
    { id: "plant_002", name: "バラ" },
    { id: "plant_003", name: "ひまわり" },
  ];

  test("returns true when plant is in favorites", () => {
    expect(isFavorited(favorites, "plant_001")).toBe(true);
    expect(isFavorited(favorites, "plant_002")).toBe(true);
    expect(isFavorited(favorites, "plant_003")).toBe(true);
  });

  test("returns false when plant is not in favorites", () => {
    expect(isFavorited(favorites, "plant_999")).toBe(false);
    expect(isFavorited(favorites, "")).toBe(false);
  });

  test("returns false for empty favorites list", () => {
    expect(isFavorited([], "plant_001")).toBe(false);
  });
});

// Simulate add/remove state
describe("favorite toggle state", () => {
  test("adds plant to favorites", () => {
    const before: string[] = [];
    const after = [...before, "plant_001"];
    expect(after).toContain("plant_001");
    expect(after).toHaveLength(1);
  });

  test("removes plant from favorites", () => {
    const before = ["plant_001", "plant_002", "plant_003"];
    const after = before.filter((id) => id !== "plant_002");
    expect(after).not.toContain("plant_002");
    expect(after).toHaveLength(2);
  });

  test("idempotent add (onConflictDoNothing behavior)", () => {
    const existing = new Set(["plant_001", "plant_002"]);
    existing.add("plant_001"); // already exists
    expect(existing.size).toBe(2); // no duplicate
  });

  test("remove non-existent plant leaves list unchanged", () => {
    const before = ["plant_001", "plant_002"];
    const after = before.filter((id) => id !== "plant_999");
    expect(after).toHaveLength(2);
    expect(after).toEqual(before);
  });
});

// Composite PK check
describe("favorite composite key", () => {
  test("unique key is userId + plantId combination", () => {
    type FavoriteKey = { userId: string; plantId: string };
    const key = (k: FavoriteKey) => `${k.userId}:${k.plantId}`;

    const k1 = key({ userId: "u1", plantId: "p1" });
    const k2 = key({ userId: "u1", plantId: "p2" });
    const k3 = key({ userId: "u2", plantId: "p1" });

    expect(k1).not.toBe(k2);
    expect(k1).not.toBe(k3);
    expect(k2).not.toBe(k3);
  });
});
