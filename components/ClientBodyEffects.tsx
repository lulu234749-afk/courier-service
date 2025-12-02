// components/ClientBodyEffects.tsx
"use client";

import { useEffect } from "react";

type Props = {
  bodyClass?: string;
  htmlLang?: string;
};

export default function ClientBodyEffects({ bodyClass, htmlLang }: Props) {
  useEffect(() => {
    // Save previous values so we can restore them on unmount
    const prevBodyClass = typeof document !== "undefined" ? document.body.className : "";
    const prevHtmlLang =
      typeof document !== "undefined" && document.documentElement
        ? document.documentElement.lang
        : "";

    // Apply new values (only on client)
    if (typeof document !== "undefined") {
      if (typeof bodyClass === "string") {
        document.body.className = bodyClass;
      }
      if (typeof htmlLang === "string") {
        document.documentElement.lang = htmlLang;
      }
    }

    return () => {
      // Restore previous values when component unmounts
      if (typeof document !== "undefined") {
        document.body.className = prevBodyClass;
        if (prevHtmlLang) {
          document.documentElement.lang = prevHtmlLang;
        }
      }
    };
  }, [bodyClass, htmlLang]);

  return null;
}
