"use client";
import { useRef, useState } from "react";

type Labels = { label: string; change: string; save: string; cancel: string; confirm: string; warn: string };
/** Read-only account name. Editing needs an explicit "Change name" click and a confirmation; the server also enforces a 30-day cooldown. */
export default function ChangeName({ name, locked, action, labels }: { name: string; locked: string | null; action: (fd: FormData) => void | Promise<void>; labels: Labels }) {
  const [open, setOpen] = useState(false); const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="namebox">
      <div className="nameshow"><small className="muted">{labels.label}</small><strong>{name}</strong></div>
      {locked ? <span className="muted namelock">{locked}</span>
        : !open ? <button type="button" className="alt" onClick={() => setOpen(true)}>{labels.change}</button>
        : <form action={action} className="nameform" onSubmit={(e) => {
            const next = (ref.current?.value ?? "").trim();
            if (!next || next === name) { e.preventDefault(); setOpen(false); return; }
            if (!confirm(labels.confirm.replace("{name}", next))) e.preventDefault();
          }}>
            <p className="namewarn" role="note"><span aria-hidden="true">⚠️</span> {labels.warn}</p>
            <input type="hidden" name="back" value="/orders" />
            <div className="row">
              <input ref={ref} className="grow" name="name" defaultValue={name} aria-label={labels.label} autoFocus maxLength={80} />
              <button>{labels.save}</button>
              <button type="button" className="alt" onClick={() => setOpen(false)}>{labels.cancel}</button>
            </div>
          </form>}
    </div>
  );
}
