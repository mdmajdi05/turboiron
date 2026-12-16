import Link from "next/link";
import { QuoteButton } from "@/components/enquiry/QuoteButton";

export default function PartNotFound() {
  return (
    <div className="page-shell">
      <div className="container">
        <section className="empty-state" aria-labelledby="part-not-found-title">
          <span className="eyebrow">Part reference</span>
          <h1 id="part-not-found-title">We can help identify this part</h1>
          <p>This reference could not be opened as a catalogue detail page. Send the part number to our team and we can review the requirement.</p>
          <div className="empty-actions">
            <QuoteButton label="Request a Quote" />
            <Link className="button button-secondary" href="/parts">Browse catalogue</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
