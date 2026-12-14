"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ITEMS,
  createRationDesk,
  getPackageForMembers,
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

export default function StockPage() {
  const [deskData, setDeskData] = useState<DeskData>({});
  const [stock, setStock] = useState<Record<Item, number>>({
    flour: 0,
    rice: 0,
    sugar: 0,
    oil: 0,
    daal: 0,
  });
  const [lowStockItems, setLowStockItems] = useState<Item[]>([...ITEMS]);
  const [selectedItem, setSelectedItem] = useState<string>(ITEMS[0]);
  const [quantity, setQuantity] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const saved = readStoredDeskData();
    const desk = createRationDesk(saved);
    setDeskData(desk.getData());
    setStock(desk.getStock());
    setLowStockItems(desk.getLowStockItems());
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const desk = createRationDesk(deskData);
    const parsedQuantity = quantity.trim() === "" ? NaN : Number(quantity);
    const result = desk.addStock(selectedItem, parsedQuantity);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    const updatedData = desk.getData();
    setDeskData(updatedData);
    setStock(desk.getStock());
    setLowStockItems(desk.getLowStockItems());

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
    } catch {
      // Ignore storage quota errors in restricted environments
    }

    const unit = ITEM_UNITS[selectedItem as Item] ?? "units";
    setSuccess(`Added ${parsedQuantity} ${unit} of ${selectedItem}.`);
    setQuantity("10");
  }

  const smallPackage = getPackageForMembers(4);
  const largePackage = getPackageForMembers(5);

  return (
    <main>
      <p style={{ marginBottom: 12 }}>
        <Link href="/">← Back to Home</Link>
      </p>
      <h1>Manage Ration Stock</h1>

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
          {lowStockItems
            .map((item) => `${item} (${stock[item]} ${ITEM_UNITS[item]})`)
            .join(", ")}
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
          <span>Item</span>
          <select
            value={selectedItem}
            onChange={(e) => setSelectedItem(e.target.value)}
          >
            {ITEMS.map((item) => (
              <option key={item} value={item}>
                {item} ({ITEM_UNITS[item]})
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "grid", gap: 4 }}>
          <span>Quantity to Add (whole number above 0)</span>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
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
          Add Stock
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

      <h2>Current Stock</h2>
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
            <th style={{ padding: 8 }}>Available</th>
            <th style={{ padding: 8 }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => {
            const isLow = lowStockItems.includes(item);
            return (
              <tr key={item} style={{ borderBottom: "1px solid #eaeef2" }}>
                <td style={{ padding: 8, textTransform: "capitalize" }}>{item}</td>
                <td style={{ padding: 8 }}>{ITEM_UNITS[item]}</td>
                <td style={{ padding: 8 }}>{stock[item]}</td>
                <td style={{ padding: 8, color: isLow ? "#9a6700" : "#116329" }}>
                  {isLow ? "Low stock (< 10)" : "OK"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2>Ration Package Sizes</h2>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: 8,
        }}
      >
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid #d0d7de" }}>
            <th style={{ padding: 8 }}>Package</th>
            <th style={{ padding: 8 }}>Family Size</th>
            {ITEMS.map((item) => (
              <th key={item} style={{ padding: 8, textTransform: "capitalize" }}>
                {item} ({ITEM_UNITS[item]})
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: "1px solid #eaeef2" }}>
            <td style={{ padding: 8 }}>Small</td>
            <td style={{ padding: 8 }}>1 to 4 members</td>
            {ITEMS.map((item) => (
              <td key={item} style={{ padding: 8 }}>
                {smallPackage[item]}
              </td>
            ))}
          </tr>
          <tr style={{ borderBottom: "1px solid #eaeef2" }}>
            <td style={{ padding: 8 }}>Large</td>
            <td style={{ padding: 8 }}>5 or more members</td>
            {ITEMS.map((item) => (
              <td key={item} style={{ padding: 8 }}>
                {largePackage[item]}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </main>
  );
}
