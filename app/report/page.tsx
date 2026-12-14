"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AREAS,
  ITEMS,
  createRationDesk,
  formatMonthlyReportCsv,
  maskCnic,
  type DeskData,
  type Item,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

function readStoredDeskData(): DeskData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

export default function ReportPage() {
  const [deskData, setDeskData] = useState<DeskData>({});
  const [month, setMonth] = useState(currentMonth);

  useEffect(() => {
    setDeskData(readStoredDeskData());
  }, []);

  const report = createRationDesk(deskData).getMonthlyReport(month);

  function handleDownloadCsv() {
    const csv = formatMonthlyReportCsv(month, report);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month || "report"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <p style={{ marginBottom: 12 }}>
        <Link href="/">← Back to Home</Link>
      </p>
      <h1>Monthly Report</h1>

      <div
        style={{
          display: "flex",
          gap: 16,
          alignItems: "end",
          flexWrap: "wrap",
          marginBottom: 24,
        }}
      >
        <label style={{ display: "grid", gap: 4 }}>
          <span>Select Month</span>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </label>

        <button
          type="button"
          onClick={handleDownloadCsv}
          style={{
            padding: "8px 14px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Download CSV
        </button>
      </div>

      <section
        style={{
          padding: 16,
          border: "1px solid #d0d7de",
          borderRadius: 6,
          marginBottom: 24,
        }}
      >
        <h2 style={{ marginTop: 0 }}>Total Families Served ({month})</h2>
        <p style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>
          {report.familiesServed}
        </p>
      </section>

      <h2>Families Served by Area</h2>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: 8,
          marginBottom: 24,
        }}
      >
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid #d0d7de" }}>
            <th style={{ padding: 8 }}>Area</th>
            <th style={{ padding: 8 }}>Families Served</th>
          </tr>
        </thead>
        <tbody>
          {AREAS.map((area) => (
            <tr key={area} style={{ borderBottom: "1px solid #eaeef2" }}>
              <td style={{ padding: 8 }}>{area}</td>
              <td style={{ padding: 8 }}>{report.byArea[area]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Stock Used</h2>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: 8,
          marginBottom: 24,
        }}
      >
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid #d0d7de" }}>
            <th style={{ padding: 8 }}>Item</th>
            <th style={{ padding: 8 }}>Unit</th>
            <th style={{ padding: 8 }}>Quantity Used</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => (
            <tr key={item} style={{ borderBottom: "1px solid #eaeef2" }}>
              <td style={{ padding: 8, textTransform: "capitalize" }}>{item}</td>
              <td style={{ padding: 8 }}>{ITEM_UNITS[item]}</td>
              <td style={{ padding: 8 }}>{report.stockUsed[item]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Eligible Families Not Served ({report.notServed.length})</h2>
      {report.notServed.length === 0 ? (
        <p>All eligible families have been served in {month}.</p>
      ) : (
        <ul style={{ paddingLeft: 20 }}>
          {report.notServed.map((cnic, idx) => (
            <li key={`${maskCnic(cnic)}-${idx}`} style={{ padding: "4px 0" }}>
              {maskCnic(cnic)}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
