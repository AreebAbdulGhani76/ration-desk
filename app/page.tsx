import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p>Monthly ration distribution for a welfare desk.</p>
      <nav style={{ marginTop: 16 }}>
        <Link href="/families">Register &amp; Check Families</Link>
      </nav>
    </main>
  );
}
