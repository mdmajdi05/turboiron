import "server-only";
import nodemailer from "nodemailer";

export async function sendEmail({ to, replyTo, subject, text, html }: { to: string; replyTo?: string; subject: string; text: string; html: string }) {
  const port = Number(process.env.SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  });
  await transport.sendMail({ from: process.env.SMTP_FROM, to, replyTo, subject, text, html });
}
