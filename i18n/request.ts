// i18n/request.ts
import { getRequestConfig } from "next-intl/server";

// Whitelisted locales — keep synchronized with your middleware/locales config
const locales = ["en", "es", "fr", "de", "zh", "ar"];

export default getRequestConfig(async ({ locale }) => {
  // ADD THIS VALIDATION:
  if (!locale || !locales.includes(locale)) {
    const fallbackMessages = (await import(`../messages/en.json`)).default;
    return {
      locale: "en",
      messages: fallbackMessages,
    };
  }

  // Default to English if locale not provided (defensive; above covers missing/invalid)
  const activeLocale = locale ?? "en";

  try {
    // Try to load the locale file (e.g., fr.json, es.json, etc.)
    const messages = (await import(`../messages/${activeLocale}.json`)).default;

    return {
      locale: activeLocale,
      messages,
    };
  } catch (error) {
    console.error(
      `❌ Failed to load locale "${activeLocale}". Falling back to English.`,
      error
    );

    // Fallback to English messages if locale file missing or invalid
    const fallbackMessages = (await import(`../messages/en.json`)).default;

    return {
      locale: "en",
      messages: fallbackMessages,
    };
  }
});
