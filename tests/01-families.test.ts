import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, type FamilyInput } from "@/lib/ration-desk";

function makeFamily(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Tariq Mahmood",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 24000,
    ...overrides,
  };
}

describe("01 Families (R1 to R10)", () => {
  it("R1-a: accepts and saves a valid head of family name", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ name: "Tariq Mahmood" }));

    expect(res.ok).toBe(true);
    expect(desk.getFamily("42101-1234567-1")?.name).toBe("Tariq Mahmood");
  });

  it("R1-b: refuses blank or space-only head name and saves nothing", () => {
    for (const badName of ["", "   "]) {
      const desk = createRationDesk();
      const res = desk.registerFamily(makeFamily({ name: badName }));

      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    }
  });

  it("R2-a: accepts a valid CNIC format (5-7-1 digits)", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ cnic: "42101-1234567-1" }));

    expect(res.ok).toBe(true);
    expect(desk.getFamily("42101-1234567-1")).toBeDefined();
  });

  it("R2-b: refuses invalid CNIC formats and saves nothing", () => {
    for (const badCnic of ["4210-1234567-1", "4210112345671"]) {
      const desk = createRationDesk();
      const res = desk.registerFamily(makeFamily({ cnic: badCnic }));

      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
      expect(desk.getFamily(badCnic)).toBeUndefined();
    }
  });

  it("R3-a: accepts a valid 11-digit phone starting with 03", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ phone: "03121234567" }));

    expect(res.ok).toBe(true);
  });

  it("R3-b: refuses 10-digit, 12-digit, or non-03 phone numbers and saves nothing", () => {
    for (const badPhone of ["0300123456", "030012345678", "04001234567"]) {
      const desk = createRationDesk();
      const res = desk.registerFamily(makeFamily({ phone: badPhone }));

      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    }
  });

  it("R4-a: accepts all five approved areas", () => {
    const areas = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"];
    areas.forEach((area, index) => {
      const desk = createRationDesk();
      const cnic = `42101-123456${index}-1`;
      const res = desk.registerFamily(makeFamily({ cnic, area }));

      expect(res.ok).toBe(true);
    });
  });

  it("R4-b: refuses an unapproved area and saves nothing", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ area: "Clifton" }));

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R5-a: refuses 0 family members (just below 1) and saves nothing", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 0 }));

    expect(res.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R5-b: accepts 1 family member (at minimum limit)", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 1, income: 6000 }));

    expect(res.ok).toBe(true);
  });

  it("R5-c: accepts 20 family members (at maximum limit)", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 20, income: 80000 }));

    expect(res.ok).toBe(true);
  });

  it("R5-d: refuses 21 family members (just above 20) and saves nothing", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 21 }));

    expect(res.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R6-a: refuses negative monthly income -1 and saves nothing", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ income: -1 }));

    expect(res.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R6-b: accepts monthly income 0 as eligible", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 3, income: 0 }));

    expect(res).toEqual({ ok: true, status: "eligible" });
  });

  it("R6-c: accepts monthly income 1 as eligible", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 3, income: 1 }));

    expect(res).toEqual({ ok: true, status: "eligible" });
  });

  it("R6-d: refuses non-integer monthly income 15000.50 and saves nothing", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ income: 15000.5 }));

    expect(res.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R7-a: refuses duplicate CNIC and keeps existing record unchanged", () => {
    const desk = createRationDesk();
    const first = desk.registerFamily(
      makeFamily({ name: "Tariq Mahmood", cnic: "42101-1234567-1" }),
    );
    expect(first.ok).toBe(true);

    const second = desk.registerFamily(
      makeFamily({ name: "Salma Bibi", cnic: "42101-1234567-1" }),
    );
    expect(second.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")?.name).toBe("Tariq Mahmood");
  });

  it("R8-a: marks Rs 7,999 per person (just below 8,000) as eligible", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 4, income: 31996 }));

    expect(res).toEqual({ ok: true, status: "eligible" });
  });

  it("R8-b: marks Rs 8,000 per person (at 8,000 limit) as eligible", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 4, income: 32000 }));

    expect(res).toEqual({ ok: true, status: "eligible" });
  });

  it("R8-c: marks Rs 8,001 per person (just above 8,000) as review", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 4, income: 32004 }));

    expect(res).toEqual({ ok: true, status: "review" });
  });

  it("R8-d: marks Rs 11,999 per person (just below 12,000) as review", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 4, income: 47996 }));

    expect(res).toEqual({ ok: true, status: "review" });
  });

  it("R8-e: marks Rs 12,000 per person (at 12,000 limit) as review", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 4, income: 48000 }));

    expect(res).toEqual({ ok: true, status: "review" });
  });

  it("R8-f: marks Rs 12,001 per person (just above 12,000) as not_eligible", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 4, income: 48004 }));

    expect(res).toEqual({ ok: true, status: "not_eligible" });
  });

  it("R9-a: maskCnic hides the middle 7 digits", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R10-a: invalid submission saves nothing and returns a clear error", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(
      makeFamily({
        name: "Nadia Khan",
        cnic: "42201-7654321-3",
        phone: "030012",
        area: "Korangi",
        members: 5,
        income: 25000,
      }),
    );

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily("42201-7654321-3")).toBeUndefined();
  });
});
