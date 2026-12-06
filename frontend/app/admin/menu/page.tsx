import { load } from "@/lib/api";
import { inr } from "@/lib/format";
import { addCategory, renameCategory, moveCategory, deleteCategory, saveItem, toggleItem, deleteItem } from "@/app/actions/admin";
import PageHead from "@/components/PageHead";
import Flash from "@/components/Flash";
import Confirm from "@/components/Confirm";
import Select from "@/components/Select";
import { tr } from "@/lib/i18n";

type Item = { id: number; name: string; description: string; image: string | null; veg: number | null; allergens: string | null; spice_level: number | null; deal: string | null; available: number; avail_from: string | null; avail_to: string | null; category_id: number };
type Portion = { id: number; label: string; price_paise: number; available: number };

type TF = (s: string, vars?: Record<string, string | number>) => string;
function ItemForm({ item, portions, cats, _ }: { item?: Item; portions: Portion[]; cats: { id: number; name: string }[]; _: TF }) {
  const rows = [...portions, ...Array.from({ length: Math.max(2, 4 - portions.length) }, () => null)];
  return (
    <form action={saveItem} className="stack">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="row"><div className="grow"><label>{_("Name")}</label><input name="name" defaultValue={item?.name} required /></div>
        <div className="grow"><label>{_("Category")}</label><Select name="category_id" defaultValue={item ? String(item.category_id) : undefined} options={cats.map((c) => ({ value: String(c.id), label: c.name }))} /></div></div>
      <label>{_("Description (optional)")}</label><input name="description" defaultValue={item?.description} />
      <div className="row"><div><label>{_("Veg / non-veg")}</label><Select name="veg" defaultValue={item?.veg == null ? "" : String(item.veg)} options={[
          { value: "", label: _("Not set") }, { value: "1", label: _("Vegetarian") }, { value: "0", label: _("Non-vegetarian") },
        ]} /></div>
        <div><label>{_("Spice level")}</label><Select name="spice" defaultValue={item?.spice_level == null ? "" : String(item.spice_level)} options={[
          { value: "", label: _("Not set") }, { value: "0", label: _("Not spicy") }, { value: "1", label: _("Mild") }, { value: "2", label: _("Medium") }, { value: "3", label: _("Hot") },
        ]} /></div>
        <div className="grow"><label>{_("Image (JPEG, PNG or WebP, up to 5 MB)")}</label><input type="file" name="image" accept="image/jpeg,image/png,image/webp" /></div></div>
      <div className="row"><div className="grow"><label>{_("Allergens (optional)")}</label><input name="allergens" placeholder={_("e.g. Nuts, dairy")} defaultValue={item?.allergens ?? ""} /></div>
        <div className="grow"><label>{_("Deal (optional)")}</label><input name="deal" placeholder={_("e.g. 20% off, Buy 1 Get 1")} defaultValue={item?.deal ?? ""} /></div></div>
      <div><strong>{_("Prices (₹)")}</strong> <span className="muted">{_("One row with no label = one fixed price. For several portions give each a label (e.g. Half, Full).")}</span>
        {rows.map((p, i) => (
          <div className="row" key={i} style={{ marginTop: 6 }}>
            <input className="grow" name="plabel" placeholder={_("Label (e.g. Half)")} defaultValue={p?.label} aria-label={_("Portion label")} />
            <input style={{ width: 110 }} name="pprice" type="number" step="0.01" min="0.01" placeholder={_("Price")} defaultValue={p ? (p.price_paise / 100).toFixed(2) : ""} aria-label={_("Price")} />
            <label style={{ margin: 0, fontWeight: 400 }}><input type="checkbox" name="punavail" value={i} defaultChecked={p ? !p.available : false} /> {_("unavailable")}</label>
          </div>))}
      </div>
      <div><strong>{_("Available hours (optional)")}</strong> <span className="muted">{_("Only orderable between these times each day (India time). Leave both empty for all day. Overnight windows like 22:00 to 02:00 work too.")}</span>
        <div className="row" style={{ marginTop: 6 }}>
          <div><label>{_("From")}</label><input type="time" name="avail_from" defaultValue={item?.avail_from ?? ""} /></div>
          <div><label>{_("To")}</label><input type="time" name="avail_to" defaultValue={item?.avail_to ?? ""} /></div>
        </div></div>
      <label style={{ fontWeight: 400 }}><input type="checkbox" name="available" defaultChecked={item ? !!item.available : true} /> {_("Available to order")}</label>
      <button>{item ? _("Save item") : _("Add item")}</button>
    </form>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string; edit?: string }> }) {
  const { _ } = await tr(); const sp = await searchParams; const { cats, items, portions: allPor } = await load<{ cats: { id: number; name: string }[]; items: Item[]; portions: (Portion & { item_id: number })[] }>("/api/admin/menu", "/admin/menu");
  const por = (id: number) => allPor.filter((p) => p.item_id === id);
  const edit = sp.edit ? items.find((i) => i.id === Number(sp.edit)) : undefined;
  return (
    <div><PageHead title="Menu" sub="Categories, items, portions and prices." /><Flash sp={sp} />
      <h2 style={{ marginTop: 0 }}>{_("Categories")}</h2>
      <div className="card">
      <form action={addCategory} className="row"><input className="grow" name="name" placeholder={_("New category, e.g. Starters")} aria-label={_("Category name")} required /><button>{_("Add category")}</button></form>
      {cats.map((c) => (
        <div className="row" key={c.id} style={{ marginTop: 8 }}>
          <form action={renameCategory} className="row grow"><input type="hidden" name="id" value={c.id} /><input className="grow" name="name" defaultValue={c.name} aria-label={_("Category name")} /><button className="alt">{_("Rename")}</button></form>
          <form action={moveCategory}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="dir" value="up" /><button className="alt" aria-label={_("Move up")}>↑</button></form>
          <form action={moveCategory}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="dir" value="down" /><button className="alt" aria-label={_("Move down")}>↓</button></form>
          <form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><Confirm className="alt" message={_("Delete this category?")}>{_("Delete")}</Confirm></form>
        </div>))}
      </div>

      <h2>{_("Items")}</h2>
      {items.length === 0 ? <p className="muted">{_("No items yet.")}</p> :
        <div className="agrid">{items.map((i) => (
          <div className={`card acard ${i.available ? "" : "off"}`} key={i.id}>
            <div className="ph">{i.image && <img src={`/api/img/${i.image}`} alt="" />}</div>
            <div className="b">
              <div className="row" style={{ justifyContent: "space-between" }}><h3>{i.name}</h3><span className={`badge ${i.available ? "active" : "inactive"}`}>{i.available ? _("Available") : _("Off")}</span></div>
              <div className="muted" style={{ fontSize: ".85rem" }}>{cats.find((c) => c.id === i.category_id)?.name}{i.avail_from && i.avail_to && ` · 🕒 ${i.avail_from}–${i.avail_to}`}</div>
              <div style={{ fontWeight: 650 }}>{por(i.id).map((p) => `${p.label ? p.label + " " : ""}${inr(p.price_paise)}${p.available ? "" : ` (${_("off")})`}`).join(" · ")}</div>
              {(i.spice_level != null || i.allergens || i.deal) && <div className="muted" style={{ fontSize: ".8rem" }}>
                {i.spice_level != null && (["🌶️".repeat(i.spice_level) || _("Not spicy")])}
                {i.spice_level != null && i.allergens && " · "}
                {i.allergens}
                {i.deal && <> · <strong>{i.deal}</strong></>}
              </div>}
              <div className="row" style={{ marginTop: "auto", paddingTop: 6 }}>
                <a className="btn alt" href={`/admin/menu?edit=${i.id}#item-form`}>{_("Edit")}</a>
                <form action={toggleItem}><input type="hidden" name="id" value={i.id} /><button className="alt">{i.available ? _("Turn off") : _("Turn on")}</button></form>
                <form action={deleteItem}><input type="hidden" name="id" value={i.id} /><Confirm className="alt" message={_("Delete this item? Past orders keep their record.")}>{_("Delete")}</Confirm></form>
              </div></div></div>))}</div>}
      {cats.length > 0 && <><h2 id="item-form" style={{ scrollMarginTop: 90 }}>{edit ? _("Edit: {name}", { name: edit.name }) : _("Add item")}</h2><div className="card" style={{ maxWidth: 680 }}>
        <ItemForm key={edit?.id ?? "new"} item={edit} portions={edit ? por(edit.id) : []} cats={cats} _={_} /></div></>}

    </div>
  );
}
