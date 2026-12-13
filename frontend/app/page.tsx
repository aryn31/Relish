import Link from "next/link";
import { redirect } from "next/navigation";
import { getConfig } from "@/lib/config";
import { tr } from "@/lib/i18n";
import { getUser } from "@/lib/auth";
import Icon, { type IconName } from "@/components/Icon";

const AR = 2200 / 1237; // all four source photos share this aspect
type Crop = { img: string; x: number; y: number; k: number };
/** Background-image style that centres a focal point (x,y as 0..1 of the photo) in a box of height/width ratio `ch`, zoomed so the photo is `k` box-widths wide. */
const crop = ({ img, x, y, k }: Crop, ch = 1): React.CSSProperties => {
  const h = k / AR, clamp = (v: number) => Math.max(0, Math.min(100, v));
  return { backgroundImage: `url(/images/${img}.jpg)`, backgroundSize: `${k * 100}% auto`, backgroundRepeat: "no-repeat",
    backgroundPosition: `${clamp(k === 1 ? 50 : ((0.5 - x * k) / (1 - k)) * 100)}% ${clamp(h === ch ? 50 : ((ch / 2 - y * h) / (ch - h)) * 100)}%` };
};
// Focal points in the supplied AI photos (docs/ originals -> public/images/*.jpg).
const PIC = {
  hero: { img: "pasta", x: 0.5, y: 0.58, k: 2 }, latte: { img: "cafe", x: 0.815, y: 0.22, k: 3.4 }, pasta: { img: "pasta", x: 0.5, y: 0.58, k: 3 },
  pancakes: { img: "cafe", x: 0.714, y: 0.607, k: 3.2 }, croissant: { img: "cafe", x: 0.446, y: 0.17, k: 4 },
  scan: { img: "scan", x: 0.485, y: 0.48, k: 2.4 }, order: { img: "order", x: 0.5, y: 0.52, k: 2.6 }, pay: { img: "order", x: 0.48, y: 0.7, k: 4 },
} satisfies Record<string, Crop>;

export default async function Home() {
  const u = await getUser();
  // the landing page is the owner pitch; signed-in diners go to their orders
  if (u?.role === "customer") redirect("/orders");
  const { t, _ } = await tr(); const { feeEnabled } = await getConfig();
  const home = u?.role === "super_admin" ? "/super" : u?.role === "restaurant_admin" ? "/admin" : null;
  const regSteps = feeEnabled ? [t("o1"), t("o2"), t("o3"), t("o4"), t("o5"), t("o6")] : [t("o1"), _("We review your request and approve it"), t("o5"), t("o6")];
  const regTitles = feeEnabled ? [_("Create your account"), _("Preview your page"), _("Get reviewed"), _("Pay the setup fee"), _("Build your menu"), _("Go live")] : [_("Create your account"), _("Get approved"), _("Build your menu"), _("Go live")];
  const regIcons: IconName[] = feeEnabled ? ["users", "search", "file", "wallet", "list", "rocket"] : ["users", "file", "list", "rocket"];
  const types: [IconName, string, string, Crop?][] = [
    ["coffee", "Cafes", "Serve more coffee lovers", PIC.latte], ["chicken", "Chicken shops", "Reach more foodies"], ["utensils", "Food courts", "Grow your counter business"],
    ["wine", "Fine dining", "Delight your premium diners", PIC.pasta], ["burger", "Fast food joints", "Get more orders"], ["soup", "And more!", "Any food business can join", PIC.pancakes],
  ];
  const feats: [IconName, string, string][] = [
    ["qr", "A QR code for every table", "Diners scan and your live menu opens at once."],
    ["list", "Easy menu management", "Update dishes, prices and availability in seconds."],
    ["bell", "Real-time orders", "New orders show up on your dashboard, with a beep."],
    ["wallet", "UPI and cash payments", "Diners pay by UPI QR or at the counter; you confirm."],
    ["lang", "English and Hindi", "Your menu and ordering pages work in both languages."],
    ["shield", "Secure by design", "Your restaurant's data is kept private and protected."],
  ];
  return (
    <main className="lp">
      <section className="lp-hero">
        <h1 className="lp-title"><small>{_("Dine-in ordering")}</small><b>Relish</b></h1>
        <div className="lp-plate" style={crop(PIC.hero)} aria-hidden="true" />
        <div className="lp-stat l"><b>1 QR</b><span>{_("for every table")}</span></div>
        <div className="lp-stat r"><b>0</b>
          <span>{_("apps for diners to install")}</span></div>
        <span className="lp-chip c1"><i><Icon name="qr" size={18} /></i>{_("QR on every table")}</span>
        <span className="lp-chip c2"><i><Icon name="bell" size={18} /></i>{_("Live order alerts")}</span>
        <div className="lp-contact"><p>{_("Get in touch:")}</p><div>
          <a href="mailto:relish976@gmail.com" aria-label={_("Email")}><Icon name="mail" size={22} /></a>
          <a href="https://www.instagram.com/maurya__shubh/" target="_blank" rel="noopener noreferrer" aria-label={_("Instagram")}><svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg></a></div></div>
        {home ? <Link className="lp-shop" href={home}>{_("Dashboard")} <Icon name="right" size={18} /></Link>
          : !u ? <Link className="lp-shop" href="/owner/register">{t("register_cta")} <Icon name="right" size={18} /></Link>
          : <a className="lp-shop" href="#how-it-works">{_("See how it works")} <Icon name="right" size={18} /></a>}
      </section>

      <div className="pz-marquee" aria-hidden="true"><div className="pz-track">
        {[0, 1].map((k) => <div key={k}>{[_("Scan"), t("order"), _("Pay"), _("Enjoy"), _("Scan"), t("order"), _("Pay"), _("Enjoy")].map((w, i) => <span key={i}>{w}<em>✦</em></span>)}</div>)}
      </div></div>

      <section className="pz pz-red">
        <div className="pz-ghost" aria-hidden="true">{_("Restaurants")}</div>
        <div className="pz-in">
          <span className="pz-eyebrow">{_("One platform. For every restaurant.")}</span>
          <h2 className="pz-h">{_("Whether you run a…")}</h2>
          <div className="pz-arches">{types.map(([ic, n, d, c]) => <div className="pz-arch" key={n}>
            {c ? <div className="pz-arch-bg" style={crop(c, 4.4 / 3)} /> : <i className="pz-arch-ic"><Icon name={ic} size={56} /></i>}
            <span className="pz-glass"><b>{_(n)}</b><small>{_(d)}</small></span></div>)}</div>
        </div>
      </section>

      <section className="pz pz-dark">
        <div className="pz-in pz-why">
          <div className="pz-whyl">
            <span className="pz-eyebrow">{_("Why choose Relish?")}</span>
            <h2 className="pz-h">{_("Everything you need to run dine-in orders")}</h2>
            <p>{_("Powerful tools designed to help restaurants take orders, manage their menu and get paid, effortlessly.")}</p>
            {home ? <Link className="pz-pill" href={home}>{_("Dashboard")} <Icon name="right" size={18} /></Link>
              : !u && <Link className="pz-pill" href="/owner/register">{_("Register now")} <Icon name="right" size={18} /></Link>}
          </div>
          <div className="pz-feats">{feats.map(([ic, n, d], k) => <div className="pz-feat" key={n}><em>0{k + 1}</em><i><Icon name={ic} size={24} /></i><b>{_(n)}</b><span>{_(d)}</span></div>)}</div>
        </div>
      </section>

      <section className="pz pz-light pz-dashsec">
        <div className="pz-ghost dark" aria-hidden="true">{_("Live")}</div>
        <div className="pz-in lp-dashgrid">
          <div className="lp-dashtext">
            <span className="pz-eyebrow">{_("Your dashboard")}</span>
            <h2 className="pz-h dark">{_("Your whole kitchen, at a glance")}</h2>
            <p>{_("See new orders the moment they come in, confirm payments with a tap and mark orders complete — all from one screen on any device.")}</p>
            <ul>{[_("New orders appear with a beep"), _("Confirm UPI and cash payments"), _("Handle cancellation requests"), _("Track what you are owed")].map((x) => <li key={x}><Icon name="check" size={18} />{x}</li>)}</ul>
          </div>
          <div className="lp-win" aria-hidden="true">
            <div className="lp-winbar"><i /><i /><i /><span>relish.app/admin</span></div>
            <div className="lp-winbody">
              <div className="lp-kpis">{([["bell", "New orders", "4"], ["mobile", "To confirm", "2"], ["check", "Completed", "18"], ["wallet", "Owed", "₹3,240"]] as [IconName, string, string][]).map(([ic, k, v]) => <div key={k}><Icon name={ic} size={16} /><small>{_(k)}</small><b>{v}</b></div>)}</div>
              <div className="lp-orders">
                {([["#128", "Table 4", "₹640", "UPI", "pending"], ["#127", "Table 2", "₹420", "Cash", "pending"], ["#126", "Table 7", "₹1,150", "UPI", "completed"], ["#125", "Table 1", "₹310", "Cash", "completed"]] as [string, string, string, string, string][]).map(([n, tb, amt, pay, st]) =>
                  <div key={n} className="lp-orow"><b>{n}</b><span>{tb}</span><span>{amt}</span><span>{pay}</span><em className={st}>{_(st === "pending" ? "Pending" : "Completed")}</em></div>)}
              </div>
              <p className="lp-sample">{_("Sample data")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="pz pz-red" id="how-it-works">
        <div className="pz-ghost" aria-hidden="true">{_("Order")}</div>
        <div className="pz-in">
          <span className="pz-eyebrow">{_("What your diners get")}</span>
          <h2 className="pz-h">{_("Three taps from table to plate")}</h2>
          <div className="pz-flow">{([[_("Scan"), _("Scan the QR code on the table"), PIC.scan], [t("order"), _("Browse your menu with photos and place an order"), PIC.order], [_("Pay"), _("Track the order and pay by UPI or cash"), PIC.pay]] as [string, string, Crop][]).map(([w, d, ic], i) =>
            <div className="pz-step" key={i}>
              <div className="pz-plate"><span style={crop(ic)} /><b>{i + 1}</b></div>
              <h3>{w}</h3><p>{d}</p></div>)}</div>
          <h3 className="pz-sub">{t("benefits")}</h3>
          <div className="pz-chips">{[t("b1"), t("b2"), t("b3"), t("b4"), t("b5"), t("b6")].map((x, i) => <span key={i}><Icon name="check" size={16} />{x}</span>)}</div>
        </div>
      </section>

      <section className="pz pz-light pz-reg">
        <div className="pz-ghost dark" aria-hidden="true">{_("Go live")}</div>
        <div className="pz-in">
          <div className="pz-reghead">
            <span className="pz-eyebrow">{_("Getting started")}</span>
            <h2 className="pz-h dark">{_("Live in {n} simple steps", { n: regSteps.length })}</h2>
            <p>{t("how_o")}</p>
          </div>
          <ol className="pz-zig">{regSteps.map((x, i) => <li key={i} className={`${i % 2 ? "r" : "l"}${i === regSteps.length - 1 ? " last" : ""}`}>
            <span className="node">{i === regSteps.length - 1 ? <Icon name="rocket" size={22} /> : i + 1}</span>
            <div className="zc"><em>0{i + 1}</em><i><Icon name={regIcons[i]} size={26} /></i><small>{_("Step")} {i + 1}</small><h3>{regTitles[i]}</h3><p>{x}</p>
              {i === regSteps.length - 1 && <span className="zlive"><b />{_("Your menu is live")}</span>}</div>
          </li>)}</ol>
        </div>
      </section>

      {!u && <section className="pz pz-final">
        <div className="pz-ghost" aria-hidden="true">{_("Join")}</div>
        <span className="pz-orb o1" style={crop(PIC.pancakes)} aria-hidden="true" />
        <span className="pz-orb o2" style={crop(PIC.croissant)} aria-hidden="true" />
        <div className="pz-in pz-finalin"><h2 className="pz-h">{_("Ready to take your restaurant to the next level?")}</h2><p>{_("Register now and put your menu on every table.")}</p>
          <Link className="pz-pill big" href="/owner/register">{t("register_cta")} <Icon name="right" size={20} /></Link></div>
      </section>}
    </main>
  );
}
