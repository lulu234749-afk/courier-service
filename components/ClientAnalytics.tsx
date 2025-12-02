"use client";

import { Analytics } from "@vercel/analytics/next";

export default function ClientAnalytics() {
  // Render the Vercel Analytics client-only component.
  // This component will only run in the browser and therefore cannot
  // cause server/client DOM attribute mismatches.
  return <Analytics />;
}
