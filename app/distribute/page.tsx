"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ITEMS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type Item,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

type DistributionView = {
  slip: string;
  cnic: string;
  date: string;
  package: Record<Item, number>;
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

function getDistributionsFromData(data: DeskData): DistributionView[] {
  if (!data || typeof data !== "object" || !("distributions" in data)) {
    return [];
  }
  const raw = (data as { distributions?: unknown }).distributions;
  return Array.isArray(raw) ? (raw as DistributionView[]) : [];
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatPackageSummary(pkg: Record<Item, number>): string {
  return ITEMS.map((item) => `${item}: ${pkg[item]}`).join(", ");
}

export default function DistributePage() {
  const [deskData, setDeskData] = useState<DeskData>({});
  const [distributions, setDistributions] = useState<DistributionView[]>([]);
  const [lowStockItems, setLowStockItems] = useState<Item[]>([...ITEMS]);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState(todayIsoDate);
  const [error, setError] = useState<string | null>(null);
  const [slipNotice, setSlipNotice] = useState<string | null>(null);

  useEffect(() => {
    const saved = readStoredDeskData();
    const desk = createRationDesk(saved);
    const restored = desk.getData();
    setDeskData(restored);
    setDistributions(getDistributionsFromData(restored));
    setLowStockItems(desk.getLowStockItems());
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSlipNotice(null);

    const desk = createRationDesk(deskData);
    const trimmedCnic = cnic.trim();
    const result = desk.distribute(trimmedCnic, date);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    const updatedData = desk.getData();
    setDeskData(updatedData);
    setDistributions(getDistributionsFromData(updatedData));
    setLowStockItems(desk.getLowStockItems());

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
    } catch {
      // Ignore storage quota errors in restricted environments
    }

    setSlipNotice(
      `Slip ${result.slip} issued for ${maskCnic(trimmedCnic)} (${formatPackageSummary(result.package)}).`,
    );
    setCnic("");
  }

  return (
    <main>
      <p style={{ marginBottom: 12 }}>
        <Link href="/">← Back to Home</Link>
      </p>
      <h1>Distribution Day</h1>

      {lowStockItems.length > 0 && (
        <div
          role="alert"
          style={{
            padding: 12,
            marginBottom: 16,
            backgroundColor: "#fff8c5",
            border: "1px solid #d4a72c",
            borderRadius: 6,
            color: "#6a4b00",
          }}
        >
          <strong>Low-stock warning (below 10 units):</strong>{" "}
          {lowStockItems.join(", ")}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gap: 12,
          maxWidth: 420,
          padding: 16,
          border: "1px solid #d0d7de",
          borderRadius: 6,
          marginBottom: 24,
        }}
      >
        <label style={{ display: "grid", gap: 4 }}>
          <span>Family CNIC (42101-1234567-1)</span>
          <input
            type="text"
            value={cnic}
            onChange={(e) => setCnic(e.target.value)}
            placeholder="42101-1234567-1"
          />
        </label>

        <label style={{ display: "grid", gap: 4 }}>
          <span>Distribution Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>

        <button
          type="submit"
          style={{
            padding: "8px 14px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Distribute Ration
        </button>
      </form>

      {error && (
        <div
          role="alert"
          style={{
            padding: 12,
            marginBottom: 16,
            backgroundColor: "#ffebe9",
            border: "1px solid #ff8182",
            borderRadius: 6,
            color: "#cf222e",
          }}
        >
          {error}
        </div>
      )}

      {slipNotice && (
        <div
          role="status"
          style={{
            padding: 12,
            marginBottom: 16,
            backgroundColor: "#dafbe1",
            border: "1px solid #4ac26b",
            borderRadius: 6,
            color: "#116329",
          }}
        >
          {slipNotice}
        </div>
      )}

      <h2>Distributions ({distributions.length})</h2>
      {distributions.length === 0 ? (
        <p>No distributions recorded yet.</p>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: 8,
          }}
        >
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "2px solid #d0d7de" }}>
              <th style={{ padding: 8 }}>Slip</th>
              <th style={{ padding: 8 }}>CNIC</th>
              <th style={{ padding: 8 }}>Date</th>
              <th style={{ padding: 8 }}>Package</th>
            </tr>
          </thead>
          <tbody>
            {distributions.map((dist) => (
              <tr key={dist.slip} style={{ borderBottom: "1px solid #eaeef2" }}>
                <td style={{ padding: 8 }}>{dist.slip}</td>
                <td style={{ padding: 8 }}>{maskCnic(dist.cnic)}</td>
                <td style={{ padding: 8 }}>{dist.date}</td>
                <td style={{ padding: 8 }}>{formatPackageSummary(dist.package)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
