import nodemailer from "nodemailer";
import { db } from "./db";

const SMTP_USER = process.env.SMTP_USER || "relish976@gmail.com";
// Needs a Gmail App Password (Google Account → Security → 2-Step Verification → App passwords), not the account password.
const transport = process.env.SMTP_PASS ? nodemailer.createTransport({ service: "gmail", auth: { user: SMTP_USER, pass: process.env.SMTP_PASS } }) : null;

/** Every email is recorded in the `emails` table regardless (seen at /super/emails). It is actually
 *  sent via Gmail SMTP when SMTP_PASS is set; otherwise it only logs to the console (dev/CI). */
export async function sendMail(to: string, subject: string, body: string) {
  await db.prepare("INSERT INTO emails(to_addr,subject,body) VALUES(?,?,?)").run(to, subject, body);
  if (!transport) return console.log(`\n[email] to=${to} subject=${subject}\n${body}\n`);
  try { await transport.sendMail({ from: `Relish <${SMTP_USER}>`, to, subject, text: body }); }
  catch (e) { console.error(`[email] failed to send to=${to}:`, e); }
}
export const baseUrl = () => process.env.BASE_URL || "http://localhost:3000";
