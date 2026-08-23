"use client";

import { useEffect } from "react";

// Year-end reports get printed on paper — always print in light mode
// regardless of the viewer's dark mode setting, so it doesn't come out
// as a black page with barely-visible text. Restores their actual
// preference once the print dialog closes.
export default function PrintLightMode() {
  useEffect(() => {
    function forceLight() {
      document.documentElement.classList.remove("dark");
    }
    function restoreTheme() {
      const stored = localStorage.getItem("theme");
      const isDark =
        stored === "dark" ||
        (stored !== "light" &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.classList.toggle("dark", isDark);
    }
    window.addEventListener("beforeprint", forceLight);
    window.addEventListener("afterprint", restoreTheme);
    return () => {
      window.removeEventListener("beforeprint", forceLight);
      window.removeEventListener("afterprint", restoreTheme);
    };
  }, []);

  return null;
}
