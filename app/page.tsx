import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p>Monthly ration distribution for a welfare desk.</p>
      <nav style={{ marginTop: 16, display: "flex", gap: 16 }}>
        <Link href="/families">Register &amp; Check Families</Link>
        <Link href="/stock">Manage Ration Stock</Link>
        <Link href="/distribute">Distribution Day</Link>
        <Link href="/report">Monthly Report</Link>
      </nav>
    </main>
  );
}
