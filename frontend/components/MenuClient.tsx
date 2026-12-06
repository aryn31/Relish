"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { MenuData } from "@/lib/types";
import { useT } from "@/components/I18n";
import { readCart, writeCart, cartCount, type Cart } from "@/lib/cart";
import Select from "@/components/Select";

const inr = (p: number) => { const [i, d] = (p / 100).toFixed(2).split("."); const l = i.slice(-3), r = i.slice(0, -3); return "₹" + (r ? r.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," : "") + l + "." + d; };

export default function MenuClient({ restaurantId, slug, name, menu, labels, disabled }: { restaurantId: number; slug: string; name: string; menu: MenuData; labels: Record<string, string>; disabled?: boolean }) {
  const _ = useT();
  const [cart, setCart] = useState<Cart | null>(null);
  const [pick, setPick] = useState<Record<number, number>>({});
  useEffect(() => { setCart(readCart()); }, []);

  function add(item: MenuData["cats"][0]["items"][0]) {
    const pid = pick[item.id] ?? item.portions.find((p) => p.available)?.id; const p = item.portions.find((x) => x.id === pid); if (!p) return;
    let c = cart && cart.restaurantId === restaurantId ? cart : null;
    if (!c && cart && cart.lines.length && !confirm(_("Your cart has items from another restaurant. Clear it and start a new cart here?"))) return;
    c = c ?? { restaurantId, slug, name, updated: Date.now(), lines: [] };
    const ex = c.lines.find((l) => l.portionId === p.id);
    if (ex) ex.qty = Math.min(ex.qty + 1, 50); else c.lines.push({ itemId: item.id, portionId: p.id, name: item.name, portion: p.label, price: p.price, qty: 1 });
    c.updated = Date.now(); writeCart(c); setCart({ ...c });
  }
  function dec(item: MenuData["cats"][0]["items"][0]) {
    const pid = pick[item.id] ?? item.portions.find((p) => p.available)?.id;
    if (!cart || cart.restaurantId !== restaurantId) return;
    const ex = cart.lines.find((l) => l.portionId === pid); if (!ex) return;
    const lines = ex.qty <= 1 ? cart.lines.filter((l) => l.portionId !== pid) : cart.lines.map((l) => l.portionId === pid ? { ...l, qty: l.qty - 1 } : l);
    if (!lines.length) { writeCart(null); setCart(null); return; }
    const c = { ...cart, lines, updated: Date.now() }; writeCart(c); setCart(c);
  }
  const mine = cart && cart.restaurantId === restaurantId ? cart : null;
  const count = mine ? cartCount(mine) : 0, total = mine ? mine.lines.reduce((s, l) => s + l.price * l.qty, 0) : 0;

  return (
    <>
      {menu.cats.length === 0 && <p className="muted">{_("No items yet.")}</p>}
      {menu.cats.length > 1 && <nav className="mnav chips">{menu.cats.map((c) => <a key={c.id} className="chip" href={`#cat-${c.id}`}>{c.name}</a>)}</nav>}
      {menu.cats.map((c) => (
        <section key={c.id} id={`cat-${c.id}`} className="cathead"><h2>{c.name}</h2>
          <div className="mgrid">
          {c.items.map((i) => {
            const sel = i.portions.find((p) => p.id === (pick[i.id] ?? i.portions.find((x) => x.available)?.id)); const ok = i.available && i.portions.some((p) => p.available);
            const multi = i.portions.length > 1 || !!i.portions[0]?.label;
            const curQty = mine?.lines.find((l) => l.portionId === sel?.id)?.qty ?? 0;
            return (
              <div className="mcard" key={i.id} style={ok ? undefined : { opacity: .6 }}>
                <div className="ph">{i.image && <img src={`/api/img/${i.image}`} alt={i.name} loading="lazy" />}
                  {i.veg !== null && <span className="vt"><span className={`dot ${i.veg ? "v" : "n"}`} />{i.veg ? labels.veg : labels.nonveg}</span>}
                  {i.deal && <span className="deal">{i.deal}</span>}</div>
                <div className="info">
                  <h3>{i.name}</h3>
                  {i.description && <p className="d">{i.description}</p>}
                  {(i.spice_level != null || i.allergens) && <p className="d muted" style={{ fontSize: ".8rem" }}>
                    {i.spice_level != null && <span aria-label={`${_("Spice level")}: ${i.spice_level}/3`}>{"🌶️".repeat(i.spice_level) || _("Not spicy")}</span>}
                    {i.spice_level != null && i.allergens && " · "}
                    {i.allergens && <span>{_("Contains")}: {i.allergens}</span>}
                  </p>}
                  {multi && <Select aria-label={_("Portion")} value={sel ? String(sel.id) : undefined} onChange={(v) => setPick({ ...pick, [i.id]: Number(v) })}
                    options={i.portions.map((p) => ({ value: String(p.id), label: `${p.label} — ${inr(p.price)}${p.available ? "" : ` (${labels.unavailable})`}`, disabled: !p.available }))} />}
                  <div className="foot">
                    <span className="price">{inr((sel ?? i.portions[0]).price)}</span>
                    {!ok ? <span className="badge cancelled">{i.timed_off ? `${labels.available_at} ${i.avail_from}–${i.avail_to}` : labels.unavailable}</span> :
                     curQty > 0 ? <div className="qty">
                       <button aria-label={_("Decrease")} disabled={disabled} onClick={() => dec(i)}>−</button>
                       <b>{curQty}</b>
                       <button aria-label={_("Increase")} disabled={disabled || curQty >= 50} onClick={() => add(i)}>+</button>
                     </div> :
                     <button className="addbtn" aria-label={`${labels.add_to_cart} ${i.name}`} disabled={disabled || !sel?.available} onClick={() => add(i)}>+</button>}
                  </div>
                </div>
              </div>);
          })}
          </div>
        </section>))}
      {!disabled && count > 0 && <div className="cartbar"><span>{count > 1 ? _("{n} items", { n: count }) : _("{n} item", { n: count })} · <strong>{inr(total)}</strong></span><Link className="btn" href={`/r/${slug}/checkout`}>{labels.checkout} →</Link></div>}
    </>
  );
}
