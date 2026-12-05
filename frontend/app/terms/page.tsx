import { tr } from "@/lib/i18n";

export default async function Page() {
  const { _ } = await tr();
  return (
    <main>
      <h1>{_("Terms of Service")}</h1>
      <div className="msg">{_("Draft prepared by the engineering team from how the platform actually works. This is not legal advice — have it reviewed by a lawyer before relying on it, and replace the bracketed placeholders with your business's real details (PRD §17.3).")}</div>

      <h2>{_("1. What Relish is")}</h2>
      <p>{_("Relish (\"we\", \"us\", \"the platform\") lets customers discover restaurants, view menus and place dine-in orders by scanning a table QR code, and lets restaurant owners (\"restaurants\", \"you\") manage their menu, tables, orders and payments. Relish is a technology platform, not the seller of the food: each order is a transaction between the customer and the restaurant. Relish is not a party to that sale.")}</p>

      <h2>{_("2. Accounts")}</h2>
      <p>{_("Customers may browse restaurants and build a cart without an account, but must sign in (with Google or email and password) to place an order. Restaurant owners create an admin account as part of registration. You are responsible for keeping your login details secure and for activity under your account. Information you provide must be accurate; account creation alone does not activate a restaurant.")}</p>
      <p>{_("If you are under 18, you may create and use an account only with the involvement of a parent or guardian, including for any payment made at the restaurant.")}</p>

      <h2>{_("3. Placing an order")}</h2>
      <p>{_("A cart holds items from one restaurant at a time. Prices, availability and totals are confirmed by our servers at checkout; if a price has changed or an item has become unavailable since you added it, you will be shown the current price or asked to remove the item before continuing. Once submitted, an order cannot be edited by you or the restaurant — to change an order, request cancellation and place a new one.")}</p>

      <h2>{_("4. Payment")}</h2>
      <p>{_("Supported payment methods are cash at the counter and UPI, paid by scanning the restaurant's QR code in your own UPI app. Relish does not process, store, or have access to your card, bank or UPI credentials, and does not hold or guarantee any funds. Telling the app \"I have paid\" only records your claim; a payment is marked Paid only after restaurant staff independently verify they received the full amount. Card payments, digital wallets and other online payment methods are not supported in this release.")}</p>

      <h2>{_("5. Prices, taxes and fees")}</h2>
      <p>{_("Each restaurant sets and is responsible for its own menu prices. Unless a restaurant's listed price states otherwise, Relish does not add or compute taxes, service charges or delivery fees on top of the displayed price — the amount shown is the amount due.")}</p>

      <h2>{_("6. Cancellation and refunds")}</h2>
      <p>{_("You may request cancellation of an order any time before it is marked completed, with a reason; the restaurant decides whether to approve or decline the request, and an unanswered request stays pending. Cancelling an order never automatically triggers a refund in the app. If a cancelled order had already been paid, that payment remains on record as received, and any refund is handled directly between you and the restaurant, outside this platform.")}</p>

      <h2>{_("7. Restaurant registration and the setup fee")}</h2>
      <p>{_("Restaurants apply to join the platform and are reviewed before being listed. We may approve, reject or ask for corrections to an application at our discretion. Approved restaurants are charged a one-time setup fee, individually set for that restaurant, which is paid and confirmed outside the app before the restaurant can go live. Restaurants are responsible for the accuracy of their own menu, pricing, availability and restaurant information, and for complying with applicable food-safety and licensing requirements (such as FSSAI) in their jurisdiction.")}</p>

      <h2>{_("8. Acceptable use")}</h2>
      <p>{_("You agree not to misuse the platform — including placing fraudulent orders, falsely claiming a payment was made, abusing the cancellation process, attempting to access another customer's or restaurant's data, or interfering with the platform's normal operation. We may rate-limit, suspend or disable accounts that we reasonably believe are being misused.")}</p>

      <h2>{_("9. Suspending or ending access")}</h2>
      <p>{_("We may deactivate a restaurant or disable an account for a stated reason, such as a policy violation or at the restaurant's own request. Deactivation does not delete existing order or payment history, and a restaurant's outstanding records remain visible to it (read-only) while inactive. You may stop using the platform, and request deletion of your account, at any time (see our Privacy Policy).")}</p>

      <h2>{_("10. Disclaimers and liability")}</h2>
      <p>{_("The platform is provided \"as is\". Relish is not responsible for the quality, safety, preparation or timely delivery of food ordered through the platform — that responsibility sits with the restaurant that received the order. To the fullest extent permitted by law, Relish's liability for any claim relating to a customer order is limited to the value of that order, and its liability for any claim relating to a restaurant's use of the platform is limited to the setup fee that restaurant paid; this does not limit liability that cannot be limited under applicable law.")}</p>

      <h2>{_("11. Changes to these terms")}</h2>
      <p>{_("We may update these terms from time to time. Continuing to use the platform after a change takes effect means you accept the updated terms.")}</p>

      <h2>{_("12. Governing law and contact")}</h2>
      <p>{_("These terms are governed by the laws of India, and any dispute is subject to the exclusive jurisdiction of the courts of [city/state — to be set by the business, e.g. the city where it is registered]. For questions about these terms, contact us at relish976@gmail.com. Our Grievance Officer under applicable Indian intermediary guidelines can also be reached at relish976@gmail.com; [their name and designation are to be added by the business].")}</p>
    </main>
  );
}
