import { tr } from "@/lib/i18n";

export default async function Page() {
  const { _ } = await tr();
  return (
    <main>
      <h1>{_("Privacy Policy")}</h1>
      <div className="msg">{_("Draft prepared by the engineering team from how the platform actually works. This is not legal advice — have it reviewed by a lawyer before relying on it, and replace the bracketed placeholders with your business's real details (PRD §17.3).")}</div>

      <h2>{_("1. Who this applies to")}</h2>
      <p>{_("This policy covers customers who order through Relish and restaurant owners/staff who register and manage a restaurant on it.")}</p>

      <h2>{_("2. Information we collect")}</h2>
      <p>{_("Account information: your name, email address and a securely hashed password (we never store or can see your plaintext password), or your Google account identifier if you sign in with Google. Restaurant information: owner name, restaurant name, address, phone number, restaurant type, and optional licence numbers (FSSAI, GSTIN) if provided. Order information: the items, table and payment method you choose, and the resulting order and payment status. Technical information: your language preference and a session cookie that keeps you signed in.")}</p>

      <h2>{_("3. Information we do not collect")}</h2>
      <p>{_("Relish does not collect or store card numbers, bank account details or UPI credentials. Payments are made directly between you and the restaurant (cash at the counter, or UPI scanned in your own UPI app); we only record whether the restaurant has confirmed receiving payment.")}</p>

      <h2>{_("4. How we use this information")}</h2>
      <p>{_("To create and run your account, show you menus and let you order; to run the restaurant-registration and approval process; to let restaurants manage their own menu, tables, orders and payments; to send account and order-related emails (such as verification, password reset, and application status); and to investigate support requests or disputes.")}</p>

      <h2>{_("5. Who can see your data")}</h2>
      <p>{_("Customers can see only their own orders and payment status — sharing a table never gives another customer access to your data. A restaurant can see only orders placed at that restaurant; it cannot see another restaurant's data. Our super admin may view an individual order's details, but only for support or dispute purposes.")}</p>

      <h2>{_("6. Sharing with third parties")}</h2>
      <p>{_("We do not sell your personal data. We share information only where needed to run the platform — for example with Google, if you choose to sign in with a Google account, and with the infrastructure providers that host our servers, database and images. These providers are only permitted to use your data to provide that service to us.")}</p>

      <h2>{_("7. How long we keep information")}</h2>
      <p>{_("We keep order and payment history for as long as needed to operate the service and to support restaurants' own business recordkeeping. [The business is finalizing specific retention periods with legal advice; this section will state them once set — see PRD §17.3/§18 D-11.]")}</p>

      <h2>{_("8. Deleting your account")}</h2>
      <p>{_("You can request deletion of your customer account at any time. Your name is then removed from your past orders; the order and payment records themselves are kept, in this anonymized form, because restaurants need them for their own business records.")}</p>

      <h2>{_("9. Security")}</h2>
      <p>{_("Passwords are stored as secure one-way hashes, never in plain text, and are never visible to restaurant admins or our own staff. Data is protected in transit. No method of storage or transmission is completely secure, but we take reasonable technical and organizational measures to protect your information.")}</p>

      <h2>{_("10. Children")}</h2>
      <p>{_("Relish is not directed at children. If you are under 18, please use the platform only with the involvement of a parent or guardian.")}</p>

      <h2>{_("11. Cookies")}</h2>
      <p>{_("We use a session cookie to keep you signed in and a cookie to remember your language choice (English or Hindi). We do not use these cookies for advertising or tracking across other websites.")}</p>

      <h2>{_("12. Your rights and contact")}</h2>
      <p>{_("You can ask to see, correct or delete the personal information we hold about you by contacting us at relish976@gmail.com. For requests regarding content or grievances under applicable Indian intermediary guidelines, contact our Grievance Officer at relish976@gmail.com; [their name and designation are to be added by the business].")}</p>

      <h2>{_("13. Changes to this policy")}</h2>
      <p>{_("We may update this policy from time to time; continuing to use the platform after a change takes effect means you accept the updated policy.")}</p>
    </main>
  );
}
