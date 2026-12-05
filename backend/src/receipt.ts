import { db } from "./db";
import { sendMail } from "./mail";

type Line = { item_name: string; portion_name: string; qty: number; unit_paise: number; line_paise: number };
type OrderInfo = { number: number; table_name: string; payment_method: string; total_paise: number; customer_email: string; customer_name: string; restaurant_name: string };

const money = (paise: number) => `Rs ${(paise / 100).toFixed(2)}`;

/** Emails the customer a receipt once the restaurant confirms their payment (PAY rules, D-23). */
export async function sendReceipt(orderId: number) {
  const o = (await db.prepare(
    "SELECT o.number,o.table_name,o.payment_method,o.total_paise,u.email customer_email,u.name customer_name,r.name restaurant_name " +
    "FROM orders o JOIN users u ON u.id=o.customer_id JOIN restaurants r ON r.id=o.restaurant_id WHERE o.id=?"
  ).get(orderId)) as OrderInfo | undefined;
  if (!o) return;
  const lines = (await db.prepare("SELECT item_name,portion_name,qty,unit_paise,line_paise FROM order_lines WHERE order_id=? ORDER BY id").all(orderId)) as Line[];
  const items = lines.map((l) => `${l.qty} x ${l.item_name}${l.portion_name ? ` (${l.portion_name})` : ""} — ${money(l.line_paise)}`).join("\n");
  const body = `Hi ${o.customer_name},\n\nThanks for ordering at ${o.restaurant_name}.\n\nOrder #${o.number} · Table ${o.table_name}\n\n${items}\n\nTotal paid: ${money(o.total_paise)} (${o.payment_method === "upi" ? "UPI" : "Cash"})\n\nThis receipt confirms your payment was received.`;
  await sendMail(o.customer_email, `Receipt — ${o.restaurant_name} order #${o.number}`, body);
}
