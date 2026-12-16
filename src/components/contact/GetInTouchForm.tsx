"use client";
import { useEffect, useState, type FormEvent } from "react";
import { TurnstileField } from "@/components/enquiry/TurnstileField";
import { Icon } from "@/components/ui/Icon";

const formConfigured = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
type ContactFields = { name: string; email: string; phone: string; subject: string; message: string; website: string };
type ContactErrors = Partial<Record<"name" | "email" | "subject" | "message", string>>;
const initial: ContactFields = { name: "", email: "", phone: "", subject: "", message: "", website: "" };

export function GetInTouchForm() {
  const [fields, setFields] = useState<ContactFields>(initial);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [formTimeToken, setFormTimeToken] = useState("");
  const [token, setToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/form-token", { cache: "no-store", signal: controller.signal })
      .then(async (response) => { if (!response.ok) throw new Error("Form initialisation failed"); return response.json() as Promise<{ token: string }>; })
      .then((result) => setFormTimeToken(result.token)).catch(() => setFormTimeToken(""));
    return () => controller.abort();
  }, []);

  const update = (key: keyof ContactFields, value: string) => {
    setFields((current) => ({ ...current, [key]: value }));
    if (["name", "email", "subject", "message"].includes(key)) { const errorKey = key as keyof ContactErrors; setErrors((current) => ({ ...current, [errorKey]: undefined })); }
  };

  function validate() {
    const next: ContactErrors = {};
    if (!fields.name.trim()) next.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) next.email = "Enter a valid email address.";
    if (!fields.subject.trim()) next.subject = "Enter a subject.";
    if (fields.message.trim().length < 10) next.message = "Enter at least 10 characters.";
    return next;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || !event.currentTarget.reportValidity()) return;
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...fields, formTimeToken, turnstileToken: token, pageUrl: window.location.href }) });
      if (!response.ok) throw new Error("Contact form failed");
      setStatus("success"); setFields(initial); setErrors({});
    } catch {
      setToken(""); setTurnstileReset((value) => value + 1); setStatus("error");
    }
  }

  return <form className="contact-form designer-enquiry-form" onSubmit={submit} noValidate>
    {status === "success" ? <div className="inline-success" role="status"><Icon name="check-circle" size={24}/><div><strong>Message submitted</strong><p>Thank you for contacting TurboIron.</p></div></div> : <>
      <label className="field field-name"><span><Icon name="clipboard" size={14}/> Full Name *</span><input required name="name" value={fields.name} maxLength={100} onChange={(event) => update("name", event.target.value)} placeholder="e.g. John Carter" autoComplete="name" aria-invalid={Boolean(errors.name)}/>{errors.name && <small className="field-error" role="alert">{errors.name}</small>}</label>
      <label className="field field-email"><span><Icon name="mail" size={14}/> Work Email *</span><input required name="email" type="email" value={fields.email} maxLength={254} onChange={(event) => update("email", event.target.value)} placeholder="name@company.com" autoComplete="email" aria-invalid={Boolean(errors.email)}/>{errors.email && <small className="field-error" role="alert">{errors.email}</small>}</label>
      <label className="field field-phone"><span><Icon name="phone" size={14}/> Phone / WhatsApp</span><input name="phone" type="tel" value={fields.phone} maxLength={32} onChange={(event) => update("phone", event.target.value)} placeholder="+1 (555) 000-0000" autoComplete="tel"/></label>
      <label className="field field-subject"><span><Icon name="file-text" size={14}/> Subject / Part Reference *</span><input required name="subject" autoComplete="off" value={fields.subject} maxLength={140} onChange={(event) => update("subject", event.target.value)} placeholder="OEM part number or topic" aria-invalid={Boolean(errors.subject)}/>{errors.subject && <small className="field-error" role="alert">{errors.subject}</small>}</label>
      <label className="field field-message"><span><Icon name="message-circle" size={14}/> Requirement Details *</span><textarea required name="message" minLength={10} maxLength={2000} rows={4} value={fields.message} onChange={(event) => update("message", event.target.value)} placeholder="Include part numbers, turbine/equipment model, quantity, and target delivery..." aria-invalid={Boolean(errors.message)}/>{errors.message && <small className="field-error" role="alert">{errors.message}</small>}</label>
      <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={fields.website} onChange={(event) => update("website", event.target.value)}/></label>
      <TurnstileField key={turnstileReset} onToken={setToken}/>
      {formConfigured && !formTimeToken && <p className="form-note">Secure form setup is temporarily unavailable.</p>}
      {status === "error" && <p className="form-note form-note-error" role="alert">The message could not be submitted. Please review the fields and try again.</p>}
      <div className="contact-submit-row designer-submit-row">
        <span className="designer-submit-trust"><Icon name="shield-check" size={15}/> Direct to TurboIron sales · Fields marked * required</span>
        <button type="submit" className="button button-primary designer-submit-btn" disabled={!formConfigured || !token || !formTimeToken || status === "sending"}>{status === "sending" ? "Sending…" : "Send Enquiry"}<Icon name="arrow-right" size={16}/></button>
      </div>
    </>}
  </form>;
}
