"use client";

import { useLayoutEffect } from "react";

export function DocumentLocale({ locale }: { locale: "en" | "fa" }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const previousLang = root.lang;
    const previousDirection = root.dir;
    root.lang = locale === "fa" ? "fa-IR" : "en";
    root.dir = locale === "fa" ? "rtl" : "ltr";

    return () => {
      root.lang = previousLang;
      root.dir = previousDirection;
    };
  }, [locale]);

  return null;
}
