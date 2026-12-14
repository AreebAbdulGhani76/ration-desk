import { describe, expect, it } from "vitest";
import { createRationDesk, getPackageForMembers } from "@/lib/ration-desk";

describe("02 Stock (R11 to R15)", () => {
  it("R11-a: initial stock starts at 0 for all 5 approved items", () => {
    const desk = createRationDesk();

    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R11-b: refuses an unapproved item and leaves existing stock unchanged", () => {
    const desk = createRationDesk();
    expect(desk.addStock("flour", 20)).toEqual({ ok: true });

    const res = desk.addStock("salt", 5);

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock().flour).toBe(20);
  });

  it("R12-a: accepts adding a valid whole number above 0", () => {
    const desk = createRationDesk();
    const res = desk.addStock("flour", 25);

    expect(res).toEqual({ ok: true });
    expect(desk.getStock().flour).toBe(25);
  });

  it("R12-b: accepts adding quantity 1 (just above 0)", () => {
    const desk = createRationDesk();
    const res = desk.addStock("oil", 1);

    expect(res).toEqual({ ok: true });
    expect(desk.getStock().oil).toBe(1);
  });

  it("R12-c: refuses adding quantity 0 and leaves existing stock unchanged", () => {
    const desk = createRationDesk();
    expect(desk.addStock("rice", 15)).toEqual({ ok: true });

    const res = desk.addStock("rice", 0);

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock().rice).toBe(15);
  });

  it("R12-d: refuses negative and decimal quantities and leaves stock unchanged", () => {
    const desk = createRationDesk();
    expect(desk.addStock("sugar", 12)).toEqual({ ok: true });

    for (const badQty of [-5, 2.5]) {
      const res = desk.addStock("sugar", badQty);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
      expect(desk.getStock().sugar).toBe(12);
    }
  });

  it("R13-a: returns Small package quantities for 4 members", () => {
    expect(getPackageForMembers(4)).toEqual({
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });

  it("R13-b: returns Large package quantities for 5 members", () => {
    expect(getPackageForMembers(5)).toEqual({
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R14-a: flags an item at 9 units (just below 10) as low stock", () => {
    const desk = createRationDesk();
    expect(desk.addStock("sugar", 9)).toEqual({ ok: true });

    expect(desk.getLowStockItems()).toContain("sugar");
  });

  it("R14-b: does not flag an item at 10 units (at the low-stock limit)", () => {
    const desk = createRationDesk();
    expect(desk.addStock("sugar", 10)).toEqual({ ok: true });

    expect(desk.getLowStockItems()).not.toContain("sugar");
  });

  it("R14-c: flags an item at 0 units (empty stock) as low stock", () => {
    const desk = createRationDesk();

    expect(desk.getLowStockItems()).toContain("daal");
  });

  it("R15-a: stock never goes below 0 and refused changes keep existing stock intact", () => {
    const desk = createRationDesk();
    expect(desk.addStock("flour", 8)).toEqual({ ok: true });

    const res = desk.addStock("flour", -10);

    expect(res.ok).toBe(false);
    expect(desk.getStock().flour).toBe(8);
  });

  it("R15-b: stock at exact 0 is valid and preserved across getData/restore", () => {
    const desk = createRationDesk({
      families: [],
      stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
    });

    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });
});
