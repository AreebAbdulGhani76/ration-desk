import { describe, expect, it } from "vitest";
import { createRationDesk, formatMonthlyReportCsv } from "@/lib/ration-desk";

function seedStock(desk: ReturnType<typeof createRationDesk>) {
  for (const item of ["flour", "rice", "sugar", "oil", "daal"] as const) {
    expect(desk.addStock(item, 200)).toEqual({ ok: true });
  }
}

describe("04 Monthly Report (R22 to R26)", () => {
  it("R22-a: counts only families served in the selected month and excludes previous months", () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    desk.registerFamily({
      name: "Nadia Khan",
      cnic: "42101-2222222-2",
      phone: "03002222222",
      area: "Lyari",
      members: 5,
      income: 30000,
    });
    desk.registerFamily({
      name: "Bilal Ahmed",
      cnic: "42101-3333333-3",
      phone: "03003333333",
      area: "Malir",
      members: 3,
      income: 18000,
    });

    expect(desk.distribute("42101-1111111-1", "2026-12-05").ok).toBe(true);
    expect(desk.distribute("42101-2222222-2", "2026-12-14").ok).toBe(true);
    expect(desk.distribute("42101-3333333-3", "2026-11-28").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(2);
  });

  it("R22-b: returns 0 families served when no ration was distributed in the selected month", () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    expect(desk.distribute("42101-1111111-1", "2026-12-05").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-10");

    expect(report.familiesServed).toBe(0);
  });

  it("R23-a: shows counts for all 5 approved areas including 0 for unserved areas", () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    desk.registerFamily({
      name: "Salma Bibi",
      cnic: "42101-2222222-2",
      phone: "03002222222",
      area: "Orangi",
      members: 3,
      income: 18000,
    });
    desk.registerFamily({
      name: "Nadia Khan",
      cnic: "42101-3333333-3",
      phone: "03003333333",
      area: "Lyari",
      members: 5,
      income: 30000,
    });

    expect(desk.distribute("42101-1111111-1", "2026-12-05").ok).toBe(true);
    expect(desk.distribute("42101-2222222-2", "2026-12-10").ok).toBe(true);
    expect(desk.distribute("42101-3333333-3", "2026-12-14").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 2,
      Korangi: 0,
      Lyari: 1,
      Malir: 0,
    });
  });

  it("R24-a: sums stock used for all 5 items in the selected month only", () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Small Family",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    desk.registerFamily({
      name: "Large Family",
      cnic: "42101-2222222-2",
      phone: "03002222222",
      area: "Lyari",
      members: 5,
      income: 30000,
    });
    desk.registerFamily({
      name: "November Family",
      cnic: "42101-3333333-3",
      phone: "03003333333",
      area: "Malir",
      members: 2,
      income: 12000,
    });

    expect(desk.distribute("42101-1111111-1", "2026-12-05").ok).toBe(true);
    expect(desk.distribute("42101-2222222-2", "2026-12-14").ok).toBe(true);
    expect(desk.distribute("42101-3333333-3", "2026-11-20").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R24-b: returns 0 for all 5 stock items when no ration was distributed", () => {
    const desk = createRationDesk();
    const report = desk.getMonthlyReport("2026-10");

    expect(report.stockUsed).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R25-a: lists only unserved eligible families and excludes review and not_eligible", () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    desk.registerFamily({
      name: "Nadia Khan",
      cnic: "42101-2222222-2",
      phone: "03002222222",
      area: "Korangi",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "Review Family",
      cnic: "42101-3333333-3",
      phone: "03003333333",
      area: "Malir",
      members: 4,
      income: 40000,
    });
    desk.registerFamily({
      name: "Ineligible Family",
      cnic: "42101-4444444-4",
      phone: "03004444444",
      area: "Lyari",
      members: 4,
      income: 60000,
    });

    expect(desk.distribute("42101-1111111-1", "2026-12-05").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual(["42101-2222222-2"]);
  });

  it("R25-b: preserves registration order for unserved eligible families", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    desk.registerFamily({
      name: "Nadia Khan",
      cnic: "42101-2222222-2",
      phone: "03002222222",
      area: "Korangi",
      members: 4,
      income: 20000,
    });

    const report = desk.getMonthlyReport("2026-10");

    expect(report.notServed).toEqual([
      "42101-1111111-1",
      "42101-2222222-2",
    ]);
  });

  it("R26-a: formats CSV with month, totals, areas, items, and masked CNICs", () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Orangi",
      members: 4,
      income: 24000,
    });
    desk.registerFamily({
      name: "Nadia Khan",
      cnic: "42101-2222222-2",
      phone: "03002222222",
      area: "Korangi",
      members: 4,
      income: 20000,
    });
    expect(desk.distribute("42101-1111111-1", "2026-12-05").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");
    const csv = formatMonthlyReportCsv("2026-12", report);

    expect(csv).toContain("2026-12");
    expect(csv).toContain("Orangi");
    expect(csv).toContain("Naya Nazimabad");
    expect(csv).toContain("flour");
    expect(csv).toContain("daal");
    expect(csv).toContain("42101-*******-2");
    expect(csv).not.toContain("42101-2222222-2");
    expect(csv).not.toContain("42101-1111111-1");
  });

  it("R26-b: formats CSV for a zero-distribution month with 0 counts and masked CNICs", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Nadia Khan",
      cnic: "42101-2222222-2",
      phone: "03002222222",
      area: "Korangi",
      members: 4,
      income: 20000,
    });

    const report = desk.getMonthlyReport("2026-10");
    const csv = formatMonthlyReportCsv("2026-10", report);

    expect(csv).toContain("2026-10");
    expect(csv).toContain("0");
    expect(csv).toContain("42101-*******-2");
    expect(csv).not.toContain("42101-2222222-2");
  });
});
