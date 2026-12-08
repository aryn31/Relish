import Link from "next/link";
import { getConfig } from "@/lib/config";
import { tr } from "@/lib/i18n";
import { getUser } from "@/lib/auth";
import Icon from "@/components/Icon";

export default async function Home() {
  const u = await getUser(); const { t, _ } = await tr(); const { feeEnabled } = await getConfig();
  const home = u?.role === "super_admin" ? "/super" : u?.role === "restaurant_admin" ? "/admin" : null;
  const regSteps = feeEnabled ? [t("o1"), t("o2"), t("o3"), t("o4"), t("o5"), t("o6")] : [t("o1"), _("We review your request and approve it"), t("o5"), t("o6")];
  return (
    <main>
      <section className="hero">
        <div className="in">
          <span className="eyebrow"><Icon name="store" size={14} /> {_("For restaurant owners")}</span>
          <h1>{_("Bring your restaurant online.")}<br /><em>{_("Let tables order themselves.")}</em></h1>
          <p className="lead">{_("Give every table a QR code that opens your live menu. Diners order and pay from their phone, and every order lands in one dashboard — no app to install, no waiting for the waiter.")}</p>
          <div className="row" style={{ justifyContent: "center", marginTop: 8 }}>{home ? <Link className="btn hot lg" href={home}>{_("Dashboard")} <Icon name="right" size={18} /></Link> : !u && <Link className="btn hot lg" href="/owner/register">{t("register_cta")} <Icon name="right" size={18} /></Link>}{!u && <Link className="btn alt lg" href="/login">{t("signin")}</Link>}</div>
        </div>
      </section>

      <div className="sec-head" id="how-it-works"><div><span className="eyebrow">{_("Why Relish")}</span><h2>{_("Everything you need to run dine-in orders")}</h2></div></div>
      <section className="howsplit">
        <div><h3>{_("What your diners get")}</h3>
          {[_("Scan the QR code on the table"), _("Browse your menu with photos and place an order"), _("Track the order and pay by UPI or cash")].map((x, i) => <div className="step" key={i}><b>{i + 1}</b><span>{x}</span></div>)}</div>
        <div><h3>{t("benefits")}</h3>
          {[t("b1"), t("b2"), t("b3"), t("b4"), t("b5"), t("b6")].map((s, i) => <div className="benefit" key={i}><i><Icon name="check" size={18} /></i>{s}</div>)}</div>
      </section>
      <section className="regsteps"><h3>{t("how_o")}</h3>
        <ol className="reglist">{regSteps.map((s, i) => <li key={i}><span>{s}</span></li>)}</ol>
      </section>

      {!u && <section className="cta"><div className="in"><h2>{t("hero_o")}</h2><p style={{ opacity: .85, margin: "0 0 26px", fontSize: "1.05rem" }}>{t("o6")}</p><Link className="btn hot lg" href="/owner/register">{t("register_cta")} <Icon name="right" size={18} /></Link></div></section>}
    </main>
  );
}
