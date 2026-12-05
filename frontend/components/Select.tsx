"use client";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type SelectOption = { value: string; label: string; disabled?: boolean };
type Pos = { top: number; left: number; width: number; flip: boolean };

/** Custom-styled dropdown, drop-in for native <select>. Renders a hidden input so it still
 *  works inside plain forms (server actions and GET filter forms) when given a `name`; supports
 *  controlled (`value`/`onChange`) use otherwise. The panel is portaled to <body> and positioned
 *  from the button's real coordinates, flipping above it when short on room below — otherwise it
 *  gets clipped by any ancestor with overflow:hidden (menu cards, etc.) or cut off at the viewport
 *  edge. Keyboard: Up/Down/Enter/Escape. */
export default function Select({ id, name, options, defaultValue, value, onChange, placeholder, disabled, className, style, "aria-label": ariaLabel }: {
  id?: string; name?: string; options: SelectOption[]; defaultValue?: string; value?: string; onChange?: (v: string) => void;
  placeholder?: string; disabled?: boolean; className?: string; style?: React.CSSProperties; "aria-label"?: string;
}) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  // Matches native <select>: with no defaultValue/value at all, the first option is selected.
  const [inner, setInner] = useState(() => defaultValue ?? value ?? options[0]?.value ?? "");
  const cur = value !== undefined ? value : inner;
  const [hi, setHi] = useState(() => Math.max(0, options.findIndex((o) => o.value === cur)));
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  function place() {
    const r = btn.current?.getBoundingClientRect(); if (!r) return;
    const below = window.innerHeight - r.bottom, above = r.top;
    const flip = below < 220 && above > below;
    setPos({ top: flip ? r.top : r.bottom, left: r.left, width: r.width, flip });
  }
  function openNow() { place(); setOpen(true); }

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { const t = e.target as Node; if (wrap.current?.contains(t) || list.current?.contains(t)) return; setOpen(false); };
    const close = () => setOpen(false);
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => { document.removeEventListener("mousedown", onDoc); window.removeEventListener("scroll", close, true); window.removeEventListener("resize", close); };
  }, [open]);

  const selected = options.find((o) => o.value === cur);
  function choose(v: string) { if (value === undefined) setInner(v); onChange?.(v); setOpen(false); }
  function onKey(e: React.KeyboardEvent) {
    if (disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setHi(Math.max(0, options.findIndex((o) => o.value === cur))); openNow(); }
      return;
    }
    if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(options.length - 1, h + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const o = options[hi]; if (o && !o.disabled) choose(o.value); }
    else if (e.key === "Escape" || e.key === "Tab") setOpen(false);
  }

  return (
    <div className={`csel${className ? ` ${className}` : ""}`} style={style} ref={wrap}>
      {name && <input type="hidden" name={name} value={cur} />}
      <button type="button" id={id} ref={btn} className="cselbtn" aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel}
        aria-activedescendant={open ? `${uid}-${hi}` : undefined} disabled={disabled}
        onClick={() => (open ? setOpen(false) : openNow())} onKeyDown={onKey}>
        <span className={selected ? "cselv" : "cselv ph"}>{selected ? selected.label : (placeholder ?? "")}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="cselcv" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && pos && typeof document !== "undefined" && createPortal(
        <ul ref={list} className="csellist" role="listbox" style={{
          position: "fixed", left: pos.left, minWidth: pos.width,
          ...(pos.flip ? { bottom: window.innerHeight - pos.top + 6 } : { top: pos.top + 6 }),
        }}>
          {options.map((o, i) => (
            <li key={o.value} id={`${uid}-${i}`} role="option" aria-selected={o.value === cur}
              className={`${o.value === cur ? "on" : ""}${i === hi ? " hi" : ""}${o.disabled ? " dis" : ""}`}
              onMouseEnter={() => setHi(i)} onClick={() => !o.disabled && choose(o.value)}>
              {o.label}
            </li>
          ))}
        </ul>,
        document.body
      )}
    </div>
  );
}
