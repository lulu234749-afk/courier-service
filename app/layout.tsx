// app/layout.tsx
import type { ReactNode } from "react";
import "./globals.css";
import { Suspense } from "react";
import { AuthProvider } from "@/lib/auth-context";
import { OrdersProvider } from "@/lib/orders-context";
import ClientAnalyticsWrapper from "@/components/ClientAnalyticsWrapper";

export const metadata = {
  title: "FASTER - Professional Logistics & Courier Services",
  description: "Safe, fast, and reliable logistics services.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const isAnalyticsEnabled =
    process.env.NEXT_PUBLIC_VERCEL_ANALYTICS_ENABLED === "true";

  return (
    <html lang="en">
      <body className="font-sans antialiased bg-white text-gray-900">
        {/* ✅ Global Context Providers */}
        <AuthProvider>
          <OrdersProvider>
            {/* ✅ Wrap dynamic sections with Suspense (not <html>) */}
            <Suspense
              fallback={
                <div className="flex h-screen items-center justify-center text-gray-500">
                  Loading...
                </div>
              }
            >
              {children}
            </Suspense>
          </OrdersProvider>
        </AuthProvider>

        {/* ✅ Load analytics client wrapper conditionally */}
        {isAnalyticsEnabled && <ClientAnalyticsWrapper />}
      </body>
    </html>
  );
}
