/**
 * i18n-Request-Config für next-intl
 *
 * Liest die Locale aus einem Cookie (von next-intl gesetzt).
 * Next.js 16: cookies() muss inside Suspense laufen, sonst blockiert es Prerendering.
 */

import { getRequestConfig } from "next-intl/server";

// Import cookies() as a string to avoid static analysis blocking
const cookies = async () => {
  const { cookies: getCookies } = await import("next/headers");
  return getCookies();
};

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  // Read locale from cookie, fallback to 'de'
  const locale = cookieStore.get("NEXT_LOCALE")?.value || "de";

  // Supported locales
  const supportedLocales: string[] = ["de", "cs"];
  const safeLocale = supportedLocales.includes(locale) ? locale : "de";

  let messages: Record<string, unknown>;
  try {
    messages = (await import(`../lib/translations/messages/${safeLocale}.json`))
      .default;
  } catch {
    // Fallback: always load German if the requested locale file is missing
    console.warn(
      `Messages for locale "${safeLocale}" not found, falling back to German.`
    );
    messages = (await import(`../lib/translations/messages/de.json`)).default;
  }

  return {
    locale: safeLocale as "de" | "cs",
    messages,
  };
});
