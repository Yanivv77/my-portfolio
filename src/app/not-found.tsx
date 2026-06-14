import Link from "next/link";

export default function NotFound() {
  return (
    <main className="state shell">
      <p className="state-meta mono">error · route did not resolve</p>
      <h1 className="state-code">
        4<em>0</em>4
      </h1>
      <p className="state-line">
        This path doesn&rsquo;t resolve. It was moved, renamed, or never
        existed.
      </p>
      <div className="state-actions">
        <Link href="/" className="state-btn">
          Return to the system
        </Link>
      </div>
    </main>
  );
}
