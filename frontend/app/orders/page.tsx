import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { load } from "@/lib/api";
import { inr } from "@/lib/format";
import { tr } from "@/lib/i18n";
import { updateProfile, deleteMyAccount } from "../actions/auth";
import PageHead from "@/components/PageHead";
import Flash from "@/components/Flash";
import AutoRefresh from "@/components/AutoRefresh";
import { lastRestaurant } from "@/lib/last";
import Icon from "@/components/Icon";
import Confirm from "@/components/Confirm";
import ChangeName from "@/components/ChangeName";
import DeleteAccount from "@/components/DeleteAccount";

type Order = { id: number; public_id: string; number: number; status: "pending" | "completed" | "cancelled"; payment_status: "pending" | "paid"; table_name: string; total_paise: number; created_at: string; rname: string; cover: string | null };

export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const sp = await searchParams; const u = await requireUser("/orders"); const { t, _, fd, lang } = await tr();
  const { orders } = await load<{ orders: Order[] }>("/api/orders", "/orders"); const last = await lastRestaurant();
  const active = orders.filter((o) => o.status === "pending");
  const blocked = orders.some((o) => o.status !== "cancelled" && (o.status === "pending" || o.payment_status === "pending"));
  const nameNext = u.name_changed_at ? u.name_changed_at + 30 * 86400_000 : 0;
  const nameLock = nameNext > Date.now() ? _("You can change your name again on {date}.", { date: new Date(nameNext).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" }) }) : null;
  return (
    <main style={{ maxWidth: 820 }}><PageHead title={_("Welcome back, {name}", { name: u.name.split(" ")[0] })} sub={t("my_orders") + " — " + _("Track your orders and payments.")}>
        {last && <Link className="btn hot" href={`/r/${last.slug}`}><Icon name="utensils" size={16} />{_("Back to {name}", { name: last.name })}</Link>}</PageHead>
      {active.length > 0 && <Link className="msg orderlive" href={`/orders/${active[0].public_id}`}><b><i /> {_("{n} order in progress", { n: active.length })}</b><span>{active[0].rname} · #{active[0].number} → {_("Track order")}</span></Link>}
      <Flash sp={sp} /><AutoRefresh seconds={25} />
      {orders.length === 0 && <p className="muted">{_("No orders yet.")} {_("Scan the QR code at your table to order.")}</p>}
      <div className="stack">{orders.map((o) => (
        <Link key={o.id} href={`/orders/${o.public_id}`} className="card ordcard">
          {o.cover ? <img className="im" src={`/api/img/${o.cover}`} alt="" /> : <div className="im" />}
          <div className="info"><div className="row"><strong style={{ fontSize: "1.05rem" }}>{o.rname}</strong><span className="muted">#{o.number}</span></div>
            <div className="row" style={{ margin: "6px 0" }}><span className={`badge ${o.status}`}>{t(o.status)}</span><span className={`badge ${o.payment_status}`}>{o.payment_status === "paid" ? t("paid") : t("payment_pending")}</span></div>
            <div className="muted" style={{ fontSize: ".88rem" }}>{t("table")} {o.table_name} · {fd(o.created_at)}</div></div>
          <div className="tot">{inr(o.total_paise)}</div></Link>))}</div>
      {u.role === "customer" && <><h2 style={{ fontSize: "1.2rem" }}>{_("Account")}</h2>
        <ChangeName name={u.name} action={updateProfile} locked={nameLock}
          labels={{ label: _("Name"), change: _("Change name"), save: t("save"), cancel: t("cancel"), confirm: _("Change your name to {name}? You can only change it once every 30 days."), warn: _("Heads up: you can only change your name once every 30 days. After you save, it will be locked until then.") }} />
        <div style={{ marginTop: 14 }}><DeleteAccount hasPassword={!!u.has_password} blocked={blocked} action={deleteMyAccount}
          labels={{ open: _("Delete my account"), title: _("Delete your account permanently?"),
            points: [_("This cannot be undone and you will be signed out everywhere."), _("Your name is removed from past orders; the restaurants keep the order records."), _("You can sign up again later with the same email as a new account.")],
            password: _("Enter your password to confirm"), typeDelete: _("Type DELETE to confirm"), submit: _("Delete permanently"), cancel: t("cancel"),
            confirm: _("Last check: permanently delete your account?"), blocked: _("You have an order in progress or an unpaid bill. Finish or cancel it before you can delete your account.") }} /></div></>}
    </main>
  );
}
