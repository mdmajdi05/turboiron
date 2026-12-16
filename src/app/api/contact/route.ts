import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSiteConfig } from "@/lib/data";
import { allowRateLimit, containsHeaderInjection, htmlEscape, isLiveEmailConfigured, requestIp, safeEmailAddress, safePageUrl, verifyFormTimeToken, verifyTurnstile } from "@/lib/security";
import { sendEmail } from "@/lib/mailer";
export const dynamic = "force-dynamic";
const schema=z.object({name:z.string().trim().min(1).max(100),email:z.string().trim().email().max(254),phone:z.string().trim().max(32).default(""),subject:z.string().trim().min(1).max(140),message:z.string().trim().min(10).max(2000),website:z.string().max(500).default(""),formTimeToken:z.string().min(100).max(256),turnstileToken:z.string().min(1).max(4096),pageUrl:z.string().max(2048).default("")}).strict();
export async function POST(request:NextRequest){
  const ip=requestIp(request);const rate=allowRateLimit(`contact:${ip}`,5,10*60_000);if(!rate.allowed)return NextResponse.json({error:"Unable to submit this request"},{status:429,headers:{"Retry-After":String(rate.retryAfterSeconds)}});
  let body:unknown;try{body=await request.json()}catch{return NextResponse.json({error:"Unable to submit this request"},{status:400})}
  const parsed=schema.safeParse(body);if(!parsed.success)return NextResponse.json({error:"Unable to submit this request"},{status:400});const data=parsed.data;
  if(data.website)return NextResponse.json({accepted:true});if(!verifyFormTimeToken(data.formTimeToken))return NextResponse.json({error:"Unable to submit this request"},{status:400});
  if(!safeEmailAddress(data.email)||[data.name,data.phone,data.subject,data.message].some(containsHeaderInjection))return NextResponse.json({error:"Unable to submit this request"},{status:400});
  if(!isLiveEmailConfigured()||!await verifyTurnstile(data.turnstileToken,ip))return NextResponse.json({error:"Unable to submit this request"},{status:503});
  const pageUrl=safePageUrl(data.pageUrl);const text=[`Name: ${data.name}`,`Email: ${data.email}`,`Phone: ${data.phone||"Not provided"}`,`Subject: ${data.subject}`,`Message: ${data.message}`,`Timestamp (UTC): ${new Date().toISOString()}`,`Page URL: ${pageUrl}`].join("\n");
  const html=`<h2>TurboIron contact request</h2><table style="border-collapse:collapse;width:100%">${[["Name",data.name],["Email",data.email],["Phone",data.phone],["Subject",data.subject],["Message",data.message],["Timestamp UTC",new Date().toISOString()],["Page URL",pageUrl]].map(([a,b])=>`<tr><th style="text-align:left;border:1px solid #ddd;padding:8px">${htmlEscape(a)}</th><td style="border:1px solid #ddd;padding:8px;white-space:pre-wrap">${htmlEscape(b||"Not provided")}</td></tr>`).join("")}</table>`;
  const site = await getSiteConfig();
  try{await sendEmail({to:site.contact.generalEmail,replyTo:data.email,subject:`[TurboIron Contact] ${data.subject} - ${data.name}`,text,html});return NextResponse.json({accepted:true})}catch{return NextResponse.json({error:"Unable to submit this request"},{status:503})}
}
