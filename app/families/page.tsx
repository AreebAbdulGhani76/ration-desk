"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type Family,
  type Status,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review (supervisor review within 3 working days)",
  not_eligible: "Not Eligible",
};

function readStoredFamilies(): Family[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { families?: Family[] };
    return Array.isArray(parsed?.families) ? parsed.families : [];
  } catch {
    return [];
  }
}

export default function FamiliesPage() {
  const [deskData, setDeskData] = useState<DeskData>({ families: [] });
  const [families, setFamilies] = useState<Family[]>([]);
  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [members, setMembers] = useState("1");
  const [income, setIncome] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const savedFamilies = readStoredFamilies();
    const initialData = { families: savedFamilies };
    const desk = createRationDesk(initialData);
    const restored = desk.getData() as { families: Family[] };
    setDeskData(restored);
    setFamilies(restored.families ?? []);
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const desk = createRationDesk(deskData);
    const parsedMembers = members.trim() === "" ? NaN : Number(members);
    const parsedIncome = income.trim() === "" ? NaN : Number(income);

    const result = desk.registerFamily({
      name,
      cnic: cnic.trim(),
      phone: phone.trim(),
      area,
      members: parsedMembers,
      income: parsedIncome,
    });

    if (!result.ok) {
      setError(result.error);
      return;
    }

    const updated = desk.getData() as { families: Family[] };
    setDeskData(updated);
    setFamilies(updated.families ?? []);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors in restricted environments
    }

    setSuccess(`Family registered with status: ${STATUS_LABELS[result.status]}`);
    setName("");
    setCnic("");
    setPhone("");
    setArea(AREAS[0]);
    setMembers("1");
    setIncome("0");
  }

  return (
    <main>
      <p style={{ marginBottom: 12 }}>
        <Link href="/">← Back to Home</Link>
      </p>
      <h1>Register &amp; Check Families</h1>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gap: 12,
          maxWidth: 480,
          padding: 16,
          border: "1px solid #d0d7de",
          borderRadius: 6,
          marginBottom: 24,
        }}
      >
        <label style={{ display: "grid", gap: 4 }}>
          <span>Head of Family Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tariq Mahmood"
          />
        </label>

        <label style={{ display: "grid", gap: 4 }}>
          <span>CNIC (42101-1234567-1)</span>
          <input
            type="text"
            value={cnic}
            onChange={(e) => setCnic(e.target.value)}
            placeholder="42101-1234567-1"
          />
        </label>

        <label style={{ display: "grid", gap: 4 }}>
          <span>Phone (11 digits starting with 03)</span>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03001234567"
          />
        </label>

        <label style={{ display: "grid", gap: 4 }}>
          <span>Area</span>
          <select value={area} onChange={(e) => setArea(e.target.value)}>
            {AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "grid", gap: 4 }}>
          <span>Family Members (1–20)</span>
          <input
            type="number"
            value={members}
            onChange={(e) => setMembers(e.target.value)}
            step="any"
          />
        </label>

        <label style={{ display: "grid", gap: 4 }}>
          <span>Monthly Income (Rs)</span>
          <input
            type="number"
            value={income}
            onChange={(e) => setIncome(e.target.value)}
            step="any"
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
          Register Family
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

      {success && (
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
          {success}
        </div>
      )}

      <h2>Registered Families ({families.length})</h2>
      {families.length === 0 ? (
        <p>No families registered yet.</p>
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
              <th style={{ padding: 8 }}>Name</th>
              <th style={{ padding: 8 }}>CNIC</th>
              <th style={{ padding: 8 }}>Phone</th>
              <th style={{ padding: 8 }}>Area</th>
              <th style={{ padding: 8 }}>Members</th>
              <th style={{ padding: 8 }}>Income (Rs)</th>
              <th style={{ padding: 8 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {families.map((family) => (
              <tr
                key={maskCnic(family.cnic) + "-" + family.name}
                style={{ borderBottom: "1px solid #eaeef2" }}
              >
                <td style={{ padding: 8 }}>{family.name}</td>
                <td style={{ padding: 8 }}>{maskCnic(family.cnic)}</td>
                <td style={{ padding: 8 }}>{family.phone}</td>
                <td style={{ padding: 8 }}>{family.area}</td>
                <td style={{ padding: 8 }}>{family.members}</td>
                <td style={{ padding: 8 }}>{family.income}</td>
                <td style={{ padding: 8 }}>{family.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
