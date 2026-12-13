import "server-only";
import { cookies } from "next/headers";

export const LAST_COOKIE = "last_rest";
export type LastRestaurant = { slug: string; name: string };
/** The restaurant the visitor last opened (set by <RememberRestaurant>), validated since the cookie is client-writable. */
export async function lastRestaurant(): Promise<LastRestaurant | null> {
  try {
    const raw = (await cookies()).get(LAST_COOKIE)?.value; if (!raw) return null;
    const v = JSON.parse(decodeURIComponent(raw)) as Partial<LastRestaurant>;
    if (typeof v.slug !== "string" || typeof v.name !== "string" || !/^[a-z0-9-]{1,80}$/i.test(v.slug) || !v.name.trim() || v.name.length > 80) return null;
    return { slug: v.slug, name: v.name };
  } catch { return null; }
}
