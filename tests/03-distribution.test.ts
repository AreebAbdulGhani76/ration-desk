import { describe, expect, it } from "vitest";
import { createRationDesk, type Item } from "@/lib/ration-desk";

function stockUp(
  desk: ReturnType<typeof createRationDesk>,
  quantities: Partial<Record<Item, number>> = {},
) {
  const defaults: Record<Item, number> = {
    flour: 50,
    rice: 50,
    sugar: 50,
    oil: 50,
    daal: 50,
    ...quantities,
  };
  for (const [item, qty] of Object.entries(defaults)) {
    if (qty > 0) {
      expect(desk.addStock(item, qty)).toEqual({ ok: true });
    }
  }
}

describe("03 Distribution Day (R16 to R21)", () => {
  it("R16-a: distributes ration to an eligible family with sufficient stock", () => {
    const desk = createRationDesk();
    expect(
      desk.registerFamily({
        name: "Tariq Mahmood",
        cnic: "42101-1234567-1",
        phone: "03001234567",
        area: "Orangi",
        members: 4,
        income: 24000,
      }),
    ).toEqual({ ok: true, status: "eligible" });
    stockUp(desk, { flour: 25, rice: 15, sugar: 10, oil: 10, daal: 10 });

    const res = desk.distribute("42101-1234567-1", "2026-12-14");

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.slip.length).toBeGreaterThan(0);
      expect(res.package).toEqual({
        flour: 10,
        rice: 5,
        sugar: 2,
        oil: 2,
        daal: 2,
      });
    }
  });

  it("R16-b: refuses a review family and leaves stock unchanged", () => {
    const desk = createRationDesk();
    expect(
      desk.registerFamily({
        name: "Sadia Bibi",
        cnic: "42101-2345678-2",
        phone: "03001234568",
        area: "Korangi",
        members: 4,
        income: 40000,
      }),
    ).toEqual({ ok: true, status: "review" });
    stockUp(desk);

    const res = desk.distribute("42101-2345678-2", "2026-12-14");

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual({
      flour: 50,
      rice: 50,
      sugar: 50,
      oil: 50,
      daal: 50,
    });
  });

  it("R16-c: refuses a not_eligible family and leaves stock unchanged", () => {
    const desk = createRationDesk();
    expect(
      desk.registerFamily({
        name: "Kamran Ali",
        cnic: "42101-3456789-3",
        phone: "03001234569",
        area: "Malir",
        members: 4,
        income: 60000,
      }),
    ).toEqual({ ok: true, status: "not_eligible" });
    stockUp(desk);

    const res = desk.distribute("42101-3456789-3", "2026-12-14");

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual({
      flour: 50,
      rice: 50,
      sugar: 50,
      oil: 50,
      daal: 50,
    });
  });

  it("R17-a: refuses an unregistered CNIC and leaves stock unchanged", () => {
    const desk = createRationDesk();
    stockUp(desk);

    const res = desk.distribute("42101-9999999-9", "2026-12-14");

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual({
      flour: 50,
      rice: 50,
      sugar: 50,
      oil: 50,
      daal: 50,
    });
  });

  it("R18-a: refuses a second distribution for the same family in the same month", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    stockUp(desk);

    const first = desk.distribute("42101-1234567-1", "2026-12-05");
    expect(first.ok).toBe(true);
    const stockAfterFirst = desk.getStock();

    const second = desk.distribute("42101-1234567-1", "2026-12-20");

    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(stockAfterFirst);
  });

  it("R18-b: allows distribution for the same family in a new month", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    stockUp(desk);

    expect(desk.distribute("42101-1234567-1", "2026-12-05").ok).toBe(true);

    const nextMonth = desk.distribute("42101-1234567-1", "2027-01-03");
    expect(nextMonth.ok).toBe(true);
  });

  it("R19-a: refuses Small package when flour is short (9 vs 10) and changes nothing", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    stockUp(desk, { flour: 9, rice: 50, sugar: 50, oil: 50, daal: 50 });

    const res = desk.distribute("42101-1234567-1", "2026-12-14");

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual({
      flour: 9,
      rice: 50,
      sugar: 50,
      oil: 50,
      daal: 50,
    });
  });

  it("R19-b: refuses Large package when oil is short (3 vs 4) and changes nothing", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Nadia Khan",
      cnic: "42201-7654321-3",
      phone: "03121234567",
      area: "Lyari",
      members: 5,
      income: 30000,
    });
    stockUp(desk, { flour: 50, rice: 50, sugar: 50, oil: 3, daal: 50 });

    const res = desk.distribute("42201-7654321-3", "2026-12-14");

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual({
      flour: 50,
      rice: 50,
      sugar: 50,
      oil: 3,
      daal: 50,
    });
  });

  it("R20-a: deducts Small package quantities and updates low-stock warnings", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    stockUp(desk, { flour: 25, rice: 15, sugar: 10, oil: 12, daal: 10 });

    const res = desk.distribute("42101-1234567-1", "2026-12-14");

    expect(res.ok).toBe(true);
    expect(desk.getStock()).toEqual({
      flour: 15,
      rice: 10,
      sugar: 8,
      oil: 10,
      daal: 8,
    });
    expect(desk.getLowStockItems()).toEqual(
      expect.arrayContaining(["sugar", "daal"]),
    );
    expect(desk.getLowStockItems()).not.toContain("flour");
    expect(desk.getLowStockItems()).not.toContain("rice");
    expect(desk.getLowStockItems()).not.toContain("oil");
  });

  it("R20-b: deducts Large package to exact 0 and flags all 5 items as low stock", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Nadia Khan",
      cnic: "42201-7654321-3",
      phone: "03121234567",
      area: "Lyari",
      members: 5,
      income: 30000,
    });
    stockUp(desk, { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });

    const res = desk.distribute("42201-7654321-3", "2026-12-14");

    expect(res.ok).toBe(true);
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
    expect(desk.getLowStockItems()).toHaveLength(5);
  });

  it("R21-a: generates distinct non-empty slip numbers for consecutive distributions", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    desk.registerFamily({
      name: "Nadia Khan",
      cnic: "42201-7654321-3",
      phone: "03121234567",
      area: "Lyari",
      members: 5,
      income: 30000,
    });
    stockUp(desk);

    const first = desk.distribute("42101-1234567-1", "2026-12-14");
    const second = desk.distribute("42201-7654321-3", "2026-12-14");

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (first.ok && second.ok) {
      expect(first.slip.length).toBeGreaterThan(0);
      expect(second.slip.length).toBeGreaterThan(0);
      expect(first.slip).not.toBe(second.slip);
    }
  });

  it("R21-b: does not issue a slip number when distribution is refused", () => {
    const desk = createRationDesk();
    stockUp(desk);

    const res = desk.distribute("42101-9999999-9", "2026-12-14");

    expect(res.ok).toBe(false);
    expect("slip" in res).toBe(false);
  });
});
