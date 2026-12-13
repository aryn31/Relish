"use client";
import { useState } from "react";

type Labels = { open: string; title: string; points: string[]; password: string; typeDelete: string; submit: string; cancel: string; confirm: string; blocked: string };
/** Delete-account flow: an explicit "Delete my account" click, a warning, password (or typed DELETE) and a final confirmation. */
export default function DeleteAccount({ hasPassword, blocked, action, labels }: { hasPassword: boolean; blocked: boolean; action: (fd: FormData) => void | Promise<void>; labels: Labels }) {
  const [open, setOpen] = useState(false);
  if (blocked) return <p className="muted delnote">{labels.blocked}</p>;
  if (!open) return <button type="button" className="link" onClick={() => setOpen(true)}>{labels.open}</button>;
  return (
    <form action={action} className="delbox" onSubmit={(e) => { if (!confirm(labels.confirm)) e.preventDefault(); }}>
      <strong>{labels.title}</strong>
      <ul>{labels.points.map((p) => <li key={p}>{p}</li>)}</ul>
      {hasPassword
        ? <input type="password" name="password" placeholder={labels.password} aria-label={labels.password} autoComplete="current-password" required autoFocus />
        : <input name="confirm" placeholder={labels.typeDelete} aria-label={labels.typeDelete} autoComplete="off" required autoFocus />}
      <div className="row"><button className="danger">{labels.submit}</button><button type="button" className="alt" onClick={() => setOpen(false)}>{labels.cancel}</button></div>
    </form>
  );
}
