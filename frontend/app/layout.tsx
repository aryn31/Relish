import "./globals.css";
import { Inter, Plus_Jakarta_Sans, Noto_Sans_Devanagari } from "next/font/google";
import Link from "next/link";
import type { Metadata } from "next";
import { getUser } from "@/lib/auth";
import { lastRestaurant } from "@/lib/last";
import { tr } from "@/lib/i18n";
import Logo from "@/components/Logo";
import Icon from "@/components/Icon";
import LangSwitch from "@/components/LangSwitch";
import { signOut } from "./actions/auth";
import { I18nProvider } from "@/components/I18n";

const sans = Inter({ subsets: ["latin"], variable: "--font", display: "swap" });
const display = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--display", display: "swap" });
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari", "latin"], variable: "--font-hi", display: "swap" });
export const metadata: Metadata = { title: "Relish", description: "QR menus and dine-in ordering for restaurants." };
export const dynamic = "force-dynamic";

/** Lucide dropped brand glyphs; this is Feather's instagram.svg (same MIT-licensed lineage lucide forked from), kept local since it's a one-off. */
function InstagramGlyph() {
  return <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>;
}

export default async function Root({ children }: { children: React.ReactNode }) {
  const u = await getUser(); const { t, _, lang } = await tr(); const last = u?.role === "customer" ? await lastRestaurant() : null;
  const home = u?.role === "super_admin" ? "/super" : u?.role === "restaurant_admin" ? "/admin" : null;
  return (
    <html lang={lang}><head><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
      <body className={`${sans.variable} ${display.variable} ${deva.variable}`}>
        <header className="top"><div className="in">
          <Link href="/" className="logo"><Logo />{t("site")}</Link>
          <nav>
            {last && <Link href={`/r/${last.slug}`} className="navrest" title={_("Back to {name}", { name: last.name })}><Icon name="utensils" size={16} /><span>{last.name}</span></Link>}
            {u?.role === "customer" && <Link href="/orders"><Icon name="receipt" size={16} />{t("my_orders")}</Link>}
            {home && <Link href={home}><Icon name="dash" size={16} />{_("Dashboard")}</Link>}
            <LangSwitch lang={lang} />
            {u ? <form action={signOut}><button className="userpill" title={t("signout")}><i>{u.name.trim()[0]?.toUpperCase()}</i><span>{u.name.split(" ")[0]} · {t("signout")}</span></button></form>
              : <Link href="/login" className="signpill">{t("signin")}</Link>}
            {!u && <Link className="btn hot" href="/owner/register">{t("register_cta")}</Link>}
          </nav>
        </div></header>
        <I18nProvider lang={lang}>{children}</I18nProvider>
        <footer>
          <div className="fin">
            <div className="fcol fbrand">
              <Link href="/" className="flogo"><Logo size={24} />{t("site")}</Link>
              <p>{_("Dine-in ordering for restaurants and the people who eat at them.")}</p>
              <div className="fsocial">
                <a className="ficon" href="https://www.instagram.com/maurya__shubh/" target="_blank" rel="noopener noreferrer" aria-label={_("Instagram")}><InstagramGlyph /></a>
                <a className="ficon" href="mailto:relish976@gmail.com" aria-label={_("Email")}><Icon name="mail" size={17} /></a>
              </div>
            </div>
            <div className="fcol">
              <h4>{_("Company")}</h4>
              <Link href="/#how-it-works">{_("How It Works")}</Link>
              {!u && <Link href="/owner/register">{t("register_cta")}</Link>}
              {!u && <Link href="/login">{t("signin")}</Link>}
            </div>
            <div className="fcol">
              <h4>{_("Legal")}</h4>
              <Link href="/terms">{t("terms")}</Link>
              <Link href="/privacy">{t("privacy")}</Link>
              <Link href="/credits">{_("Photo credits")}</Link>
            </div>
            <div className="fcol">
              <h4>{_("Get in Touch")}</h4>
              <p className="fnote">{_("Questions, feedback or a partnership idea — we'd love to hear from you.")}</p>
              <a href="mailto:relish976@gmail.com">relish976@gmail.com</a>
              <a href="https://www.instagram.com/maurya__shubh/" target="_blank" rel="noopener noreferrer">{_("Instagram")}</a>
            </div>
          </div>
          <div className="fcopy">{_("© {year} Relish · Made with love for restaurants and the people who eat at them.", { year: new Date().getFullYear() })}</div>
        </footer>
      </body></html>
  );
}
