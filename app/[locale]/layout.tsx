// app/[locale]/layout.tsx
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { Poppins } from "next/font/google";
import { AuthProvider } from "@/lib/auth-context";
import { OrdersProvider } from "@/lib/orders-context";
import { Toaster } from "@/components/ui/toaster";
import { Suspense } from "react";
import Script from "next/script";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
});

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>; // ← Add Promise here
};

export default async function LocaleLayout({ children, params }: Props) {
  const resolvedParams = await params;
  const activeLocale = resolvedParams?.locale ?? "en";

  // ✅ Load localized messages on the server (fallback to empty object)
  const messages = (await getMessages({ locale: activeLocale }).catch(() => ({}))) as Record<
    string,
    string | Record<string, string>
  >;

  const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <>
      {/* ✅ Conditionally load Google Analytics only when env var is defined */}
      {GA_MEASUREMENT_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}', {
                page_path: window.location.pathname,
              });
            `}
          </Script>
        </>
      )}

      {/* ✅ Locale + App Context Providers */}
      <Suspense fallback={<div>Loading locale resources...</div>}>
        <div className={poppins.variable}>
          <NextIntlClientProvider locale={activeLocale} messages={messages}>
            <AuthProvider>
              <OrdersProvider>{children}</OrdersProvider>
              <Toaster />
            </AuthProvider>
          </NextIntlClientProvider>
        </div>
      </Suspense>
    </>
  );
}
