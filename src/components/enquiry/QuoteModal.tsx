"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useQuote } from "@/components/enquiry/QuoteProvider";
import { Icon } from "@/components/ui/Icon";

type Fields = { name: string; email: string; partNumber: string; brand: string; quantity: string; message: string };
type FormErrors = Partial<Record<"name" | "email" | "quantity", string>>;
const initial: Fields = { name: "", email: "", partNumber: "", brand: "", quantity: "1", message: "" };

export function QuoteModal({ salesEmail }: { salesEmail: string }) {
  const { isOpen, prefill, closeQuote } = useQuote();
  const [fields, setFields] = useState<Fields>(initial);
  const [opened, setOpened] = useState(false);
  const [urgent, setUrgent] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const dialogRef = useRef<HTMLElement>(null);
  const update = (key: keyof Fields, value: string) => {
    setFields((current) => ({ ...current, [key]: value }));
    if (key === "name" || key === "email" || key === "quantity") setErrors((current) => ({ ...current, [key]: undefined }));
  };

  useEffect(() => {
    if (!isOpen) return;
    setFields({ ...initial, partNumber: prefill.entityId ?? "", brand: prefill.brand ?? "", quantity: prefill.quantity ?? "1", message: prefill.message?.slice(0,300) ?? "" });
    setUrgent(Boolean(prefill.urgent));
    setOpened(false);
    setErrors({});
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeQuote();
      if (event.key === "Tab" && dialogRef.current) {
        const nodes = dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled])');
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    window.setTimeout(() => dialogRef.current?.querySelector<HTMLElement>('input')?.focus(), 40);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", closeOnEscape); };
  }, [isOpen, prefill, closeQuote]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    if (!fields.name.trim()) nextErrors.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (fields.quantity.trim() && (!/^\d+$/.test(fields.quantity.trim()) || Number(fields.quantity) < 1)) nextErrors.quantity = "Enter a quantity of at least 1.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const pageUrl = window.location.href;
    const subject = `${urgent ? "[TurboIron URGENT RFQ]" : "[TurboIron RFQ]"} ${fields.partNumber.trim() || "General"}${fields.brand.trim() ? ` - ${fields.brand.trim()}` : ""}`;
    const body = [
      "TurboIron Request for Quote",
      "",
      `Name: ${fields.name.trim()}`,
      `Email: ${fields.email.trim()}`,
      `Part Number: ${fields.partNumber.trim() || "Not provided"}`,
      `Brand: ${fields.brand.trim() || "Not provided"}`,
      `Quantity: ${fields.quantity.trim() || "1"}`,
      `Urgency: ${urgent ? "Urgent" : "Standard"}`,
      `Message: ${fields.message.trim() || "Not provided"}`,
      `Page URL: ${pageUrl}`,
    ].join("\n");
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(salesEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const mailtoUrl = `mailto:${salesEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const popup = window.open(gmailUrl, "_blank");
    if (popup) { popup.opener = null; setOpened(true); }
    else { window.location.href = mailtoUrl; setOpened(true); }
  }

  if (!isOpen) return null;
  return <div className="modal-backdrop rfq-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeQuote(); }}>
    <section className="quote-modal rfq-modal" role="dialog" aria-modal="true" aria-labelledby="quote-modal-title" ref={dialogRef}>
      <div className="rfq-modal-banner">
        <div className="rfq-modal-banner-copy">
          <div className="rfq-eyebrow"><Icon name="zap" size={14}/>Direct RFQ Desk</div>
          <h2 id="quote-modal-title">Request for Quote</h2>
          <p>Submit part numbers, quantity, and urgency directly to TurboIron sales engineering.</p>
        </div>
        <button className="rfq-close-btn" onClick={closeQuote} type="button" aria-label="Close quote form"><Icon name="x" size={20}/></button>
      </div>
      {opened ? <div className="quote-success rfq-success"><Icon name="check-circle" size={38}/><h3>Email draft ready</h3><p>Your RFQ draft is open in your email client. Press Send to route it to our sales team.</p><button className="button button-primary" type="button" onClick={closeQuote}>Done</button></div> : <form className="rfq-form" onSubmit={submit} noValidate>
        <div className="rfq-priority-bar">
          <span className="rfq-priority-label">Priority Level</span>
          <div className="rfq-priority-pills" role="group" aria-label="Quote urgency">
            <button type="button" className={`rfq-pill${!urgent ? " is-active" : ""}`} onClick={() => setUrgent(false)}>Standard</button>
            <button type="button" className={`rfq-pill is-urgent${urgent ? " is-active" : ""}`} onClick={() => setUrgent(true)}><Icon name="zap" size={13}/>Urgent / AOG</button>
          </div>
        </div>
        <div className="rfq-grid-2">
          <label className="field"><span>Full Name *</span><input required name="name" value={fields.name} onChange={(event) => update("name", event.target.value)} placeholder="Your full name" autoComplete="name" maxLength={100} aria-invalid={Boolean(errors.name)}/>{errors.name && <small className="field-error" role="alert">{errors.name}</small>}</label>
          <label className="field"><span>Work Email *</span><input required type="email" name="email" value={fields.email} onChange={(event) => update("email", event.target.value)} placeholder="name@company.com" autoComplete="email" maxLength={254} aria-invalid={Boolean(errors.email)}/>{errors.email && <small className="field-error" role="alert">{errors.email}</small>}</label>
        </div>
        <div className="rfq-grid-3">
          <label className="field"><span>Part Number</span><input name="partNumber" value={fields.partNumber} onChange={(event) => update("partNumber", event.target.value)} placeholder="OEM part number" maxLength={120}/></label>
          <label className="field"><span>Brand / OEM</span><input name="brand" value={fields.brand} onChange={(event) => update("brand", event.target.value)} placeholder="Manufacturer" maxLength={120}/></label>
          <label className="field"><span>Quantity</span><input type="number" name="quantity" min="1" step="1" value={fields.quantity} onChange={(event) => update("quantity", event.target.value)} placeholder="1" autoComplete="off" aria-invalid={Boolean(errors.quantity)}/>{errors.quantity && <small className="field-error" role="alert">{errors.quantity}</small>}</label>
        </div>
        <label className="field"><span>Technical Notes / Requirement <small>Optional · max 300 characters</small></span><textarea name="message" rows={3} maxLength={300} value={fields.message} onChange={(event) => update("message", event.target.value)} placeholder="Turbine model, stage, condition preference (New/OH/SV), need-by date"/></label>
        <div className="rfq-footer">
          <div className="rfq-trust"><Icon name="shield-check" size={15}/><span>Pricing &amp; lead time confirmed by formal quote</span></div>
          <button className="button button-primary rfq-submit-btn" type="submit">Send RFQ via Email<Icon name="arrow-up-right" size={16}/></button>
        </div>
      </form>}
    </section>
  </div>;
}
