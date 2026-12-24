"use client";

import { useEffect } from "react";

export function VisitTracker() {
  useEffect(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const key = `daihatsu_visit_${today}`;
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
      void fetch("/api/visit", { method: "POST" });
    } catch {
      // Ignore storage/network failures for passive visit tracking.
    }
  }, []);

  return null;
}
