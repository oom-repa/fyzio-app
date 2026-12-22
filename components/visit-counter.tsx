"use client";

import { useEffect } from "react";

/** Jednou za návštěvu započítá příchod na úvodní stránku (kanál si server vezme z cookie). */
export function VisitCounter() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem("visit-counted")) return;
      sessionStorage.setItem("visit-counted", "1");
    } catch {
      return; // bez sessionStorage by se počítalo každé načtení
    }
    fetch("/api/visit", { method: "POST", keepalive: true }).catch(() => {});
  }, []);
  return null;
}
