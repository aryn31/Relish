"use client";
import { useEffect } from "react";
/** Remembers the restaurant a diner opened (30 days) so signed-in pages can offer a way back to ordering. */
export default function RememberRestaurant({ slug, name }: { slug: string; name: string }) {
  useEffect(() => {
    document.cookie = `last_rest=${encodeURIComponent(JSON.stringify({ slug, name }))}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
  }, [slug, name]);
  return null;
}
