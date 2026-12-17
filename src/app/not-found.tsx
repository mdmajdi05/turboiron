import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false, nocache: true, nosnippet: true },
};

export default function NotFound() {
  return (
    <div className="page-shell">
      <div className="container">
        <div className="empty-state">
          <span className="eyebrow">404 / Not found</span>
          <h1>This page is not available</h1>
          <p>Check the address or browse the parts catalogue to find the component you need.</p>
          <div className="empty-actions">
            <Link className="button button-secondary" href="/">Home</Link>
            <Link className="button button-primary" href="/parts">Browse catalogue</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
