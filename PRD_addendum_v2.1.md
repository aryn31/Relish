# PRD Addendum v2.1 — Front-of-House Experience & Floor Operations

**Base document:** `PRD_find.pdf`, PRD v2.0 (13 November 2026), status "Ready for owner sign-off".
**Status:** Proposed — none of this is approved. It extends, and in places conflicts with, v2.0 and
must go through the same sign-off as Section 18 of the base PRD.
**Reason for this addendum:** the owner supplied new positioning copy describing table-side QR
ordering, a kitchen display, waiter-call, a live floor map, tipping, card/wallet payments and reviews.
Several of these are **new scope**, and a few directly contradict items v2.0 already marked
`[C]` Confirmed or explicitly excluded in Section 3.2. Rather than rewrite those sections silently,
this addendum lists the new copy, maps each capability to a requirement, and flags every conflict
for an explicit owner decision — the same pattern v2.0 used for its own `[P]` items.

Tags follow v2.0: **[C]** confirmed, **[P]** proposed (needs approval), **[X]** conflicts with a
`[C]` item or an explicit Section 3.2 exclusion in v2.0 and cannot ship as-is without a scope change.

---

## A. Source copy (owner-supplied, verbatim)

> Your waiter can't be at every table at the same time… but your website can.
>
> For example, two customers sit at Table 5 and scan your website's QR code from their phones. The
> complete menu appears in front of them — with details for every dish: allergy info, spice level,
> portion size, deals, everything.
>
> They can place the order directly from their phone. Your staff can send the order to the kitchen
> with just one tap, and cooking starts immediately. The kitchen display shows live orders, timers,
> and different cooking stations.
>
> If a customer needs something, they just click once on their phone and a waiter will be at their
> table within seconds. Your staff can see on the live floor map which table needs help.
>
> Finally, customers can add a tip to their bill and pay right at the table — whether it's cash, bank
> transfer, card, Apple Pay, or Google Pay. The receipt is instantly sent to their email, and leaving
> a review is just one tap away.
>
> On every table there's your website, and for your staff — the entire restaurant floor is visible at
> a glance.

## B. Where this copy lands in the PRD

- **Section 2.1 Vision [C]** and **Section 6 Hero/Benefits-for-owners [C]** in v2.0 already carry
  short marketing lines ("Discover Great Food. Order with Ease." / "Bring Your Restaurant Online.
  Reach More Customers."). This copy is a longer-form version of the same pitch and should replace
  or supplement the "Benefits for owners" bullet list in Section 6, item 5, once the features below
  are resolved — **do not publish it before the `[X]` items are decided**, since PUB-02 (no page may
  promise guaranteed capability it doesn't have) would be violated by advertising a kitchen display,
  tipping or card payments that don't exist yet.
- It also reads as new functional scope. That's broken out feature-by-feature below.

## C. Feature breakdown against v2.0

| # | Capability in the copy | v2.0 status | Conflict | What it would require |
|---|---|---|---|---|
| 1 | QR at table opens full menu w/ allergy info, spice level, portion, deals | Mostly covered | None | QR-01/02 and MENU-01 already cover QR + portions; **allergy info, spice level and "deals" are new menu-item fields**, not in MENU-01's field list. |
| 2 | Order placed from phone, staff sends to kitchen with one tap | Partially covered | None | CART-06/07 cover order submission. "Send to kitchen" implies a new explicit order sub-step the current model doesn't have (see #3). |
| 3 | Kitchen display: live orders, timers, cooking stations | **New** | **[X]** — Section 5.5 fixes Order Status to exactly **Pending / Completed / Cancelled**, "No Accepted, Preparing or Ready stages." Section 3.2 excludes "Separate waiter, cashier, kitchen or manager roles." | A station-level display needs either (a) a new internal prep-stage sub-status that doesn't change the customer-facing 3-state model, or (b) reopening ORD-05/5.5 and ROLE rules to add a kitchen-staff role. Both are scope changes, not bug fixes. |
| 4 | One-tap "call waiter", waiter arrives within seconds | **New** | None directly excluded, but not scoped anywhere in v2.0 | New request type, modeled like the Cancellation-Request state machine (Section 5.7): `Requested → Acknowledged → Resolved`, surfaced on a staff dashboard. Needs a response-time expectation ("within seconds") that the PRD's "no real-time push required in release 1" (ORD-06) directly undercuts — auto-refresh every 20–30s cannot deliver a "seconds" response. |
| 5 | Live floor map showing which table needs help | **New** | None directly excluded | Section 10 (Tables) only models tables as a flat list with name/status, no layout/position data. A floor map needs table coordinates, a staff-facing view, and should probably merge with #4's waiter-call signal. |
| 6 | Tipping | **New** | **[X]** — PAY-02: "Full payment only. No partial or split payments. **The exact amount due is always displayed.**" | A tip is an additional, customer-chosen amount on top of the fixed total — a new concept not covered by any PAY-0x rule. Needs its own line item on the order and a decision on whether tips go through UPI/cash the same way or need separate handling. |
| 7 | Pay by cash, bank transfer, card, Apple Pay, Google Pay | **New** | **[X]** — PAY-01: "Supported methods are UPI QR payment… and cash at counter. **No payment gateway, no automatic verification.**" Section 3.2 explicitly excludes "Online payment methods other than manually verified UPI QR and cash." | This is the single biggest scope change in the copy. Card/Apple Pay/Google Pay require integrating a real payment gateway, which v2.0 excluded on purpose for Release 1 (see v1.0→v2.0 refund-contradiction fix, Section 1.1 item 1: refunds are explicitly NOT tracked because there's no gateway). Adding a gateway reopens: PCI/compliance scope, automatic payment status (Section 14 currently has exactly Pending/Paid, no Failed/Refunded by design), and the refund exclusion in Section 3.2. This cannot be added incrementally — it changes the payment model's foundational assumption. |
| 8 | Receipt instantly emailed | **New (promoted from "later")** | **[X]** — Section 17.1: "Order-related: **no email is required**… Order emails to customers or restaurants are a candidate for a later release." | Straightforward to build (SMTP/Resend already flagged as a pre-launch TODO in `DEPLOY.md`/`backend/src/mail.ts`), but it means moving an item v2.0 explicitly deferred back into Release 1. |
| 9 | One-tap review | **New** | None directly excluded, but no review/rating model exists anywhere in v2.0 (not in Glossary, Scope, or Dashboards) | Needs a new entity (rating + optional text, tied to a completed order), a place to display it (restaurant card in the directory, Section 6 item 3), and abuse controls (one review per order, similar spirit to CART-10). |

## D. Proposed new Decision Register entries (extends Section 18)

| ID | Decision | Recommendation | Status |
|---|---|---|---|
| D-19 | Kitchen Display System — add internal prep-stage sub-status, or defer to Release 2 | Defer to Release 2; Release 1 ships with the existing Pending/Completed model and a simple "new order" dashboard alert (ORD-06), no station routing | Pending |
| D-20 | Waiter-call + live floor map | Build as Release 1.1 (post-launch) once core ordering is stable; requires near-real-time delivery, which is a bigger lift than the "20–30s auto-refresh" baseline in ORD-06 | Pending |
| D-21 | Tipping | Add as an optional line item on top of the fixed total at checkout (CART-06); keep full-payment rule (PAY-02) but make the "exact amount due" include the tip | Pending |
| D-22 | Card / Apple Pay / Google Pay via a payment gateway | **Do not fold into Release 1.** This reverses the deliberate v1.0→v2.0 decision to exclude payment gateways (Section 1.1 item 1) and reopens refunds, PCI scope and automatic payment status. Recommend a dedicated Release 2 PRD pass, not an addendum item. | Pending (owner + legal) |
| D-23 | Automatic email receipt on payment confirmation | Approved — implemented. Fires from `/admin/orders/:id/pay` via `backend/src/receipt.ts`, using the existing `sendMail` dev-mail path (still logs to the `emails` table / console until a real provider is wired, per `DEPLOY.md`) | **Implemented** |
| D-24 | Customer reviews | Defer to Release 2; needs moderation/abuse-control design (fake reviews, review bombing) that hasn't been scoped at all | Pending |
| D-25 | Allergy info, spice level, "deals" as menu-item fields | Approved — implemented. New optional `items` columns (`allergens`, `spice_level`, `deal`), same nullable-tri-state pattern as MENU-05 (veg/non-veg); surfaced on the admin item form, admin item cards, and the public/preview menu | **Implemented** |

## E. Recommendation

Ship D-23 and D-25 now — they're small, additive, and don't touch anything v2.0 already locked down.
Treat D-19, D-20, D-21 and D-24 as Release 1.1/2 candidates. **D-22 (card/Apple Pay/Google Pay) should
not be scoped as an incremental addition** — it undoes a foundational decision v2.0 made deliberately
(no gateway, no refunds, exactly two payment statuses) and needs its own requirements pass with the
business and legal, the same way Section 17.3 already flags legal items as open.

Until D-22 is resolved, the marketing copy in Section A should not be published as-is on the public
site (PUB-02) — it describes capabilities (card payments, kitchen display, instant waiter) that don't
exist in Release 1.
