/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const match = /^(\d{5})-(\d{7})-(\d)$/.exec(cnic.trim());
  if (match) {
    return `${match[1]}-*******-${match[3]}`;
  }
  const parts = cnic.split("-");
  if (parts.length === 3) {
    return `${parts[0]}-${"*".repeat(parts[1].length)}-${parts[2]}`;
  }
  return cnic.replace(/.(?=.{2})/g, "*");
}

const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;
const PHONE_PATTERN = /^03\d{9}$/;

function validateFamilyInput(input: FamilyInput): Fail | null {
  if (!input || typeof input.name !== "string" || input.name.trim().length === 0) {
    return { ok: false, error: "Head of family name is required." };
  }
  if (typeof input.cnic !== "string" || !CNIC_PATTERN.test(input.cnic)) {
    return {
      ok: false,
      error: "CNIC must be in the format 42101-1234567-1 (5 digits, dash, 7 digits, dash, 1 digit).",
    };
  }
  if (typeof input.phone !== "string" || !PHONE_PATTERN.test(input.phone)) {
    return {
      ok: false,
      error: "Phone number must be exactly 11 digits starting with 03 (for example, 03001234567).",
    };
  }
  if (!AREAS.includes(input.area as Area)) {
    return { ok: false, error: `Area must be one of: ${AREAS.join(", ")}.` };
  }
  if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
    return { ok: false, error: "Family members must be a whole number from 1 to 20." };
  }
  if (!Number.isInteger(input.income) || input.income < 0) {
    return { ok: false, error: "Monthly income must be a whole number of rupees (0 or greater)." };
  }
  return null;
}

function calculateEligibility(income: number, members: number): Status {
  if (income <= 8000 * members) {
    return "eligible";
  }
  if (income <= 12000 * members) {
    return "review";
  }
  return "not_eligible";
}

function parseSavedFamilies(saved?: DeskData): Family[] {
  if (!saved || typeof saved !== "object" || !("families" in saved)) {
    return [];
  }
  const raw = (saved as { families?: unknown }).families;
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.map((f) => ({ ...(f as Family) }));
}

const LOW_STOCK_THRESHOLD = 10;

const SMALL_PACKAGE: Record<Item, number> = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};

const LARGE_PACKAGE: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

/** Returns the ration package quantities for a family size (Small: 1-4, Large: 5+). */
export function getPackageForMembers(members: number): Record<Item, number> {
  return members <= 4 ? { ...SMALL_PACKAGE } : { ...LARGE_PACKAGE };
}

function createEmptyStock(): Record<Item, number> {
  return {
    flour: 0,
    rice: 0,
    sugar: 0,
    oil: 0,
    daal: 0,
  };
}

function parseSavedStock(saved?: DeskData): Record<Item, number> {
  const stock = createEmptyStock();
  if (!saved || typeof saved !== "object" || !("stock" in saved)) {
    return stock;
  }
  const raw = (saved as { stock?: unknown }).stock;
  if (!raw || typeof raw !== "object") {
    return stock;
  }
  for (const item of ITEMS) {
    const value = (raw as Record<string, unknown>)[item];
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
      stock[item] = value;
    }
  }
  return stock;
}

type DistributionRecord = {
  slip: string;
  cnic: string;
  date: string;
  month: string;
  package: Record<Item, number>;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(date: string): boolean {
  if (typeof date !== "string" || !DATE_PATTERN.test(date)) {
    return false;
  }
  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function parseSavedDistributions(saved?: DeskData): DistributionRecord[] {
  if (!saved || typeof saved !== "object" || !("distributions" in saved)) {
    return [];
  }
  const raw = (saved as { distributions?: unknown }).distributions;
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.map((d) => {
    const rec = d as DistributionRecord;
    return {
      ...rec,
      package: { ...rec.package },
    };
  });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Formats a MonthlyReport as a CSV string with all CNICs masked (R9, R26). */
export function formatMonthlyReportCsv(
  month: string,
  report: MonthlyReport,
): string {
  const rows: Array<[string, string, string | number]> = [
    ["Section", "Key", "Value"],
    ["Summary", "Month", month],
    ["Summary", "Families Served", report.familiesServed],
    ...AREAS.map((area): [string, string, number] => [
      "Area",
      area,
      report.byArea[area],
    ]),
    ...ITEMS.map((item): [string, string, number] => [
      "Stock Used",
      item,
      report.stockUsed[item],
    ]),
    ...report.notServed.map((cnic): [string, string, string] => [
      "Not Served",
      "CNIC",
      maskCnic(cnic),
    ]),
  ];

  return rows.map((row) => row.map(escapeCsvCell).join(",")).join("\n");
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const families: Family[] = parseSavedFamilies(saved);
  const stock: Record<Item, number> = parseSavedStock(saved);
  const distributions: DistributionRecord[] = parseSavedDistributions(saved);

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const validationError = validateFamilyInput(input);
      if (validationError) {
        return validationError;
      }

      if (families.some((f) => f.cnic === input.cnic)) {
        return {
          ok: false,
          error: "A family with this CNIC is already registered.",
        };
      }

      const status = calculateEligibility(input.income, input.members);
      families.push({
        ...input,
        name: input.name.trim(),
        status,
      });

      return { ok: true, status };
    },

    getFamily(cnic: string): Family | undefined {
      const found = families.find((f) => f.cnic === cnic);
      return found ? { ...found } : undefined;
    },

    addStock(item: string, quantity: number): Result {
      if (!ITEMS.includes(item as Item)) {
        return {
          ok: false,
          error: `Item must be one of: ${ITEMS.join(", ")}.`,
        };
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return {
          ok: false,
          error: "Quantity must be a whole number above 0.",
        };
      }

      stock[item as Item] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return { ...stock };
    },

    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => stock[item] < LOW_STOCK_THRESHOLD);
    },

    distribute(
      cnic: string,
      date: string,
    ): Result<{ slip: string; package: Record<Item, number> }> {
      if (typeof cnic !== "string" || !CNIC_PATTERN.test(cnic)) {
        return {
          ok: false,
          error:
            "CNIC must be in the format 42101-1234567-1 (5 digits, dash, 7 digits, dash, 1 digit).",
        };
      }
      if (!isValidDate(date)) {
        return {
          ok: false,
          error: "Date must be a valid YYYY-MM-DD date.",
        };
      }

      const family = families.find((f) => f.cnic === cnic);
      if (!family) {
        return {
          ok: false,
          error: "Family with this CNIC is not registered.",
        };
      }

      if (family.status === "review") {
        return {
          ok: false,
          error: "Family is pending supervisor review and cannot receive ration yet.",
        };
      }
      if (family.status === "not_eligible") {
        return {
          ok: false,
          error: "Family is not eligible to receive ration.",
        };
      }

      const month = date.slice(0, 7);
      if (distributions.some((d) => d.cnic === cnic && d.month === month)) {
        return {
          ok: false,
          error: `Family has already received ration in ${month}.`,
        };
      }

      const pkg = getPackageForMembers(family.members);
      const shortItems = ITEMS.filter((item) => stock[item] < pkg[item]);
      if (shortItems.length > 0) {
        return {
          ok: false,
          error: `Insufficient stock for: ${shortItems.join(", ")}.`,
        };
      }

      for (const item of ITEMS) {
        stock[item] -= pkg[item];
      }

      const slip = `SP-${String(distributions.length + 1).padStart(2, "0")}`;
      distributions.push({
        slip,
        cnic,
        date,
        month,
        package: { ...pkg },
      });

      return { ok: true, slip, package: pkg };
    },

    getMonthlyReport(month: string): MonthlyReport {
      const byArea: Record<Area, number> = {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      };
      const stockUsed = createEmptyStock();
      const monthlyDistributions = distributions.filter((d) => d.month === month);
      const servedCnics = new Set<string>();

      for (const dist of monthlyDistributions) {
        servedCnics.add(dist.cnic);
        const family = families.find((f) => f.cnic === dist.cnic);
        if (family && AREAS.includes(family.area as Area)) {
          byArea[family.area as Area] += 1;
        }
        for (const item of ITEMS) {
          stockUsed[item] += dist.package[item];
        }
      }

      const notServed = families
        .filter((f) => f.status === "eligible" && !servedCnics.has(f.cnic))
        .map((f) => f.cnic);

      return {
        familiesServed: monthlyDistributions.length,
        byArea,
        stockUsed,
        notServed,
      };
    },

    getData(): DeskData {
      return {
        families: families.map((f) => ({ ...f })),
        stock: { ...stock },
        distributions: distributions.map((d) => ({
          ...d,
          package: { ...d.package },
        })),
      };
    },
  };
}
