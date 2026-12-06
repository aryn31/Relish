import Link from "next/link";
import { load } from "@/lib/api";
import { getConfig } from "@/lib/config";
import { tr } from "@/lib/i18n";
import type { Restaurant } from "@/lib/types";
import Icon from "@/components/Icon";

const PAGE = 12;
type Row = Restaurant & { cover: string | null };
type HomeData = { list: Row[]; types: string[]; collage: string[]; stats: { r: number; d: number; o: number } };
export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; type?: string; p?: string }> }) {
  const { q = "", type = "", p = "1" } = await searchParams; const { t, _ } = await tr();
  const page = Math.max(1, Number(p) || 1);
  const data = await load<HomeData>(`/api/public/home?${new URLSearchParams({ q, type, p: String(page) })}`);
  const { list, types, collage, stats: n } = data; const { feeEnabled } = await getConfig();
  const chipHref = (ty: string) => `/?${new URLSearchParams({ ...(q && { q }), ...(ty && { type: ty }) })}#restaurants`;
  const qs = (k: number) => `/?${new URLSearchParams({ ...(q && { q }), ...(type && { type }), p: String(k) })}#restaurants`;
  const regSteps = feeEnabled ? [t("o1"), t("o2"), t("o3"), t("o4"), t("o5"), t("o6")] : [t("o1"), _("We review your request and approve it"), t("o5"), t("o6")];
  return (
    <main>
      <section className="hero">
        <div className="in">
          <span className="eyebrow"><Icon name="spark" size={14} /> {_("Dine-in ordering, reimagined")}</span>
          <h1>{_("Discover great food.")}<br /><em>{_("Order with ease.")}</em></h1>
          <p className="lead">{_("Scan the QR at your table, browse the menu with photos, order and pay — no waiting for the waiter.")}</p>
          <form className="search" action="/#restaurants"><input name="q" defaultValue={q} placeholder={t("search")} aria-label={t("search")} /><button><Icon name="search" size={16} />{t("go")}</button></form>
          <div className="stats"><div><b>{n.r}</b><span>{_("Restaurants")}</span></div><div><b>{n.d}+</b><span>{_("Dishes")}</span></div><div><b>{n.o}+</b><span>{_("Orders served")}</span></div></div>
        </div>
        {collage.length >= 3 && <div className="strip" aria-hidden="true">
          {collage.map((c) => <img key={c} src={`/api/img/${c}`} alt="" />)}
        </div>}
      </section>

      <section id="restaurants">
        <div className="sec-head"><div><span className="eyebrow">{_("Explore")}</span><h2>{_("Find your next meal")}</h2></div>
          <form className="row" action="/#restaurants" style={{ flexWrap: "nowrap" }}>{type && <input type="hidden" name="type" value={type} />}<input name="q" defaultValue={q} placeholder={t("search")} aria-label={t("search")} style={{ minWidth: 230 }} /><button className="alt"><Icon name="search" size={16} /></button></form></div>
        <div className="chips"><a className={`chip ${type ? "" : "on"}`} href={chipHref("")}>{t("all_types")}</a>{types.map((x) => <a key={x} className={`chip ${type === x ? "on" : ""}`} href={chipHref(x)}>{_(x)}</a>)}</div>
        {list.length === 0 ? <p className="muted">{t("none_found")}</p> :
          <div className="rgrid" style={{ marginTop: 10 }}>
            {list.slice(0, PAGE).map((r) => (
              <Link href={`/r/${r.slug}`} className="rcard" key={r.id}>
                {r.cover && <img src={`/api/img/${r.cover}`} alt="" />}
                <span className="tag">{_(r.type)}</span><span className="go"><Icon name="up" size={20} /></span>
                <div className="body"><h3>{r.name}</h3><div className="loc"><Icon name="pin" size={14} />{r.address}</div>{r.description && <p className="desc">{r.description}</p>}</div>
              </Link>))}
          </div>}
        <p className="row" style={{ marginTop: 18 }}>{page > 1 && <Link className="btn alt" href={qs(page - 1)}>← {t("prev")}</Link>}{list.length > PAGE && <Link className="btn alt" href={qs(page + 1)}>{t("next")} →</Link>}</p>
      </section>

      <div className="sec-head" id="how-it-works"><div><span className="eyebrow">{_("How it works")}</span><h2>{_("From table to plate in three taps")}</h2></div></div>
      <section className="howsplit">
        <div><h3>{t("how_c")}</h3>
          {[t("how_c1"), t("how_c2"), t("how_c3")].map((s, i) => <div className="step" key={i}><b>{i + 1}</b><span>{s}</span></div>)}</div>
        <div><h3>{t("benefits")}</h3>
          {[t("b1"), t("b2"), t("b3"), t("b4"), t("b5"), t("b6")].map((s, i) => <div className="benefit" key={i}><i><Icon name="check" size={18} /></i>{s}</div>)}</div>
      </section>
      <section className="regsteps"><h3>{t("how_o")}</h3>
        <ol className="reglist">{regSteps.map((s, i) => <li key={i}><span>{s}</span></li>)}</ol>
      </section>

      <section className="cta"><div className="in"><h2>{t("hero_o")}</h2><p style={{ opacity: .85, margin: "0 0 26px", fontSize: "1.05rem" }}>{t("o6")}</p><Link className="btn hot lg" href="/owner/register">{t("register_cta")} <Icon name="right" size={18} /></Link></div></section>
    </main>
  );
}
