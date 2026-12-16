import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { getSiteConfig } from "@/lib/data";
import { allowRateLimit, containsHeaderInjection, htmlEscape, isLiveEmailConfigured, requestIp, safeEmailAddress, safePageUrl, verifyFormTimeToken, verifyTurnstile } from "@/lib/security";
import { sendEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";
const schema = z.object({
  name: z.string().trim().min(1).max(100), workEmail: z.string().trim().email().max(254), phone: z.string().trim().max(32).default(""),
  company: z.string().trim().max(140).default(""), message: z.string().trim().min(10).max(2000), entityId: z.string().trim().max(120).default(""),
  quantity: z.string().trim().max(8).default(""), equipmentModel: z.string().trim().max(160).default(""),
  condition: z.enum(["New","Overhauled","Serviceable","Other"]), documents: z.array(z.enum(["CoC","Release certificate","Inspection report"])).max(3).default([]),
  destination: z.string().trim().max(160).default(""), website: z.string().max(500).default(""), formTimeToken: z.string().min(100).max(256),
  turnstileToken: z.string().min(1).max(4096), pageUrl: z.string().max(2048).default(""),
}).strict();

export async function POST(request: NextRequest) {
  const ip = requestIp(request);
  const rate = allowRateLimit(`enquiry:${ip}`, 5, 10 * 60_000);
  if (!rate.allowed) return NextResponse.json({ error: "Unable to submit this request" }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Unable to submit this request" }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Unable to submit this request" }, { status: 400 });
  const data = parsed.data;
  if (data.website) return NextResponse.json({ accepted: true });
  if (!verifyFormTimeToken(data.formTimeToken)) return NextResponse.json({ error: "Unable to submit this request" }, { status: 400 });
  if (!safeEmailAddress(data.workEmail) || [data.name,data.phone,data.company,data.message,data.entityId,data.quantity,data.equipmentModel,data.condition,data.documents.join(","),data.destination].some(containsHeaderInjection)) return NextResponse.json({ error: "Unable to submit this request" }, { status: 400 });
  if (!isLiveEmailConfigured() || !await verifyTurnstile(data.turnstileToken, ip)) return NextResponse.json({ error: "Unable to submit this request" }, { status: 503 });
  const referenceId = `TI-RFQ-${new Date().toISOString().slice(0,10).replaceAll("-","")}-${randomInt(1000,9999)}`;
  const pageUrl = safePageUrl(data.pageUrl);
  const subject = `[TurboIron RFQ] ${data.entityId || "General"} - ${data.name}`;
  const fields: [string,string][] = [
    ["Reference ID",referenceId],["Name",data.name],["Work email",data.workEmail],["Phone",data.phone],["Company",data.company],
    ["Entity ID / part number",data.entityId],["Quantity",data.quantity],["Equipment model / frame / stage",data.equipmentModel],
    ["Required condition",data.condition],["Documentation",data.documents.join(", ")],["Destination",data.destination],["Message",data.message],
    ["Timestamp (UTC)",new Date().toISOString()],["Page URL",pageUrl],
  ];
  const text = fields.map(([label,value])=>`${label}: ${value || "Not provided"}`).join("\n");
  const html = `<h2>TurboIron RFQ ${htmlEscape(referenceId)}</h2><table style="border-collapse:collapse;width:100%">${fields.map(([label,value])=>`<tr><th style="text-align:left;border:1px solid #ddd;padding:8px">${htmlEscape(label)}</th><td style="border:1px solid #ddd;padding:8px;white-space:pre-wrap">${htmlEscape(value || "Not provided")}</td></tr>`).join("")}</table>`;
  try {
    const site = await getSiteConfig();
    await sendEmail({ to: site.contact.salesEmail, replyTo: data.workEmail, subject, text, html });
    await sendEmail({ to: data.workEmail, subject: `TurboIron received your request ${referenceId}`, text: `Thank you for contacting TurboIron. Your request reference is ${referenceId}. The details will be confirmed by quote.`, html: `<p>Thank you for contacting TurboIron.</p><p>Your request reference is <strong>${htmlEscape(referenceId)}</strong>.</p><p>Details are confirmed by quote.</p>` });
    return NextResponse.json({ accepted: true, referenceId });
  } catch {
    return NextResponse.json({ error: "Unable to submit this request" }, { status: 503 });
  }
}
