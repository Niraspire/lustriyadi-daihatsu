"use client";

import { useEffect, useRef } from "react";

export function VisitTracker() {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;

    // One aggregate page view per landing page load. The server debounces
    // burst requests with a short-lived cookie; no visitor identity is stored.
    void fetch("/api/visit", {
      method: "POST",
      credentials: "same-origin",
      keepalive: true,
    }).catch(() => {
      // Passive counter failure must never affect the page experience.
    });
  }, []);

  return null;
}
