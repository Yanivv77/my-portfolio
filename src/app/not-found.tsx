import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="state-screen shell">
      <p className="kicker">404</p>
      <h1 className="state-title">No system at this address.</h1>
      <p className="state-body measure">
        The page you asked for isn’t here. It may have moved, or it never
        shipped. Either way, the work is one click back.
      </p>
      <div className="state-actions">
        <Link className="btn" href="/">
          Back to start
        </Link>
        <Link className="btn btn-ghost" href="/#work">
          See the work
        </Link>
      </div>
    </main>
  );
}
