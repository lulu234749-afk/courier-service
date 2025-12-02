// components/ClientAnalyticsWrapper.tsx
"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const ClientAnalytics = dynamic(
  async () => {
    const mod = await import("@vercel/analytics/next");

    // type-guard: prefer named export `Analytics`, otherwise try default export
    if (mod && typeof mod === "object" && "Analytics" in mod) {
      return (mod as { Analytics: ComponentType }).Analytics;
    }

    // fallback to default export (if the package exposes default)
    return (mod as { default: ComponentType }).default;
  },
  { ssr: false }
);

export default function ClientAnalyticsWrapper() {
  return <ClientAnalytics />;
}
