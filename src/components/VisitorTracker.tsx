"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** First-party page-view beacon: anonymous random visitor id, path, referrer
 *  host only. Feeds the visitor panel in /settings. */
export default function VisitorTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || pathname.startsWith("/settings")) return;
    try {
      let visitor = localStorage.getItem("sw_visitor");
      if (!visitor) {
        visitor = Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem("sw_visitor", visitor);
      }
      const payload = JSON.stringify({ path: pathname, referrer: document.referrer, visitor });
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/api/analytics/track", new Blob([payload], { type: "application/json" }));
      } else {
        fetch("/api/analytics/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(() => {});
      }
    } catch { /* never break the page */ }
  }, [pathname]);
  return null;
}
